import { http } from 'msw';
import { applyDelay, ok, pageParams, paginate } from '../utils';
import { auditLogs } from '../data/auditLogs';
import { tasks } from '../data/tasks';
import { notices } from '../data/orgs';
import { devices } from '../data/devices';
import { customers } from '../data/customers';
import type { Dashboard } from '@/services/types';

export const auditHandlers = [
  http.post('/api/b/audit/search', async ({ request }) => {
    await applyDelay();
    const body = (await request.json()) as {
      page?: number;
      pageSize?: number;
      traceId?: string;
      userId?: string;
      action?: string;
    };
    let list = [...auditLogs];
    if (body.traceId) list = list.filter((l) => l.traceId === body.traceId);
    if (body.userId) list = list.filter((l) => l.userId === body.userId);
    if (body.action) list = list.filter((l) => l.action.includes(body.action!));
    const page = body.page ?? 1;
    const pageSize = body.pageSize ?? 20;
    return ok(paginate(list, page, pageSize), '/api/b/audit/search');
  }),
];

export const taskHandlers = [
  http.get('/api/b/task/list', async ({ request }) => {
    await applyDelay();
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');
    let list = [...tasks];
    if (id) list = list.filter((t) => t.id === id);
    if (status) list = list.filter((t) => t.status === status);
    if (type) list = list.filter((t) => t.type === type);
    const { page, pageSize } = pageParams(url);
    return ok(paginate(list, page, pageSize), '/api/b/task/list');
  }),
];

export const noticeHandlers = [
  http.get('/api/b/notice/list', async ({ request }) => {
    await applyDelay();
    const url = new URL(request.url);
    const { page, pageSize } = pageParams(url);
    return ok(paginate([...notices], page, pageSize), '/api/b/notice/list');
  }),
];

export const dashboardHandlers = [
  http.get('/api/b/dashboard', async () => {
    await applyDelay();
    const onSale = devices.filter((d) => d.status === 'sold' || d.status === 'active').length;
    const activated = devices.filter((d) => d.status === 'active').length;
    const total = onSale + 1; // 防 0
    const trend7d = Array.from({ length: 7 }, (_, i) => {
      const d = new Date('2026-06-25');
      d.setUTCDate(d.getUTCDate() - (6 - i));
      return {
        date: d.toISOString().slice(0, 10),
        count: 800 + Math.floor(Math.sin(i) * 200) + i * 50,
      };
    });
    const data: Dashboard = {
      deviceOnSale: onSale,
      activationRate: Math.round((activated / total) * 100) / 100,
      activeUsers7d: customers.filter((c) => c.reportStatus === 'normal').length,
      trend7d,
      todoCount: 2,
      notices: notices.slice(0, 3),
    };
    return ok(data, '/api/b/dashboard');
  }),
];
