/**
 * pages/settings/index — 设置入口(段4 路径5-Case5.7)
 */
import { authService } from '../../../services/auth/authService'
import { mockBleClient } from '../../../services/device/bleClient'
import { deviceStore } from '../../../stores/deviceStore'
import { reportStore } from '../../../stores/reportStore'
import { userStore } from '../../../stores/userStore'

Page({
  data: {
    nickname: '',
    deviceBound: false,
  },

  onShow() {
    this.setData({
      nickname: userStore.profile?.nickname ?? '',
      deviceBound: deviceStore.status.bound,
    })
  },

  goPrivacy() { wx.navigateTo({ url: '/pages/settings/privacy/index' }) },
  goAbout() { wx.navigateTo({ url: '/pages/settings/about/index' }) },
  goDevice() {
    if (this.data.deviceBound) wx.navigateTo({ url: '/pages/device/detail/index' })
  },

  async onLogout() {
    const res = await new Promise<WechatMiniprogram.ShowModalSuccessCallbackResult>((resolve) => {
      wx.showModal({
        title: '退出登录',
        content: '退出后将清除本地数据,戒指绑定关系保留在云端(下次登录恢复)。是否继续?',
        confirmText: '退出',
        confirmColor: '#d54941',
        success: resolve,
      })
    })
    if (!res.confirm) return
    // 段 4.7 决议:方案 A — 清空待传队列
    mockBleClient.disconnect()
    deviceStore.clear()
    reportStore.clear()
    await authService.logout()
    wx.showToast({ title: '已退出', icon: 'success' })
    setTimeout(() => wx.reLaunch({ url: '/pages/login/index' }), 600)
  },
})
