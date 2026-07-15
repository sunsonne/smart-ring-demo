/**
 * pages/demo-tools — 演示工具页(D1 §C.4)
 * 进入方式:登录页连点 logo 7 次
 *
 * 提供:
 *   - 时间加速 24h / 重置时间
 *   - 切换 蓝牙场景(NORMAL / DISCONNECTED / LOW_BATTERY / BLE_TIMEOUT)
 *   - 切换 健康场景(NORMAL / SLEEP / EXERCISE / ABNORMAL)
 *   - 切换 成年/未成年模式
 *   - 切换 快速模式(关闭 mock 延迟)
 *   - 重置 demo 全部状态
 */
import { demoStore, type BleScenario } from '../../stores/demoStore'
import { resetAllStores } from '../../stores/index'
import { invalidateCache } from '../../services/mock/reportGenerator'
import { mockBleClient } from '../../services/device/bleClient'
import type { HealthScenario } from '../../services/types'

Page({
  data: {
    offsetHours: 0,
    fastMode: false,
    bleScenario: 'NORMAL' as BleScenario,
    healthScenario: 'NORMAL' as HealthScenario,
    isMinor: false,
    bleScenarios: ['NORMAL', 'DISCONNECTED', 'LOW_BATTERY', 'BLE_TIMEOUT'] as BleScenario[],
    healthScenarios: ['NORMAL', 'SLEEP', 'EXERCISE', 'ABNORMAL'] as HealthScenario[],
  },

  onShow() {
    this.setData({
      offsetHours: Math.round(demoStore.timeOffsetMs / 3_600_000),
      fastMode: demoStore.fastMode,
      bleScenario: demoStore.bleScenario,
      healthScenario: demoStore.healthScenario,
      isMinor: demoStore.isMinorMode,
    })
  },

  accelerate24h() {
    demoStore.accelerate24h()
    invalidateCache()
    this.onShow()
    wx.showToast({ title: '时间 +24h', icon: 'success' })
  },

  resetTime() {
    demoStore.resetTime()
    invalidateCache()
    this.onShow()
    wx.showToast({ title: '时间已重置', icon: 'success' })
  },

  toggleFast() {
    demoStore.toggleFastMode()
    this.onShow()
    wx.showToast({ title: demoStore.fastMode ? '快速模式 ON' : '快速模式 OFF', icon: 'none' })
  },

  setBle(e: WechatMiniprogram.BaseEvent) {
    const s = e.currentTarget.dataset.s as BleScenario
    demoStore.setBleScenario(s)
    // 若切到 DISCONNECTED,主动断蓝牙;否则保持
    if (s === 'DISCONNECTED') mockBleClient.disconnect()
    this.onShow()
    wx.showToast({ title: `BLE: ${s}`, icon: 'none' })
  },

  setHealth(e: WechatMiniprogram.BaseEvent) {
    const s = e.currentTarget.dataset.s as HealthScenario
    demoStore.setHealthScenario(s)
    this.onShow()
    wx.showToast({ title: `健康: ${s}`, icon: 'none' })
  },

  toggleMinor() {
    demoStore.setMinorMode(!demoStore.isMinorMode)
    this.onShow()
    wx.showToast({
      title: demoStore.isMinorMode ? '已切到未成年' : '已切到成年',
      icon: 'none',
    })
  },

  async resetAll() {
    const res = await new Promise<WechatMiniprogram.ShowModalSuccessCallbackResult>((resolve) => {
      wx.showModal({
        title: '重置 Demo',
        content: '将清除所有本地数据并跳回隐私同意页。',
        confirmText: '确认',
        success: resolve,
      })
    })
    if (!res.confirm) return
    mockBleClient.disconnect()
    resetAllStores()
    demoStore.resetTime()
    invalidateCache()
    wx.reLaunch({ url: '/pages/privacy/index' })
  },
})
