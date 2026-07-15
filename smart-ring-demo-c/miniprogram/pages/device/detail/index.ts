/**
 * pages/device/detail — 设备详情 + 解绑(段4 路径5-Case5.4/5.5/5.6)
 */
import { deviceService } from '../../../services/device/deviceService'
import { deviceStore } from '../../../stores/deviceStore'
import { demoStore } from '../../../stores/demoStore'
import { fmtRelativeTime } from '../../../utils/date'
import type { DeviceStatus } from '../../../services/types'

Page({
  data: {
    status: { bound: false } as DeviceStatus,
    statusText: '',
    lastReportRelative: '',
    unbinding: false,
  },

  onLoad() {
    deviceStore.subscribe(this, [])
    demoStore.subscribe(this, [])
  },

  onUnload() {
    deviceStore.unsubscribe(this)
    demoStore.unsubscribe(this)
  },

  async onShow() { await this.refresh() },

  async refresh() {
    const resp = await deviceService.getStatus()
    const status = resp.data ?? { bound: false }
    this.setData({
      status,
      statusText: status.connected ? '已连接' : '已断连',
      lastReportRelative: status.lastReportTs ? fmtRelativeTime(status.lastReportTs) : '--',
    })
  },

  async onUnbind() {
    const res = await new Promise<WechatMiniprogram.ShowModalSuccessCallbackResult>((resolve) => {
      wx.showModal({
        title: '解绑设备',
        content: '解绑后,设备将停止采集数据,历史数据保留 90 天后归档。是否继续?',
        confirmText: '解绑',
        confirmColor: '#d54941',
        success: resolve,
      })
    })
    if (!res.confirm) return
    this.setData({ unbinding: true })
    await deviceService.unbind()
    this.setData({ unbinding: false })
    wx.showToast({ title: '已解绑', icon: 'success' })
    setTimeout(() => wx.reLaunch({ url: '/pages/home/index' }), 600)
  },
})
