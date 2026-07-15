/**
 * guardianService — 监护人短信 / 同意(全 mock)
 */
import { mockDelay } from '../../utils/delay'
import { genTraceId } from '../../utils/trace'
import { userStore } from '../../stores/userStore'
import { demoStore } from '../../stores/demoStore'
import { DemoConfig } from '../../config/demo-config'
import { ErrorCode, type ApiResp, type GuardianConsentReq } from '../types'

// 频控:phone -> 上次发送时间戳
const smsCooldown = new Map<string, number>()

export const guardianService = {
  async sendSms(phone: string): Promise<ApiResp<void>> {
    await mockDelay()
    const now = demoStore.getNow()
    const last = smsCooldown.get(phone) ?? 0
    if (now - last < DemoConfig.guardianSmsCooldownSec * 1000) {
      return {
        code: ErrorCode.ERR_GUARDIAN_SMS_LIMIT,
        msg: `请 ${DemoConfig.guardianSmsCooldownSec}s 后再试`,
        data: null,
        traceId: genTraceId(),
      }
    }
    smsCooldown.set(phone, now)
    // Demo 中通过 console + toast 提示验证码,真实工程不会回显
    console.log('[Mock SMS] code =', DemoConfig.guardianSmsCode, 'for', phone)
    return { code: ErrorCode.OK, msg: 'ok', data: null, traceId: genTraceId() }
  },

  async consent(req: GuardianConsentReq): Promise<ApiResp<void>> {
    await mockDelay()
    if (req.smsCode !== DemoConfig.guardianSmsCode) {
      return {
        code: ErrorCode.ERR_GUARDIAN_SMS_INVALID,
        msg: '验证码错误',
        data: null,
        traceId: genTraceId(),
      }
    }
    userStore.updateProfile({
      birthYearMonth: req.birthYearMonth,
      isMinor: true,
      guardianConsentAt: demoStore.getNow(),
    })
    return { code: ErrorCode.OK, msg: 'ok', data: null, traceId: genTraceId() }
  },
}
