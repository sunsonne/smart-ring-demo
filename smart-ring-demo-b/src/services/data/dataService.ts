import { request } from '../http/client';
import type { PageQuery, PageResult } from '../http/types';
import type { DataPoint, Metric, ReportDetail, ReportSummary, SleepStagePoint } from '../types';

export const dataService = {
  query: (body: { customerId: string; metric: Metric; start: string; end: string }) =>
    request<{ points: DataPoint[]; sleep?: SleepStagePoint[] }>('/api/b/data/query', {
      method: 'POST',
      body,
    }),
  exportTask: (body: {
    customerIds: string[];
    metrics: Metric[];
    start: string;
    end: string;
  }) => request<{ taskId: string }>('/api/b/data/export', { method: 'POST', body }),
};

export const reportService = {
  list: (params: PageQuery & { customerId: string; start?: string; end?: string }) =>
    request<PageResult<ReportSummary>>('/api/b/report/list', {
      query: params as unknown as Record<string, string | number | undefined | null>,
    }),
  detail: (id: string) => request<ReportDetail>(`/api/b/report/${id}`),
};
