// 数据中心 —— 任务轮询 + 进度条
import { Button, Card, Progress, Table, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { taskService } from '@/services/misc/miscService';
import { fmtDateTime } from '@/utils/date';
import type { Task, TaskStatus } from '@/services/types';

const STATUS_TAG: Record<TaskStatus, { color: string; text: string }> = {
  queued: { color: 'default', text: '排队中' },
  running: { color: 'blue', text: '进行中' },
  success: { color: 'green', text: '完成' },
  failed: { color: 'red', text: '失败' },
  expired: { color: 'orange', text: '已过期' },
};

const TYPE_LABEL: Record<string, string> = {
  device_import: '设备入库',
  data_export: '数据下载',
  scrap_review: '报损审批',
};

export default function TaskCenterPage() {
  const { data } = useQuery({
    queryKey: ['task', 'list'],
    queryFn: () => taskService.list({ page: 1, pageSize: 50 }),
    refetchInterval: 1000, // 轮询
  });

  return (
    <Card title="数据中心">
      <Table<Task>
        rowKey="id"
        dataSource={data?.list ?? []}
        pagination={false}
        columns={[
          { title: '任务 ID', dataIndex: 'id', width: 180 },
          {
            title: '类型',
            dataIndex: 'type',
            render: (t) => TYPE_LABEL[t] ?? t,
          },
          { title: '摘要', dataIndex: 'summary' },
          {
            title: '状态',
            dataIndex: 'status',
            render: (s: TaskStatus) => <Tag color={STATUS_TAG[s].color}>{STATUS_TAG[s].text}</Tag>,
          },
          {
            title: '进度',
            dataIndex: 'progress',
            render: (p: number, r) => (
              <Progress
                percent={p}
                size="small"
                status={r.status === 'failed' ? 'exception' : undefined}
              />
            ),
          },
          { title: '提交时间', dataIndex: 'submittedAt', render: (v: string) => fmtDateTime(v) },
          { title: '完成时间', dataIndex: 'completedAt', render: (v: string | null) => fmtDateTime(v) },
          {
            title: '操作',
            render: (_, r) =>
              r.downloadUrl && r.status === 'success' ? (
                <a href={r.downloadUrl} download>
                  <Button type="link" size="small">
                    下载
                  </Button>
                </a>
              ) : r.status === 'expired' ? (
                <Button type="link" size="small">
                  重新生成
                </Button>
              ) : null,
          },
        ]}
      />
    </Card>
  );
}
