// ⚠️⚠️⚠️ DEMO ONLY · 严禁复制到生产工程 ⚠️⚠️⚠️
// 30 个客户 mock,覆盖 4 种上报状态。

import type { Customer, CustomerDetail, CustomerReportStatus } from '@/services/types';
import { subaccounts } from './orgs';

function pad(n: number, w = 4): string {
  return String(n).padStart(w, '0');
}

const TAGS_POOL = ['VIP', '高风险', '新用户', '试用期', '长期使用', '需回访', '家属', '其他'];

function mkCustomer(idx: number, status: CustomerReportStatus): Customer {
  const id = `cust_${pad(idx + 1)}`;
  const tail = pad(1000 + idx, 4);
  const ownerIdx = idx % 4;
  const owner = subaccounts[ownerIdx]!;
  return {
    id,
    phoneMasked: `138****${tail}`,
    phoneTail4: tail,
    gender: idx % 2 === 0 ? 'female' : 'male',
    age: 25 + (idx % 40),
    deviceSn: `R-${pad(40 + (idx % 5) + 1, 6)}`,
    reportStatus: status,
    lastReportAt:
      status === 'consent_revoked' || status === 'not_activated'
        ? null
        : status === 'no_data_24h'
          ? '2026-06-23T20:00:00Z'
          : '2026-06-25T01:00:00Z',
    ownerSubaccountId: owner.id,
    ownerSubaccountName: owner.name,
    tags: [TAGS_POOL[idx % TAGS_POOL.length]!],
    note: idx % 5 === 0 ? '客户反馈睡眠改善' : '',
  };
}

// 20 normal + 5 revoked + 3 no_data_24h + 2 not_activated = 30
export const customers: Customer[] = [
  ...Array.from({ length: 20 }, (_, i) => mkCustomer(i, 'normal')),
  ...Array.from({ length: 5 }, (_, i) => mkCustomer(20 + i, 'consent_revoked')),
  ...Array.from({ length: 3 }, (_, i) => mkCustomer(25 + i, 'no_data_24h')),
  ...Array.from({ length: 2 }, (_, i) => mkCustomer(28 + i, 'not_activated')),
];

export function makeCustomerDetail(c: Customer): CustomerDetail {
  return {
    ...c,
    registeredAt: '2026-05-10T02:00:00Z',
    bindAt: '2026-05-12T03:30:00Z',
  };
}

// 用于看明文演示的"明文手机号"(仅 demo)
export function unmaskedPhone(c: Customer): string {
  return `138${c.phoneTail4.padStart(8, '0')}`.slice(0, 11);
}
