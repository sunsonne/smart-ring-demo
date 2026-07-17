// 个人中心
import { Card, Descriptions, Switch } from 'antd';
import { useAuthStore } from '@/stores/authStore';

export default function MePage() {
  const { user } = useAuthStore();
  if (!user) return null;

  return (
    <Card title="个人中心">
      <Descriptions column={1} bordered>
        <Descriptions.Item label="姓名">{user.name}</Descriptions.Item>
        <Descriptions.Item label="邮箱">{user.email}</Descriptions.Item>
        <Descriptions.Item label="角色">
          {user.role === 'superadmin' ? '超管' : user.role === 'admin' ? '管理员' : '查询员'}
        </Descriptions.Item>
        <Descriptions.Item label="机构">{user.orgName}</Descriptions.Item>
        <Descriptions.Item label="MFA">
          <Switch checked={user.mfaEnabled} disabled />
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
}
