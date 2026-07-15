// ⚠️⚠️⚠️ DEMO ONLY · 严禁复制到生产工程 ⚠️⚠️⚠️
// 此文件为前端演示用 mock 数据,不包含任何真实用户信息。
// 生产工程的设备/客户/账号数据应来自 TDSQL-C MySQL,见 P3.* 模块。

import type { CurrentUser, Notice, Subaccount } from '@/services/types';

export const ORG_ID = 'org_demo_001';
export const ORG_NAME = '智戒健康(广州)有限公司';

// 5 个子账号(1 超管 + 2 管理员 + 2 查询员,其中 1 个查询员已停用)
export const subaccounts: Subaccount[] = [
  {
    id: 'u_001',
    name: 'Alice(超管)',
    email: 'alice@demo.com',
    phoneMasked: '138****0001',
    role: 'superadmin',
    status: 'active',
    customerCount: 30,
    createdAt: '2026-03-01T02:00:00Z',
    lastLoginAt: '2026-06-25T01:30:00Z',
  },
  {
    id: 'u_002',
    name: 'Bob(管理员)',
    email: 'bob@demo.com',
    phoneMasked: '138****0002',
    role: 'admin',
    status: 'active',
    customerCount: 15,
    createdAt: '2026-03-10T02:00:00Z',
    lastLoginAt: '2026-06-24T08:15:00Z',
  },
  {
    id: 'u_003',
    name: 'Carol(管理员)',
    email: 'carol@demo.com',
    phoneMasked: '138****0003',
    role: 'admin',
    status: 'active',
    customerCount: 8,
    createdAt: '2026-03-15T02:00:00Z',
    lastLoginAt: '2026-06-23T10:20:00Z',
  },
  {
    id: 'u_004',
    name: 'David(查询员)',
    email: 'david@demo.com',
    phoneMasked: '138****0004',
    role: 'viewer',
    status: 'active',
    customerCount: 5,
    createdAt: '2026-04-01T02:00:00Z',
    lastLoginAt: '2026-06-25T00:10:00Z',
  },
  {
    id: 'u_005',
    name: 'Eva(查询员,已停用)',
    email: 'eva@demo.com',
    phoneMasked: '138****0005',
    role: 'viewer',
    status: 'disabled',
    customerCount: 2,
    createdAt: '2026-04-15T02:00:00Z',
    lastLoginAt: '2026-05-10T03:30:00Z',
  },
];

// 当前登录用户(由 demoStore.role 派生,默认超管)
export function makeCurrentUser(role: 'superadmin' | 'admin' | 'viewer'): CurrentUser {
  const byRole: Record<typeof role, Subaccount> = {
    superadmin: subaccounts[0]!,
    admin: subaccounts[1]!,
    viewer: subaccounts[3]!,
  };
  const s = byRole[role];
  return {
    id: s.id,
    name: s.name,
    email: s.email,
    phone: s.phoneMasked,
    role: s.role,
    orgId: ORG_ID,
    orgName: ORG_NAME,
    mfaEnabled: false,
  };
}

export const notices: Notice[] = [
  {
    id: 'n_001',
    type: 'task_result',
    title: '设备批量入库任务已完成',
    body: '本次入库共 98 条成功,2 条失败。详情见任务中心 task_demo_001。',
    createdAt: '2026-06-25T00:30:00Z',
    read: false,
  },
  {
    id: 'n_002',
    type: 'announcement',
    title: '系统升级公告',
    body: '2026-07-01 02:00-04:00 平台升级,期间数据查询可能短暂不可用。',
    createdAt: '2026-06-24T08:00:00Z',
    read: false,
  },
  {
    id: 'n_003',
    type: 'system',
    title: '您的客户已被转移',
    body: '客户 cust_demo_005 已由 Bob 转移至 Carol 名下,操作时间 2026-06-23 18:45。',
    createdAt: '2026-06-23T10:45:00Z',
    read: false,
  },
  {
    id: 'n_004',
    type: 'task_result',
    title: '异步导出任务已完成',
    body: '60 天数据导出 task_demo_002 已就绪,下载链接 7 天内有效。',
    createdAt: '2026-06-22T03:20:00Z',
    read: true,
  },
  {
    id: 'n_005',
    type: 'announcement',
    title: '隐私协议更新通知',
    body: '我司隐私协议已更新,请前往「设置」查看。',
    createdAt: '2026-06-20T01:00:00Z',
    read: true,
  },
];

export const TAG_LIBRARY = [
  'VIP',
  '高风险',
  '新用户',
  '试用期',
  '长期使用',
  '需回访',
  '家属',
  '其他',
];
