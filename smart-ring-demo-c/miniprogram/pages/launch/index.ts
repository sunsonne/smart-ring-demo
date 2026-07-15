/**
 * pages/launch — 冷启动路由(段4 路径1-Case1.1 / 路径2-Case2.1 / 路径3-Case3.1)
 */
import { userStore } from '../../stores/userStore'
import { consentStore } from '../../stores/consentStore'

Page({
  data: { hint: '加载中...' },

  onReady() {
    // onReady 比 onLoad 晚,确保渲染完成后再跳,避免 reLaunch 抢首屏
    setTimeout(() => this.route(), 300)
  },

  route() {
    try {
      let target = '/pages/home/index'
      if (!consentStore.hasConsent && !consentStore.isRevoked) {
        target = '/pages/privacy/index'
      } else if (!userStore.isLoggedIn) {
        target = '/pages/login/index'
      } else if (userStore.profile?.isMinor && !userStore.profile.guardianConsentAt) {
        target = '/pages/guardian/index'
      }
      console.log('[Launch] route to', target)
      wx.reLaunch({
        url: target,
        fail: (e) => {
          console.error('[Launch] reLaunch failed', e)
          this.setData({ hint: '跳转失败:' + e.errMsg })
        },
      })
    } catch (e) {
      console.error('[Launch] route error', e)
      this.setData({ hint: '路由异常:' + String(e) })
    }
  },
})
