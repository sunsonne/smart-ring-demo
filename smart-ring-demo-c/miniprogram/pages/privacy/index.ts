/**
 * pages/privacy — 隐私同意(段4 路径1-Case1.2~1.4)
 * 关键合规:两个 checkbox 必须独立勾选,默认 false
 */
import { privacyService } from '../../services/account/privacyService'
import { PolicyLinks } from '../../config/policy'

Page({
  data: {
    privacyChecked: false,
    healthChecked: false,
    canSubmit: false,
    submitting: false,
  },

  togglePrivacy() {
    const v = !this.data.privacyChecked
    this.setData({ privacyChecked: v, canSubmit: v && this.data.healthChecked })
  },

  toggleHealth() {
    const v = !this.data.healthChecked
    this.setData({ healthChecked: v, canSubmit: this.data.privacyChecked && v })
  },

  async onSubmit() {
    if (!this.data.canSubmit || this.data.submitting) return
    this.setData({ submitting: true })
    const resp = await privacyService.consent(true)
    this.setData({ submitting: false })
    if (resp.code === 0) {
      wx.reLaunch({ url: '/pages/login/index' })
    } else {
      wx.showToast({ title: resp.msg, icon: 'none' })
    }
  },

  openPolicy(e: WechatMiniprogram.BaseEvent) {
    const type = e.currentTarget.dataset.type as 'privacy' | 'user'
    wx.navigateTo({ url: PolicyLinks[type] })
  },
})
