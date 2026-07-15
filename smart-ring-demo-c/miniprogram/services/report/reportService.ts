/**
 * reportService — 报告列表 / 详情 / PDF(全 mock)
 */
import { mockDelay } from '../../utils/delay'
import { genTraceId } from '../../utils/trace'
import { deviceStore } from '../../stores/deviceStore'
import { reportStore } from '../../stores/reportStore'
import { demoStore } from '../../stores/demoStore'
import { getAllReports, getReportById, getReportSummaries } from '../mock/reportGenerator'
import { ErrorCode, type ApiResp, type Report, type ReportDetail, type TodayHealth } from '../types'

export const reportService = {
  async list(_cursor?: string, _size = 20): Promise<ApiResp<{ items: Report[]; nextCursor?: string }>> {
    await mockDelay()
    const items = getReportSummaries().map((r) => ({
      ...r,
      unread: !reportStore.isRead(r.reportId),
    }))
    return { code: ErrorCode.OK, msg: 'ok', data: { items }, traceId: genTraceId() }
  },

  async detail(id: string): Promise<ApiResp<ReportDetail>> {
    await mockDelay()
    const r = getReportById(id)
    if (!r) {
      return { code: ErrorCode.ERR_INTERNAL, msg: '报告不存在', data: null, traceId: genTraceId() }
    }
    reportStore.markRead(id)
    return { code: ErrorCode.OK, msg: 'ok', data: r, traceId: genTraceId() }
  },

  async pdfUrl(_id: string): Promise<ApiResp<{ url: string; expiresIn: number }>> {
    await mockDelay()
    // Demo 用占位 PDF URL — 真机预览时使用 sample 文件
    return {
      code: ErrorCode.OK,
      msg: 'ok',
      data: {
        url: 'https://cdn.example.com/demo/sample-report.pdf', // UNVERIFIED: 真机无网会下载失败,见 known-limits.md
        expiresIn: 300,
      },
      traceId: genTraceId(),
    }
  },

  /**
   * 今日健康卡片
   *   - 未绑定 → available=false,UI 显示 CTA
   *   - 已绑定但未加速 24h(deviceStore.totalReportCount==0)→ available=false,UI 显示"采集中"
   *   - 已加速 24h → 返回 Day-1 报告的关键指标
   */
  async today(): Promise<ApiResp<TodayHealth>> {
    await mockDelay()
    if (!deviceStore.status.bound) {
      return { code: ErrorCode.OK, msg: 'ok', data: { available: false }, traceId: genTraceId() }
    }
    // 如果 demoStore.timeOffsetMs == 0 视为"刚绑定不久,首份报告未到"
    if (demoStore.timeOffsetMs < 86_400_000) {
      return { code: ErrorCode.OK, msg: 'ok', data: { available: false }, traceId: genTraceId() }
    }
    const day1 = getAllReports().find((r) => r.scenario === 'NORMAL') // 最近一份
    return {
      code: ErrorCode.OK,
      msg: 'ok',
      data: {
        available: true,
        hrResting: day1?.hr.resting,
        spo2Avg: day1?.spo2.avg,
        sleepHours: day1 ? Math.round((day1.sleep.totalMin / 60) * 10) / 10 : undefined,
        steps: day1?.motion.steps,
        generatedAt: demoStore.getNow(),
      },
      traceId: genTraceId(),
    }
  },
}
