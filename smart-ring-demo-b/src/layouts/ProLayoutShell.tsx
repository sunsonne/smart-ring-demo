// 主布局 —— 登录后使用,左侧支持一级 + 分组子菜单
import { ReactNode, useMemo, useState } from 'react';
import { Avatar, Badge, Button, Dropdown, Layout, Menu, message } from 'antd';
import * as Icons from '@ant-design/icons';
import { LogoutOutlined, BellOutlined } from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { MENU, MenuItemDef } from '@/config/menu';
import { hasPerm } from '@/stores/permissionStore';

const { Header, Sider, Content } = Layout;

type IconKey = keyof typeof Icons;

function IconByName({ name }: { name: string }) {
  const C = Icons[name as IconKey] as React.ComponentType | undefined;
  return C ? <C /> : null;
}

export function ProLayoutShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const auth = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  // 递归构建 antd Menu items(支持一层子菜单)
  type Item = { key: string; icon: React.ReactNode; label: React.ReactNode; children?: Item[] };
  const buildItems = (nodes: MenuItemDef[]): Item[] =>
    nodes
      .filter((m) => hasPerm(m.perm))
      .map((m) => {
        if (m.children && m.children.length) {
          const kids = buildItems(m.children);
          return { key: m.path, icon: <IconByName name={m.icon} />, label: m.label, children: kids };
        }
        return { key: m.path, icon: <IconByName name={m.icon} />, label: <Link to={m.path}>{m.label}</Link> };
      })
      .filter((it) => !it.children || it.children.length > 0);
  const items = buildItems(MENU);

  // 命中当前路由(子菜单也算);报告详情属于用户管理下
  const flatPaths = useMemo(() => {
    const out: { path: string; parent?: string }[] = [];
    for (const m of MENU) {
      if (m.children) {
        for (const c of m.children) out.push({ path: c.path, parent: m.path });
      } else {
        out.push({ path: m.path });
      }
    }
    return out;
  }, []);
  const path = location.pathname;
  const isReportDetail = path.startsWith('/b/report');
  const isCustomerAny = path.startsWith('/b/customer') || isReportDetail;
  const selectedKey = isCustomerAny
    ? '/b/customer'
    : flatPaths.find((f) => path.startsWith(f.path))?.path ?? '/b/workbench';
  const parentKey = flatPaths.find((f) => f.path === selectedKey)?.parent;

  const onLogout = async () => {
    await auth.logout();
    message.success('已退出登录');
    navigate('/login');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed} theme="dark" width={220}>
        <div
          style={{
            height: 56,
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          {collapsed ? '精卫' : '精卫中心 · 健康管理平台'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={parentKey ? [parentKey] : []}
          items={items}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <div style={{ color: '#262626', fontWeight: 500 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Link to="/b/notice">
              <Badge count={3} size="small">
                <BellOutlined style={{ fontSize: 18 }} />
              </Badge>
            </Link>
            <Dropdown
              menu={{
                items: [
                  { key: 'me', label: <Link to="/b/me">个人中心</Link> },
                  { type: 'divider' },
                  {
                    key: 'logout',
                    icon: <LogoutOutlined />,
                    label: '退出登录',
                    onClick: onLogout,
                  },
                ],
              }}
            >
              <Button type="text">
                <Avatar size="small" style={{ background: '#1677ff' }}>
                  {auth.user?.name?.[0] ?? 'U'}
                </Avatar>
                <span style={{ marginLeft: 8 }}>{auth.user?.name}</span>
              </Button>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ padding: 24, background: '#f5f5f5' }}>{children}</Content>
      </Layout>
    </Layout>
  );
}
