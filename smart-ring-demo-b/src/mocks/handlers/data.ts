import { http } from 'msw';
import { applyDelay, err, ok, pageParams, paginate } from '../utils';
import { reports, makeReportDetail } from '../data/reports';
import { customers } from '../data/customers';
import { generatePoints, generateSleepStages } from '../generators/healthDataGenerator';
import { pushTask, updateTask } from '../data/tasks';
import { nanoid } from 'nanoid';
import type { Metric, Task } from '@/services/types';

const DAY = 24 * 3600 * 1000;

export const dataHandlers = [
  http.post('/api/b/data/query', async ({ request }) => {
    await applyDelay();
    const path = '/api/b/data/query';
    const body = (await request.json()) as {
      customerId?: string;
      metric?: Metric;
      start?: string;
      end?: string;
    };
    if (!body.customerId || !body.metric || !body.start || !body.end) {
      return err(30001, '参数缺失', 'error.b.input', path, 422);
    }
    const c = customers.find((x) => x.id === body.customerId);
    if (c?.reportStatus === 'consent_revoked') {
      return err(
        30008,
        '该客户已撤回数据收集授权',
        'error.b.customer_revoked_consent',
        path,
        422,
      );
    }
    const startMs = new Date(body.start).getTime();
    const endMs = new Date(body.end).getTime();
    if (endMs - startMs > 31 * DAY) {
      return err(
        30001,
        '时间窗超出 31 天硬限,请走异步导出',
        'error.b.time_window_exceeded',
        path,
        422,
      );
    }
    const seed = body.customerId.length;
    const points = generatePoints(body.metric, startMs, endMs, seed);
    const resp: { points: typeof points; sleep?: ReturnType<typeof generateSleepStages> } = {
      points,
    };
    if (body.metric === 'sleep') {
      resp.sleep = generateSleepStages(startMs, endMs);
    }
    return ok(resp, path);
  }),

  http.post('/api/b/data/export', async ({ request }) => {
    await applyDelay();
    const path = '/api/b/data/export';
    const body = (await request.json()) as {
      customerIds?: string[];
      metrics?: string[];
      start?: string;
      end?: string;
    };
    if (!body.customerIds?.length || !body.start || !body.end) {
      return err(30001, '参数缺失', 'error.b.input', path, 422);
    }
    const taskId = `task_exp_${nanoid(6)}`;
    const now = new Date().toISOString();
    const days = Math.ceil(
      (new Date(body.end).getTime() - new Date(body.start).getTime()) / DAY,
    );
    const t: Task = {
      id: taskId,
      type: 'data_export',
      status: 'queued',
      progress: 0,
      summary: `${body.customerIds.length} 客户 × ${days} 天数据导出`,
      submittedAt: now,
      completedAt: null,
      downloadUrl: null,
      retryCount: 0,
      resultSummary: null,
    };
    pushTask(t);
    const speed = window.__demoFastTask ? 0.1 : 1;
    const sched = (ms: number, patch: Partial<Task>) =>
      setTimeout(() => updateTask(taskId, patch), ms * speed);
    sched(3000, { status: 'running', progress: 20 });
    sched(10000, { status: 'running', progress: 50 });
    sched(20000, { status: 'running', progress: 80 });
    sched(30000, {
      status: 'success',
      progress: 100,
      completedAt: new Date(Date.now() + 30000).toISOString(),
      downloadUrl: '/demo-export-sample.csv',
      resultSummary: '已生成 CSV,7 天内有效',
    });
    return ok({ taskId }, path);
  }),

  http.get('/api/b/report/list', async ({ request }) => {
    await applyDelay();
    const url = new URL(request.url);
    const customerId = url.searchParams.get('customerId');
    let list = [...reports];
    if (customerId) list = list.filter((r) => r.customerId === customerId);
    const { page, pageSize } = pageParams(url);
    return ok(paginate(list, page, pageSize), '/api/b/report/list');
  }),

  http.get('/api/b/report/:id', async ({ params }) => {
    await applyDelay();
    const path = `/api/b/report/${params.id}`;
    const r = reports.find((x) => x.id === params.id);
    if (!r) return err(30015, '报告不存在', 'error.b.report_not_found', path, 404);
    return ok(makeReportDetail(r), path);
  }),
];
