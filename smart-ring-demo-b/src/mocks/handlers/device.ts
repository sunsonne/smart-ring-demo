import { http } from 'msw';
import { applyDelay, err, ok, pageParams, paginate } from '../utils';
import { devices } from '../data/devices';
import { pushTask, updateTask } from '../data/tasks';
import { nanoid } from 'nanoid';
import type { DeviceDetail, Task } from '@/services/types';

export const deviceHandlers = [
  http.get('/api/b/device/list', async ({ request }) => {
    await applyDelay();
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const sn = url.searchParams.get('sn');
    const owner = url.searchParams.get('ownerSubaccountId');
    const ownerName = url.searchParams.get('ownerName');
    let list = [...devices];
    if (status) list = list.filter((d) => d.status === status);
    if (sn) list = list.filter((d) => d.sn.includes(sn));
    if (owner) list = list.filter((d) => d.ownerSubaccountId === owner);
    if (ownerName)
      list = list.filter((d) => (d.ownerSubaccountName ?? '').includes(ownerName));
    const { page, pageSize } = pageParams(url);
    return ok(paginate(list, page, pageSize), '/api/b/device/list');
  }),

  http.post('/api/b/device/import-csv', async () => {
    await applyDelay();
    const taskId = `task_imp_${nanoid(6)}`;
    const now = new Date().toISOString();
    const t: Task = {
      id: taskId,
      type: 'device_import',
      status: 'queued',
      progress: 0,
      summary: '设备批量入库 100 条',
      submittedAt: now,
      completedAt: null,
      downloadUrl: null,
      retryCount: 0,
      resultSummary: null,
    };
    pushTask(t);
    // 异步推进 — 加速模式 1/10
    const speed = window.__demoFastTask ? 0.1 : 1;
    const sched = (ms: number, patch: Partial<Task>) => setTimeout(() => updateTask(taskId, patch), ms * speed);
    sched(2000, { status: 'running', progress: 30 });
    sched(5000, { status: 'running', progress: 60 });
    sched(8000, { status: 'running', progress: 90 });
    sched(10000, {
      status: 'success',
      progress: 100,
      completedAt: new Date(Date.now() + 10000).toISOString(),
      downloadUrl: '/demo-import-failures.csv',
      resultSummary: '成功 98,失败 2',
    });
    return ok({ taskId }, '/api/b/device/import-csv');
  }),

  http.post('/api/b/device/sell', async () => {
    await applyDelay();
    return ok(null, '/api/b/device/sell');
  }),

  http.post('/api/b/device/status-change', async ({ request }) => {
    await applyDelay();
    const body = (await request.json()) as { deviceId?: string; action?: string; reason?: string };
    if (!body.action || !body.reason) {
      return err(30001, '参数缺失', 'error.b.input', '/api/b/device/status-change', 422);
    }
    return ok(null, '/api/b/device/status-change');
  }),

  http.get('/api/b/device/:sn', async ({ params }) => {
    await applyDelay();
    const path = `/api/b/device/${params.sn}`;
    const d = devices.find((x) => x.sn === params.sn);
    if (!d) return err(30015, '设备不存在', 'error.b.device_not_found', path, 404);
    const detail: DeviceDetail = {
      ...d,
      timeline: [
        { status: 'in_stock', at: d.importedAt, operator: 'Alice(超管)', reason: null },
        ...(d.soldAt ? [{ status: 'sold' as const, at: d.soldAt, operator: d.ownerSubaccountName, reason: null }] : []),
        ...(d.activatedAt ? [{ status: 'active' as const, at: d.activatedAt, operator: '系统', reason: null }] : []),
        ...(d.disabledAt ? [{ status: 'disabled' as const, at: d.disabledAt, operator: 'Bob(管理员)', reason: d.note }] : []),
        ...(d.scrappedAt ? [{ status: 'scrapped' as const, at: d.scrappedAt, operator: 'Bob(管理员)', reason: d.scrapReason }] : []),
      ],
    };
    return ok(detail, path);
  }),
];
