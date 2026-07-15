// 左侧菜单配置 — 根据权限过滤
import type { Role } from '@/services/types';

export interface MenuItemDef {
  key: string;
  path: string;
  label: string;
  icon: string; // antd icon 名
  perm: string;
}

export const MENU: MenuItemDef[] = [
  { key: 'workbench', path: '/b/workbench', label: '工作台', icon: 'DashboardOutlined', perm: 'workbench:view' },
  { key: 'subaccount', path: '/b/subaccount', label: '子账号管理', icon: 'TeamOutlined', perm: 'subaccount:list' },
  { key: 'device', path: '/b/device', label: '设备生命周期', icon: 'TabletOutlined', perm: 'device:list' },
  { key: 'customer', path: '/b/customer', label: '客户管理', icon: 'UserOutlined', perm: 'customer:list' },
  { key: 'task', path: '/b/task', label: '任务中心', icon: 'ScheduleOutlined', perm: 'workbench:view' },
  { key: 'notice', path: '/b/notice', label: '站内信', icon: 'BellOutlined', perm: 'workbench:view' },
  { key: 'audit', path: '/b/audit', label: '操作日志', icon: 'FileSearchOutlined', perm: 'audit:view' },
  { key: 'org', path: '/b/org', label: '机构设置', icon: 'SettingOutlined', perm: 'org:settings' },
  { key: 'me', path: '/b/me', label: '个人中心', icon: 'IdcardOutlined', perm: 'workbench:view' },
];

import { hasPerm } from '@/stores/permissionStore';

export function getVisibleMenu(_role: Role): MenuItemDef[] {
  return MENU.filter((m) => hasPerm(m.perm));
}
