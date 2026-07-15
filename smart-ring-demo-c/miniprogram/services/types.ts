/**
 * services/types.ts — 共享类型与错误码
 * 与生产工程 P0.2 接口契约保持字段一致,但 Demo 中所有"接口"都是本地函数。
 */

// ====== 错误码段(C 端 2xxxx,与 prompt_0609v2 §7.3 / PRD §0.3 对齐)======
export enum ErrorCode {
  OK = 0,
  // 鉴权 21xxx
  ERR_UNAUTHORIZED = 21001,
  ERR_TOKEN_EXPIRED = 21002,
  // 设备 22xxx
  ERR_DEVICE_NOT_AUTHORIZED = 22001,
  ERR_DEVICE_ALREADY_BOUND = 22002,
  ERR_BLE_TIMEOUT = 22003,
  // 隐私 23xxx
  ERR_PRIVACY_REVOKED = 23001,
  // 监护人 24xxx
  ERR_GUARDIAN_SMS_LIMIT = 24001,
  ERR_GUARDIAN_SMS_INVALID = 24002,
  // 通用 29xxx
  ERR_NETWORK = 29001,
  ERR_INTERNAL = 29999,
}

export interface ApiResp<T> {
  code: ErrorCode
  msg: string
  data: T | null
  traceId: string
}

export type HealthScenario = 'NORMAL' | 'ABNORMAL' | 'SLEEP' | 'EXERCISE'

// 用户档案
export interface Profile {
  userId: string
  nickname: string
  avatarUrl: string
  unionId: string
  phone?: string
  birthYearMonth?: string
  isMinor: boolean
  guardianConsentAt?: number
  tz: string
}

// 隐私同意状态
export interface ConsentState {
  agreementVersion: string
  acceptedAt: number
  healthConsentAt?: number
  revokedAt?: number
}

// 设备状态
export interface DeviceStatus {
  bound: boolean
  deviceSn?: string
  deviceSnMasked?: string
  battery?: number
  connected?: boolean
  lastReportTs?: number
  firmwareVersion?: string // TODO(reason: 待硬件厂商确认, owner: T1)
  totalReportCount?: number
}

// 扫描到的蓝牙设备
export interface ScanResult {
  deviceSn: string
  name: string
  rssi: number
  macTail: string
}

// 报告(列表项)
export interface Report {
  reportId: string
  reportDate: string
  algoVersion: string
  scenario: HealthScenario
  title: string
  summary: string
  unread: boolean
}

// 报告详情
export interface ReportDetail extends Report {
  hr: {
    resting: number
    avg: number
    max: number
    min: number
    series: Array<{ tsUtc: number; value: number }>
  }
  spo2: {
    avg: number
    min: number
    series: Array<{ tsUtc: number; value: number }>
  }
  sleep: {
    totalMin: number
    deepMin: number
    lightMin: number
    remMin: number
    awakeMin: number
  }
  motion: {
    steps: number
    activeMin: number
  }
  interpretation: string
  disclaimer: string
}

// 今日健康(主页卡片)
export interface TodayHealth {
  available: boolean
  hrResting?: number
  spo2Avg?: number
  sleepHours?: number
  steps?: number
  generatedAt?: number
}

// 监护人提交
export interface GuardianConsentReq {
  birthYearMonth: string
  guardianName: string
  relation: 'father' | 'mother' | 'legal' | 'other'
  guardianPhone: string
  smsCode: string
  healthConsent: true
}

// 站内信
export interface Notice {
  noticeId: string
  type: 'data-export' | 'data-delete' | 'system'
  title: string
  body: string
  createdAt: number
  read: boolean
  attachment?: { url: string; expiresIn: number }
}
