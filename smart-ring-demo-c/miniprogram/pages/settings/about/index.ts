/**
 * pages/settings/about — 关于(版本 / 协议 / 客服)
 */
import { PolicyLinks } from '../../../config/policy'

Page({
  data: {
    version: '0.1.0-demo',
  },
  goPolicy(e: WechatMiniprogram.BaseEvent) {
    const type = e.currentTarget.dataset.type as 'privacy' | 'user' | 'minor'
    wx.navigateTo({ url: PolicyLinks[type] })
  },
  onKefu() {
    wx.showToast({ title: '客服暂未开通,埋点已记录', icon: 'none' })
  },
})
