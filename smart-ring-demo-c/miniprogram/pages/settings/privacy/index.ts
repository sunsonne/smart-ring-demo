/**
 * pages/settings/privacy — 隐私设置(段4 路径4-Case4.1~4.7)
 */
import { privacyService } from '../../../services/account/privacyService'
import { authService } from '../../../services/auth/authService'
import { consentStore } from '../../../stores/consentStore'
import { deviceStore } from '../../../stores/deviceStore'
import { reportStore } from '../../../stores/reportStore'
import { mockBleClient } from '../../../services/device/bleClient'

Page({
  data: {
    revoked: false,
    healthConsent: false,
  },

  onLoad() {
    consentStore.subscribe(this, [])
  },

  onUnload() {
    consentStore.unsubscribe(this)
  },

  onShow() {
    this.setData({
      revoked: consentStore.isRevoked,
      healthConsent: !!consentStore.state?.healthConsentAt,
    })
  },

  async onRevoke() {
    const res = await new Promise<WechatMiniprogram.ShowModalSuccessCallbackResult>((resolve) => {
      wx.showModal({
        title: '撤回健康数据收集授权',
        content: '撤回后将立即停止采集,已采集数据可在此处导出或删除。是否继续?',
        confirmText: '撤回',
        confirmColor: '#d54941',
        success: resolve,
      })
    })
    if (!res.confirm) return
    await privacyService.revoke()
    this.onShow()
    wx.showToast({ title: '已撤回授权', icon: 'success' })
    setTimeout(() => wx.reLaunch({ url: '/pages/home/index' }), 800)
  },

  async onReAccept() {
    const res = await new Promise<WechatMiniprogram.ShowModalSuccessCallbackResult>((resolve) => {
      wx.showModal({
        title: '重新授权',
        content: '请确认重新同意收集健康数据。',
        confirmText: '同意',
        success: resolve,
      })
    })
    if (!res.confirm) return
    await privacyService.reAccept()
    this.onShow()
    wx.showToast({ title: '已重新授权', icon: 'success' })
  },

  async onExport() {
    const res = await new Promise<WechatMiniprogram.ShowModalSuccessCallbackResult>((resolve) => {
      wx.showModal({
        title: '导出我的数据',
        content: '我们将异步打包您的数据,完成后通过站内信通知。',
        success: resolve,
      })
    })
    if (!res.confirm) return
    await privacyService.exportData()
    wx.showToast({ title: '已提交导出任务', icon: 'success' })
  },

  async onDelete() {
    const res1 = await new Promise<WechatMiniprogram.ShowModalSuccessCallbackResult>((resolve) => {
      wx.showModal({
        title: '⚠ 删除我的数据',
        content: '此操作不可撤销。将删除您的所有健康数据并自动登出。',
        confirmText: '继续',
        confirmColor: '#d54941',
        success: resolve,
      })
    })
    if (!res1.confirm) return
    const res2 = await new Promise<WechatMiniprogram.ShowModalSuccessCallbackResult>((resolve) => {
      wx.showModal({
        title: '请输入「删除」确认',
        editable: true,
        placeholderText: '请输入两个字:删除',
        success: resolve,
      })
    })
    // editable showModal 在低版本不支持 — 用户取消或输入错误均放弃
    const typed = (res2 as any)?.content as string | undefined
    if (!res2.confirm || typed !== '删除') {
      wx.showToast({ title: '已取消', icon: 'none' })
      return
    }
    await privacyService.deleteData()
    wx.showToast({ title: '数据已删除,即将退出', icon: 'success' })
    setTimeout(async () => {
      mockBleClient.disconnect()
      deviceStore.clear()
      reportStore.clear()
      consentStore.clear()
      await authService.logout()
      wx.reLaunch({ url: '/pages/login/index' })
    }, 1500)
  },
})
