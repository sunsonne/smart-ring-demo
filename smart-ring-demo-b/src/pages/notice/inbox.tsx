// 站内信
import { Badge, Card, List, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { noticeService } from '@/services/misc/miscService';
import dayjs from 'dayjs';

export default function NoticeInboxPage() {
  const { data } = useQuery({
    queryKey: ['notice', 'list'],
    queryFn: () => noticeService.list({ page: 1, pageSize: 50 }),
  });

  return (
    <Card title="站内信">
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
                    {dayjs(n.createdAt).format('YYYY-MM-DD HH:mm')}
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
