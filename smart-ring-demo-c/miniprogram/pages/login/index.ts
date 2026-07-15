/**
 * pages/login — 模拟微信登录(段4 路径1-Case1.5)
 * 演示工具入口手势:连点 logo 7 次 → demo-tools(D1 §C.4)
 */
import { authService } from '../../services/auth/authService'
import { demoStore } from '../../stores/demoStore'
import { userStore } from '../../stores/userStore'
import { DemoConfig } from '../../config/demo-config'

Page({
  data: {
    logging: false,
    fastMode: false,
  },

  // 连点 logo N 次进 demo-tools
  _tapCount: 0,
  _tapResetTimer: 0,

  onShow() {
    this.setData({ fastMode: demoStore.fastMode })
  },

  onLogoTap() {
    this._tapCount += 1
    if (this._tapResetTimer) clearTimeout(this._tapResetTimer)
    this._tapResetTimer = setTimeout(
      () => (this._tapCount = 0),
      DemoConfig.demoToolsTapWindowMs,
    ) as unknown as number
    if (this._tapCount >= DemoConfig.demoToolsTapThreshold) {
      this._tapCount = 0
      wx.navigateTo({ url: '/pages/demo-tools/index' })
    }
  },

  async onWxLogin() {
    if (this.data.logging) return
    this.setData({ logging: true })
    // 模拟"微信授权"弹窗(真实工程走 wx.login + getUserProfile)
    const confirm = await new Promise<boolean>((resolve) => {
      wx.showModal({
        title: '模拟微信授权',
        content: '是否允许「智能戒指」获取你的微信公开信息?(本 Demo 不会真发请求)',
        confirmText: '允许',
        cancelText: '拒绝',
        success: (res) => resolve(res.confirm),
      })
    })
    if (!confirm) {
      this.setData({ logging: false })
      return
    }
    const resp = await authService.wxLogin()
    this.setData({ logging: false })
    if (resp.code !== 0) {
      wx.showToast({ title: '登录失败,请重试', icon: 'none' })
      return
    }
    // 未成年 → guardian;成年 → home
    if (userStore.profile?.isMinor && !userStore.profile.guardianConsentAt) {
      wx.reLaunch({ url: '/pages/guardian/index' })
    } else {
      wx.reLaunch({ url: '/pages/home/index' })
    }
  },

  onSkipPhone() {
    wx.showToast({ title: '已跳过手机号绑定', icon: 'none' })
  },
})
