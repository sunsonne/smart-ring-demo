/* eslint-disable */
/**
 * MOCK 报告生成器
 * 根据 mockData.MOCK_REPORT_SCENARIOS 表 + healthDataGenerator 拼接出 7 份完整报告。
 * Demo 启动时一次性生成,缓存在内存。
 */

import type { Report, ReportDetail } from '../types'
import { MOCK_REPORT_SCENARIOS } from './mockData'
import { generateDailyMetrics } from './healthDataGenerator'
import { Brand } from '../../config/demo-config'
import { demoStore } from '../../stores/demoStore'

const INTERPRETATION_BY_SCENARIO: Record<string, string> = {
  NORMAL: '今日各项健康指标处于正常范围,作息规律,继续保持。',
  SLEEP: '今日睡眠质量良好,深睡占比高于近 7 日平均值,身体恢复充分。',
  EXERCISE:
    '今日运动量达标,有效运动时长 45 分钟以上。峰值心率达 145 bpm,处于有氧训练心率区间。',
  ABNORMAL:
    '下午 14:00 起检测到约 5 分钟的偏快心率(110 bpm 以上),建议关注当时活动情况;若无剧烈运动,可咨询专业医生。',
}

let cachedReports: ReportDetail[] | null = null
let cachedBaseDate: string | null = null

/**
 * Demo 中"今天"由 demoStore.getNow() 决定。
 * 当时间被加速时,基准日期会变化,自动重算。
 */
function getTodayBase(): { ts: number; dateStr: string } {
  const now = demoStore.getNow()
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return { ts: d.getTime(), dateStr }
}

function buildAllReports(): ReportDetail[] {
  const { ts: todayTs } = getTodayBase()
  return MOCK_REPORT_SCENARIOS.map((s) => {
    const baseTs = todayTs - s.daysAgo * 86_400_000
    const date = new Date(baseTs)
    const reportDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    const metrics = generateDailyMetrics(s.scenario, baseTs, s.daysAgo)
    return {
      reportId: `r-${reportDate}-${s.scenario.toLowerCase()}`,
      reportDate,
      algoVersion: s.algoVersion,
      scenario: s.scenario,
      title: s.title,
      summary: s.summary,
      unread: true, // 由 reportStore 覆写
      ...metrics,
      interpretation: INTERPRETATION_BY_SCENARIO[s.scenario],
      disclaimer: Brand.disclaimer,
    }
  })
}

export function getAllReports(): ReportDetail[] {
  const { dateStr } = getTodayBase()
  if (!cachedReports || cachedBaseDate !== dateStr) {
    cachedReports = buildAllReports()
    cachedBaseDate = dateStr
  }
  return cachedReports
}

export function getReportById(id: string): ReportDetail | undefined {
  return getAllReports().find((r) => r.reportId === id)
}

export function getReportSummaries(): Report[] {
  return getAllReports().map((r) => ({
    reportId: r.reportId,
    reportDate: r.reportDate,
    algoVersion: r.algoVersion,
    scenario: r.scenario,
    title: r.title,
    summary: r.summary,
    unread: r.unread,
  }))
}

export function invalidateCache(): void {
  cachedReports = null
  cachedBaseDate = null
}
