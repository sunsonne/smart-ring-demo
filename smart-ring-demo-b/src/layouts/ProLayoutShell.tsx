// 主布局 — 仅登录后使用,集成左侧菜单 + 顶部用户区
import { ReactNode, useState } from 'react';
import { Avatar, Badge, Button, Dropdown, Layout, Menu, message } from 'antd';
import * as Icons from '@ant-design/icons';
import { LogoutOutlined, BellOutlined } from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { MENU } from '@/config/menu';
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

  const visible = MENU.filter((m) => hasPerm(m.perm));
  const items = visible.map((m) => ({
    key: m.path,
    icon: <IconByName name={m.icon} />,
    label: <Link to={m.path}>{m.label}</Link>,
  }));

  const selectedKey =
    visible.find((m) => location.pathname.startsWith(m.path))?.path ?? '/b/workbench';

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
          {collapsed ? '智戒' : '智戒健康 · 机构平台'}
        </div>
        <Menu theme="dark" mode="inline" selectedKeys={[selectedKey]} items={items} />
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
          <div style={{ color: '#262626', fontWeight: 500 }}>
            {auth.user?.orgName} <span style={{ color: '#bfbfbf', marginLeft: 8 }}>Demo</span>
          </div>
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
