// 机构设置 — 超管
import { Card, Descriptions } from 'antd';
import { useAuthStore } from '@/stores/authStore';

export default function OrgSettingsPage() {
  const { user } = useAuthStore();
  return (
    <Card title="机构设置(仅超管可见)">
      <Descriptions column={1} bordered>
        <Descriptions.Item label="机构名称">{user?.orgName}</Descriptions.Item>
        <Descriptions.Item label="机构 ID">{user?.orgId}</Descriptions.Item>
        <Descriptions.Item label="备案信息">粤 ICP 备 ******* 号 (mock)</Descriptions.Item>
        <Descriptions.Item label="数据保留策略">
          原始数据 ≥ 2 年(待法务确认);报告 ≥ 5 年;操作日志 ≥ 6 个月
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
}
