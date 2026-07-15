/* eslint-disable */
/**
 * ============================================================
 * ⚠️ MOCK 仅演示,严禁复制到生产工程 ⚠️
 * ============================================================
 * 本文件存放 Demo 用的静态 mock 数据:
 *   - 默认用户档案(成年/未成年两套)
 *   - mock 戒指扫描列表(含未授权 / 已被绑场景)
 *   - 报告模板(具体数值由 reportGenerator 注入)
 *
 * 生产工程的字段定义由:
 *   - 硬件厂商 (T1/T2) 锁定 deviceSn / 上报字段
 *   - 算法工程师 (T3) 锁定报告 schema
 *   - 法务 (T4) 锁定隐私协议版本
 * 任何复制本文件数值到生产 = 严重违规
 * ============================================================
 */

import type { Profile, ScanResult, HealthScenario } from '../types'

// ---- 默认用户(成年)----
export const MOCK_PROFILE_ADULT: Profile = {
  userId: 'u-demo-001',
  nickname: '演示用户',
  avatarUrl: '', // 用默认头像组件占位
  unionId: 'union-demo-001',
  phone: undefined, // 演示"可选授权"路径
  birthYearMonth: '1995-08',
  isMinor: false,
  tz: 'Asia/Shanghai',
}

// ---- 默认用户(未成年)----
export const MOCK_PROFILE_MINOR: Profile = {
  ...MOCK_PROFILE_ADULT,
  userId: 'u-demo-minor-001',
  nickname: '演示未成年',
  birthYearMonth: '2015-03',
  isMinor: true,
}

// ---- mock 戒指扫描列表 ----
// 只有 R-DEMO-0001 可成功绑定;其他演示失败分支(路径 4 错误场景)
export const MOCK_SCAN_LIST: ScanResult[] = [
  { deviceSn: 'R-DEMO-0001', name: 'Ring-DEMO-0001', rssi: -55, macTail: '0001' },
  { deviceSn: 'R-A0001', name: 'Ring-A001', rssi: -68, macTail: 'A001' },
  { deviceSn: 'R-B0002', name: 'Ring-B002', rssi: -72, macTail: 'B002' },
  { deviceSn: 'R-XYZ', name: 'Ring-XYZ', rssi: -80, macTail: 'XXYZ' },
  { deviceSn: 'R-C0003', name: 'Ring-C003', rssi: -85, macTail: 'C003' },
]

// 唯一可绑定的设备 SN
export const AUTHORIZED_DEVICE_SN = 'R-DEMO-0001'
// 模拟"已被其他用户绑定"
export const ALREADY_BOUND_DEVICE_SN = 'R-XYZ'

// ---- 7 份报告 scenario 表(对照 D1 §D.1)----
export const MOCK_REPORT_SCENARIOS: Array<{
  daysAgo: number
  algoVersion: string
  scenario: HealthScenario
  title: string
  summary: string
}> = [
  { daysAgo: 1, algoVersion: 'algo-v1.1', scenario: 'NORMAL', title: '今日健康参考', summary: '各项指标平稳,休息充分。' },
  { daysAgo: 2, algoVersion: 'algo-v1.1', scenario: 'NORMAL', title: '健康参考', summary: '指标稳定。' },
  { daysAgo: 3, algoVersion: 'algo-v1.1', scenario: 'ABNORMAL', title: '心率提醒', summary: '下午 14 时检测到 5 分钟持续偏快心率,建议关注。' },
  { daysAgo: 4, algoVersion: 'algo-v1.0', scenario: 'NORMAL', title: '健康参考', summary: '指标稳定。' },
  { daysAgo: 5, algoVersion: 'algo-v1.0', scenario: 'EXERCISE', title: '运动日报告', summary: '今日有效运动 45 分钟,峰值心率 145 bpm。' },
  { daysAgo: 6, algoVersion: 'algo-v1.0', scenario: 'SLEEP', title: '深度睡眠日', summary: '深睡占比 32%,睡眠质量良好。' },
  { daysAgo: 7, algoVersion: 'algo-v1.0', scenario: 'NORMAL', title: '健康参考', summary: '指标稳定。' },
]
