// 权限 store — 由 authStore 的 role 派生,提供 hasPerm(code) 判断
// 生产工程的权限码应由后端 /api/b/account/me 返回,这里 demo 用前端表
import { create } from 'zustand';
import { useAuthStore } from './authStore';
import type { Role } from '@/services/types';

// 权限码表 — 与 PRD §3 角色表对齐
const PERMS: Record<Role, Set<string>> = {
  superadmin: new Set([
    'workbench:view',
    'subaccount:list',
    'subaccount:write',
    'device:list',
    'device:write',
    'customer:list',
    'customer:write',
    'customer:transfer',
    'customer:unmask',
    'data:query',
    'data:export',
    'report:view',
    'report:download',
    'audit:view',
    'org:settings',
  ]),
  admin: new Set([
    'workbench:view',
    'subaccount:list',
    'subaccount:write',
    'device:list',
    'device:write',
    'customer:list',
    'customer:write',
    'customer:transfer',
    'customer:unmask',
    'data:query',
    'data:export',
    'report:view',
    'report:download',
  ]),
  viewer: new Set([
    'workbench:view',
    'customer:list',
    'customer:unmask',
    'data:query',
    'report:view',
    'report:download',
  ]),
};

interface PermState {
  hasPerm: (code: string) => boolean;
}

export const usePermStore = create<PermState>(() => ({
  hasPerm: (code) => {
    const role = useAuthStore.getState().user?.role;
    if (!role) return false;
    return PERMS[role].has(code);
  },
}));

export function hasPerm(code: string): boolean {
  return usePermStore.getState().hasPerm(code);
}
