// ⚠️⚠️⚠️ DEMO ONLY · 严禁复制到生产工程 ⚠️⚠️⚠️
// 100 条审计日志 mock,操作类型收敛到 5 类。

import type { AuditLog } from '@/services/types';
import { ORG_ID } from './orgs';

// 5 类业务操作(直接存中文,前端不再映射)
const ACTIONS = [
  '设备入库',
  '设备激活',
  '用户数据下载',
  '用户健康报告下载',
  '设备删除',
];

const USERS = [
  { id: 'u_001', n: 'Alice' },
  { id: 'u_002', n: 'Bob' },
  { id: 'u_003', n: 'Carol' },
  { id: 'u_004', n: 'David' },
];

function pad(n: number, w = 3): string {
  return String(n).padStart(w, '0');
}

// 100 条日志覆盖 2026-06-01 ~ 2026-06-25(演示时间周期筛选)
export const auditLogs: AuditLog[] = Array.from({ length: 100 }, (_, i) => {
  const act = ACTIONS[i % ACTIONS.length]!;
  const user = USERS[i % USERS.length]!;
  const day = (i % 25) + 1;
  return {
    id: `log_${pad(i + 100)}`,
    traceId: `trace_${pad(i + 100, 5)}`,
    timestamp: `2026-06-${pad(day, 2)}T${pad((i % 23) + 1, 2)}:${pad((i * 7) % 60, 2)}:00.000Z`,
    userId: user.id,
    userName: user.n,
    orgId: ORG_ID,
    action: act,
    resourceType: 'business',
    resourceId: `res_${pad((i * 13) % 50, 4)}`,
    source: 'B 端',
    before: null,
    after: null,
    ip: `116.10.${pad((i % 250) + 1)}.${pad(((i * 7) % 250) + 1)}`,
    result: i % 17 === 0 ? 'failure' : 'success',
    errorCode: i % 17 === 0 ? 30099 : undefined,
  };
});

// 导出 5 类操作类型供页面下拉复用
export const AUDIT_ACTIONS = ACTIONS;
