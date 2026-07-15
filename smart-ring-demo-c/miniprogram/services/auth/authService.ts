/**
 * authService — 微信登录 / 退出(全 mock)
 * 真实生产工程对接 wx.login + code2session + JWT 签发
 */
import { mockDelay } from '../../utils/delay'
import { genTraceId } from '../../utils/trace'
import { userStore } from '../../stores/userStore'
import { demoStore } from '../../stores/demoStore'
import { MOCK_PROFILE_ADULT, MOCK_PROFILE_MINOR } from '../mock/mockData'
import { ErrorCode, type ApiResp, type Profile } from '../types'

export const authService = {
  /**
   * mock 微信一键登录
   * 真实路径:wx.login 取 code → POST /api/c/auth/wx-login → code2session
   */
  async wxLogin(): Promise<ApiResp<{ token: string; refreshToken: string; profile: Profile }>> {
    await mockDelay()
    const profile = demoStore.isMinorMode ? { ...MOCK_PROFILE_MINOR } : { ...MOCK_PROFILE_ADULT }
    const token = `mock-jwt-${Date.now()}`
    const refreshToken = `mock-refresh-${Date.now()}`
    userStore.setSession(token, refreshToken, profile)
    return {
      code: ErrorCode.OK,
      msg: 'ok',
      data: { token, refreshToken, profile },
      traceId: genTraceId(),
    }
  },

  /**
   * mock 手机号授权(可选,非强制)
   */
  async bindPhone(_encryptedData: string, _iv: string): Promise<ApiResp<void>> {
    await mockDelay()
    userStore.updateProfile({ phone: '13800138000' })
    return { code: ErrorCode.OK, msg: 'ok', data: null, traceId: genTraceId() }
  },

  async refresh(): Promise<ApiResp<{ token: string }>> {
    await mockDelay()
    const token = `mock-jwt-${Date.now()}`
    if (userStore.refreshToken) {
      userStore.setSession(token, userStore.refreshToken, userStore.profile!)
    }
    return { code: ErrorCode.OK, msg: 'ok', data: { token }, traceId: genTraceId() }
  },

  async logout(): Promise<ApiResp<void>> {
    await mockDelay()
    userStore.clear()
    return { code: ErrorCode.OK, msg: 'ok', data: null, traceId: genTraceId() }
  },
}
