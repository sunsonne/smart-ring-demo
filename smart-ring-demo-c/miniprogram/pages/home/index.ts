/**
 * pages/home — 主页(段4 路径1-Case1.6/1.9 / 路径2-Case2.2/2.3 / 路径5-Case5.1/5.2)
 * 4 个卡片:设备状态、今日健康、最新报告、客服入口
 */
import { deviceService } from '../../services/device/deviceService'
import { reportService } from '../../services/report/reportService'
import { mockBleClient } from '../../services/device/bleClient'
import { deviceStore } from '../../stores/deviceStore'
import { consentStore } from '../../stores/consentStore'
import { userStore } from '../../stores/userStore'
import { demoStore } from '../../stores/demoStore'
import { fmtRelativeTime } from '../../utils/date'
import type { DeviceStatus, TodayHealth, Report } from '../../services/types'

Page({
  data: {
    nickname: '',
    deviceStatus: { bound: false } as DeviceStatus,
    deviceStatusText: '',
    lastReportRelative: '',
    today: { available: false } as TodayHealth,
    latestReport: null as Report | null,
    revoked: false,
    reconnecting: false,
    loading: true,
    fastMode: false,
  },

  onLoad() {
    deviceStore.subscribe(this, [])
    demoStore.subscribe(this, [])
    consentStore.subscribe(this, [])
  },

  onUnload() {
    deviceStore.unsubscribe(this)
    demoStore.unsubscribe(this)
    consentStore.unsubscribe(this)
  },

  async onShow() {
    this.setData({
      nickname: userStore.profile?.nickname ?? '',
      revoked: consentStore.isRevoked,
      fastMode: demoStore.fastMode,
    })
    await this.refresh()
  },

  async onPullDownRefresh() {
    await this.refresh()
    wx.stopPullDownRefresh()
  },

  async refresh() {
    this.setData({ loading: true })
    const [statusResp, todayResp, listResp] = await Promise.all([
      deviceService.getStatus(),
      reportService.today(),
      reportService.list(undefined, 1),
    ])
    const status = statusResp.data ?? { bound: false }
    const today = todayResp.data ?? { available: false }
    const latest = listResp.data?.items[0] ?? null
    this.setData({
      deviceStatus: status,
      deviceStatusText: this.buildStatusText(status),
      lastReportRelative: status.lastReportTs ? fmtRelativeTime(status.lastReportTs) : '',
      today,
      latestReport: latest,
      loading: false,
    })
  },

  buildStatusText(s: DeviceStatus): string {
    if (!s.bound) return '未绑定戒指'
    if (!s.connected) return '已断连'
    if ((s.battery ?? 100) <= 15) return `电量低 ${s.battery}%`
    return `电量 ${s.battery}% · 已连接`
  },

  goBind() {
    if (consentStore.isRevoked) {
      wx.showModal({
        title: '已撤回授权',
        content: '请先在「设置 → 隐私设置」中重新授权,然后再绑定戒指',
        showCancel: false,
      })
      return
    }
    wx.navigateTo({ url: '/pages/device/scan/index' })
  },

  async reconnect() {
    if (this.data.reconnecting) return
    this.setData({ reconnecting: true })
    const resp = await mockBleClient.reconnect()
    if (resp.success) {
      demoStore.setBleScenario('NORMAL')
      wx.showToast({ title: '已连接', icon: 'success' })
    } else {
      wx.showToast({ title: '重连失败', icon: 'none' })
    }
    this.setData({ reconnecting: false })
    this.refresh()
  },

  goDeviceDetail() {
    if (!this.data.deviceStatus.bound) return
    wx.navigateTo({ url: '/pages/device/detail/index' })
  },

  goReports() {
    wx.navigateTo({ url: '/pages/report/list/index' })
  },

  goReportDetail() {
    if (!this.data.latestReport) return
    wx.navigateTo({ url: `/pages/report/detail/index?id=${this.data.latestReport.reportId}` })
  },

  goSettings() {
    wx.navigateTo({ url: '/pages/settings/index/index' })
  },

  onKefuTap() {
    wx.showToast({ title: '客服暂未开通,埋点已记录', icon: 'none' })
  },
})
