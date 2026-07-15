// ⚠️⚠️⚠️ DEMO ONLY · 严禁复制到生产工程 ⚠️⚠️⚠️
// 任务中心 mock + 运行时任务存储。
// 内存 Map,刷新页面即重置(符合 demo 定位)。

import type { Task } from '@/services/types';

const initialTasks: Task[] = [
  {
    id: 'task_demo_001',
    type: 'device_import',
    status: 'success',
    progress: 100,
    summary: '设备批量入库 100 条',
    submittedAt: '2026-06-24T08:00:00Z',
    completedAt: '2026-06-24T08:00:10Z',
    downloadUrl: '/demo-import-failures.csv',
    retryCount: 0,
    resultSummary: '成功 98,失败 2',
  },
  {
    id: 'task_demo_002',
    type: 'data_export',
    status: 'success',
    progress: 100,
    summary: '5 客户 × 90 天数据导出',
    submittedAt: '2026-06-22T03:00:00Z',
    completedAt: '2026-06-22T03:00:30Z',
    downloadUrl: '/demo-export-sample.csv',
    retryCount: 0,
    resultSummary: '已生成 CSV,7 天内有效',
  },
  {
    id: 'task_demo_003',
    type: 'data_export',
    status: 'running',
    progress: 45,
    summary: '10 客户 × 60 天数据导出',
    submittedAt: '2026-06-25T01:50:00Z',
    completedAt: null,
    downloadUrl: null,
    retryCount: 0,
    resultSummary: null,
  },
  {
    id: 'task_demo_004',
    type: 'device_import',
    status: 'queued',
    progress: 0,
    summary: '设备批量入库 50 条',
    submittedAt: '2026-06-25T01:55:00Z',
    completedAt: null,
    downloadUrl: null,
    retryCount: 0,
    resultSummary: null,
  },
  {
    id: 'task_demo_005',
    type: 'data_export',
    status: 'failed',
    progress: 30,
    summary: '20 客户 × 180 天数据导出',
    submittedAt: '2026-06-20T05:00:00Z',
    completedAt: '2026-06-20T05:05:00Z',
    downloadUrl: null,
    retryCount: 1,
    resultSummary: '数据量超限,请缩小范围重试',
  },
  {
    id: 'task_demo_006',
    type: 'data_export',
    status: 'expired',
    progress: 100,
    summary: '3 客户 × 30 天数据导出',
    submittedAt: '2026-06-10T05:00:00Z',
    completedAt: '2026-06-10T05:00:25Z',
    downloadUrl: null,
    retryCount: 0,
    resultSummary: '下载链接已过期,可重新生成',
  },
];

// 运行时可变 — handler 内会增删
export const tasks: Task[] = [...initialTasks];

export function pushTask(t: Task): void {
  tasks.unshift(t);
}
export function findTask(id: string): Task | undefined {
  return tasks.find((t) => t.id === id);
}
export function updateTask(id: string, patch: Partial<Task>): void {
  const t = findTask(id);
  if (t) Object.assign(t, patch);
}
