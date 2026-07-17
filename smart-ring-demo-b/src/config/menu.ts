// 左侧菜单配置 —— 支持一级 + 分组子菜单
import type { Role } from '@/services/types';
import { hasPerm } from '@/stores/permissionStore';

export interface MenuItemDef {
  key: string;
  path: string;
  label: string;
  icon: string; // antd icon 名
  perm: string;
  children?: MenuItemDef[];
}

export const MENU: MenuItemDef[] = [
  { key: 'workbench', path: '/b/workbench', label: '工作台', icon: 'DashboardOutlined', perm: 'workbench:view' },
  { key: 'customer', path: '/b/customer', label: '用户健康中心', icon: 'UserOutlined', perm: 'customer:list' },
  { key: 'task', path: '/b/task', label: '数据中心', icon: 'ScheduleOutlined', perm: 'workbench:view' },
  {
    key: 'admin',
    path: '/b/admin',
    label: '管理中心',
    icon: 'AppstoreOutlined',
    perm: 'workbench:view',
    children: [
      { key: 'device', path: '/b/device', label: '设备管理', icon: 'TabletOutlined', perm: 'device:list' },
      { key: 'subaccount', path: '/b/subaccount', label: '账号管理', icon: 'TeamOutlined', perm: 'subaccount:list' },
      { key: 'notice', path: '/b/notice', label: '站内通知', icon: 'BellOutlined', perm: 'workbench:view' },
      { key: 'audit', path: '/b/audit', label: '操作日志', icon: 'FileSearchOutlined', perm: 'audit:view' },
    ],
  },
  { key: 'me', path: '/b/me', label: '个人中心', icon: 'IdcardOutlined', perm: 'workbench:view' },
];

export function getVisibleMenu(_role: Role): MenuItemDef[] {
  const filterTree = (items: MenuItemDef[]): MenuItemDef[] =>
    items
      .filter((m) => hasPerm(m.perm))
      .map((m) => (m.children ? { ...m, children: filterTree(m.children) } : m))
      .filter((m) => !m.children || m.children.length > 0);
  return filterTree(MENU);
}
