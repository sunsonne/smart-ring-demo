// ⚠️⚠️⚠️ DEMO ONLY · 严禁复制到生产工程 ⚠️⚠️⚠️
// 50 台设备 mock,覆盖 5 个状态。

import type { Device, DeviceStatus } from '@/services/types';
import { subaccounts } from './orgs';

function pad(n: number, w = 6): string {
  return String(n).padStart(w, '0');
}

function mkDevice(idx: number, status: DeviceStatus): Device {
  const sn = `R-${pad(idx + 1)}`;
  const id = `dev_${pad(idx + 1, 4)}`;
  const importedAt = `2026-04-${pad(((idx % 28) + 1), 2)}T02:00:00Z`;
  const base: Device = {
    id,
    sn,
    status,
    importedAt,
    soldAt: null,
    activatedAt: null,
    disabledAt: null,
    scrappedAt: null,
    scrapReason: null,
    ownerUserIdMasked: null,
    ownerSubaccountId: null,
    ownerSubaccountName: null,
    note: null,
  };
  if (status === 'sold' || status === 'active' || status === 'disabled' || status === 'scrapped') {
    base.soldAt = `2026-05-${pad(((idx % 28) + 1), 2)}T03:30:00Z`;
    const owner = subaccounts[(idx % 4) + 0]!;
    base.ownerSubaccountId = owner.id;
    base.ownerSubaccountName = owner.name;
  }
  if (status === 'active' || status === 'disabled' || status === 'scrapped') {
    base.activatedAt = `2026-05-${pad(((idx % 28) + 5), 2)}T05:30:00Z`;
    base.ownerUserIdMasked = `wx_****${pad(idx, 4)}`;
  }
  if (status === 'disabled') {
    base.disabledAt = '2026-06-20T07:00:00Z';
    base.note = '暂停采集,客户反馈佩戴不适';
  }
  if (status === 'scrapped') {
    base.scrappedAt = '2026-06-22T07:00:00Z';
    base.scrapReason = '设备进水后无法开机';
  }
  return base;
}

// 30 在库 + 10 出售 + 5 激活 + 3 停用 + 2 报损 = 50
export const devices: Device[] = [
  ...Array.from({ length: 30 }, (_, i) => mkDevice(i, 'in_stock')),
  ...Array.from({ length: 10 }, (_, i) => mkDevice(30 + i, 'sold')),
  ...Array.from({ length: 5 }, (_, i) => mkDevice(40 + i, 'active')),
  ...Array.from({ length: 3 }, (_, i) => mkDevice(45 + i, 'disabled')),
  ...Array.from({ length: 2 }, (_, i) => mkDevice(48 + i, 'scrapped')),
];
