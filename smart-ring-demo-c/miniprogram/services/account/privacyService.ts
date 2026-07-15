/**
 * privacyService — 隐私同意 / 撤回 / 导出 / 删除(全 mock)
 */
import { mockDelay } from '../../utils/delay'
import { genTraceId } from '../../utils/trace'
import { consentStore } from '../../stores/consentStore'
import { demoStore } from '../../stores/demoStore'
import { ErrorCode, type ApiResp } from '../types'

export const privacyService = {
  async consent(healthConsent: boolean): Promise<ApiResp<void>> {
    await mockDelay()
    consentStore.accept(healthConsent)
    return { code: ErrorCode.OK, msg: 'ok', data: null, traceId: genTraceId() }
  },

  async revoke(): Promise<ApiResp<void>> {
    await mockDelay()
    consentStore.revoke()
    return { code: ErrorCode.OK, msg: 'ok', data: null, traceId: genTraceId() }
  },

  async reAccept(): Promise<ApiResp<void>> {
    await mockDelay()
    consentStore.reAccept()
    return { code: ErrorCode.OK, msg: 'ok', data: null, traceId: genTraceId() }
  },

  /**
   * 异步导出(Demo 用 3s setTimeout 模拟"任务完成后站内信通知")
   */
  async exportData(): Promise<ApiResp<{ taskId: string }>> {
    await mockDelay()
    const taskId = `export-${demoStore.getNow()}`
    // 3 秒后模拟站内信弹窗
    setTimeout(() => {
      wx.showModal({
        title: '导出完成',
        content: '您的数据已就绪,下载链接 5 分钟有效。',
        showCancel: false,
        confirmText: '我知道了',
      })
    }, 3000)
    return { code: ErrorCode.OK, msg: 'ok', data: { taskId }, traceId: genTraceId() }
  },

  async deleteData(): Promise<ApiResp<{ taskId: string }>> {
    await mockDelay()
    const taskId = `delete-${demoStore.getNow()}`
    return { code: ErrorCode.OK, msg: 'ok', data: { taskId }, traceId: genTraceId() }
  },
}
