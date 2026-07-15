// ⚠️⚠️⚠️ DEMO ONLY · 严禁复制到生产工程 ⚠️⚠️⚠️
// 报告 mock 池:30 客户 × 7 天 = 210 份(only for normal & no_data_24h 客户;revoked/not_activated 不生成)
// 列表过滤时按 customerId + 日期范围动态拼装,这里只放生成器。

import type { ReportDetail, ReportSummary } from '@/services/types';
import { customers } from './customers';

const DAYS = 7;
const TODAY = '2026-06-25';

function dateMinus(base: string, days: number): string {
  const d = new Date(base + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

export const reports: ReportSummary[] = customers
  .filter((c) => c.reportStatus !== 'consent_revoked' && c.reportStatus !== 'not_activated')
  .flatMap((c) =>
    Array.from({ length: DAYS }, (_, i) => ({
      id: `rpt_${c.id}_${i}`,
      customerId: c.id,
      date: dateMinus(TODAY, i),
      title: `${dateMinus(TODAY, i)} 健康日报`,
      algoVersion: 'v1.0.3',
      status: 'generated' as const,
    })),
  );

export function makeReportDetail(s: ReportSummary): ReportDetail {
  const c = customers.find((x) => x.id === s.customerId);
  return {
    ...s,
    deviceSn: c?.deviceSn ?? 'R-000000',
    metrics: {
      restingHeartRate: 62 + (s.id.length % 8),
      spo2Min: 95 + (s.id.length % 4),
      deepSleepRatio: 0.18 + ((s.id.length % 5) / 100),
      avgTemperature: 36.4 + ((s.id.length % 5) / 10),
      dailySteps: 6500 + (s.id.length % 5) * 700,
    },
    dataCompleteness: { actual: 2856, expected: 2880 },
    pdfUrl: '/demo-pdf-sample.pdf',
  };
}
