// ⚠️⚠️⚠️ DEMO ONLY · 严禁复制到生产工程 ⚠️⚠️⚠️
// 100 条审计日志 mock,3 条共享 traceId="demo-trace-001" 用于演示跨端串联。

import type { AuditLog } from '@/services/types';
import { ORG_ID } from './orgs';

const DEMO_TRACE = 'demo-trace-001';

// 预埋的 3 条串联日志 — B 端 + 后端 + 后端 同 traceId
const chained: AuditLog[] = [
  {
    id: 'log_chain_001',
    traceId: DEMO_TRACE,
    timestamp: '2026-06-24T03:15:01.230Z',
    userId: 'u_002',
    userName: 'Bob(管理员)',
    orgId: ORG_ID,
    action: 'customer.transfer',
    resourceType: 'customer',
    resourceId: 'cust_0005',
    source: 'B 端',
    before: { ownerSubaccountId: 'u_002', ownerSubaccountName: 'Bob(管理员)' },
    after: { ownerSubaccountId: 'u_003', ownerSubaccountName: 'Carol(管理员)' },
    ip: '116.10.20.30',
    result: 'success',
    reason: '客户主动要求换对接人',
  },
  {
    id: 'log_chain_002',
    traceId: DEMO_TRACE,
    timestamp: '2026-06-24T03:15:01.450Z',
    userId: 'system',
    userName: '系统',
    orgId: ORG_ID,
    action: 'audit.aop.log',
    resourceType: 'customer',
    resourceId: 'cust_0005',
    source: '后端服务',
    before: null,
    after: { module: 'customer-service', method: 'CustomerService#transfer', costMs: 145 },
    ip: '10.0.0.5',
    result: 'success',
  },
  {
    id: 'log_chain_003',
    traceId: DEMO_TRACE,
    timestamp: '2026-06-24T03:15:02.120Z',
    userId: 'system',
    userName: '系统',
    orgId: ORG_ID,
    action: 'notice.push',
    resourceType: 'notice',
    resourceId: 'n_003',
    source: '后端服务',
    before: null,
    after: { toUserId: 'u_003', title: '您的客户已被转移' },
    ip: '10.0.0.5',
    result: 'success',
  },
];

const ACTIONS = [
  { a: 'auth.login', r: 'session' },
  { a: 'auth.logout', r: 'session' },
  { a: 'subaccount.invite', r: 'subaccount' },
  { a: 'subaccount.role_change', r: 'subaccount' },
  { a: 'subaccount.disable', r: 'subaccount' },
  { a: 'device.import', r: 'device' },
  { a: 'device.sell', r: 'device' },
  { a: 'device.status_change', r: 'device' },
  { a: 'customer.unmask_phone', r: 'customer' },
  { a: 'customer.note_update', r: 'customer' },
  { a: 'customer.tag_update', r: 'customer' },
  { a: 'report.download', r: 'report' },
];

const USERS = [
  { id: 'u_001', n: 'Alice(超管)' },
  { id: 'u_002', n: 'Bob(管理员)' },
  { id: 'u_003', n: 'Carol(管理员)' },
  { id: 'u_004', n: 'David(查询员)' },
];

function pad(n: number, w = 3): string {
  return String(n).padStart(w, '0');
}

const others: AuditLog[] = Array.from({ length: 97 }, (_, i) => {
  const act = ACTIONS[i % ACTIONS.length]!;
  const user = USERS[i % USERS.length]!;
  const day = (i % 20) + 1;
  return {
    id: `log_${pad(i + 100)}`,
    traceId: `trace_${pad(i + 100, 5)}`,
    timestamp: `2026-06-${pad(day, 2)}T${pad((i % 23) + 1, 2)}:${pad((i * 7) % 60, 2)}:00.000Z`,
    userId: user.id,
    userName: user.n,
    orgId: ORG_ID,
    action: act.a,
    resourceType: act.r,
    resourceId: `${act.r}_${pad((i * 13) % 50, 4)}`,
    source: 'B 端',
    before: i % 3 === 0 ? { value: '旧值占位' } : null,
    after: i % 3 === 0 ? { value: '新值占位' } : null,
    ip: `116.10.${pad((i % 250) + 1)}.${pad(((i * 7) % 250) + 1)}`,
    result: i % 13 === 0 ? 'failure' : 'success',
    errorCode: i % 13 === 0 ? 30099 : undefined,
  };
});

export const auditLogs: AuditLog[] = [...chained, ...others];
