import { request } from '../http/client';
import type { PageQuery, PageResult } from '../http/types';
import type { AuditLog, Dashboard, Notice, Task } from '../types';

export const auditService = {
  search: (
    body: PageQuery & {
      traceId?: string;
      userId?: string;
      action?: string;
      start?: string;
      end?: string;
    },
  ) =>
    request<PageResult<AuditLog>>('/api/b/audit/search', { method: 'POST', body }),
};

export const taskService = {
  list: (params: PageQuery & { id?: string; type?: string; status?: string }) =>
    request<PageResult<Task>>('/api/b/task/list', {
      query: params as Record<string, string | number | undefined | null>,
    }),
};

export const noticeService = {
  list: (params: PageQuery & { read?: string }) =>
    request<PageResult<Notice>>('/api/b/notice/list', {
      query: params as Record<string, string | number | undefined | null>,
    }),
};

export const dashboardService = {
  get: () => request<Dashboard>('/api/b/dashboard'),
};
