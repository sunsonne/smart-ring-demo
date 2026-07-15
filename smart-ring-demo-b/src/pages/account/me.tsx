// 个人中心 + 机构设置(合并 — 简化版)
import { Card, Descriptions, Switch, message } from 'antd';
import { useAuthStore } from '@/stores/authStore';

export default function MePage() {
  const { user } = useAuthStore();
  if (!user) return null;

  return (
    <Card title="个人中心">
      <Descriptions column={1} bordered>
        <Descriptions.Item label="姓名">{user.name}</Descriptions.Item>
        <Descriptions.Item label="邮箱">{user.email}</Descriptions.Item>
        <Descriptions.Item label="手机号">{user.phone}</Descriptions.Item>
        <Descriptions.Item label="角色">
          {user.role === 'superadmin' ? '超管' : user.role === 'admin' ? '管理员' : '查询员'}
        </Descriptions.Item>
        <Descriptions.Item label="机构">{user.orgName}</Descriptions.Item>
        <Descriptions.Item label="MFA(此处仅展示;开关在 demo-tools)">
          <Switch
            checked={user.mfaEnabled}
            disabled
            onChange={() => message.info('请在 demo-tools 切换 MFA')}
          />
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
}
