// 站内通知
import { Badge, Card, List, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { noticeService } from '@/services/misc/miscService';
import { fmtDateTime } from '@/utils/date';

export default function NoticeInboxPage() {
  const { data } = useQuery({
    queryKey: ['notice', 'list'],
    queryFn: () => noticeService.list({ page: 1, pageSize: 50 }),
  });

  return (
    <Card title="站内通知">
      <List
        dataSource={data?.list ?? []}
        renderItem={(n) => (
          <List.Item>
            <List.Item.Meta
              title={
                <span>
                  {!n.read && <Badge dot style={{ marginRight: 8 }} />}
                  {n.title}
                  <Tag color="blue" style={{ marginLeft: 8 }}>
                    {n.type === 'task_result' ? '任务回执' : n.type === 'announcement' ? '公告' : '系统'}
                  </Tag>
                </span>
              }
              description={
                <div>
                  <div>{n.body}</div>
                  <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
                    {fmtDateTime(n.createdAt)}
                  </div>
                </div>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );
}
