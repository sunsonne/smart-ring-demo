/**
 * app.ts — 小程序入口
 * 职责:全局初始化(初始化 store、绑定全局错误处理)
 */
import { initStores } from './stores/index'

App({
  globalData: {} as Record<string, unknown>,

  onLaunch() {
    try {
      initStores()
      console.log('[App] launched at', new Date().toISOString())
    } catch (e) {
      console.error('[App] init failed:', e)
      wx.showModal({
        title: 'Demo 启动失败',
        content: String(e),
        showCancel: false,
      })
    }
  },

  onError(err: string) {
    console.error('[App] global error:', err)
    wx.showModal({
      title: '运行时错误',
      content: err.slice(0, 500),
      showCancel: false,
    })
  },
})
