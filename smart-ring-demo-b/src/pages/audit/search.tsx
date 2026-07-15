// 审计日志检索 — 超管视图
import { Button, Card, Input, Space, Table, Tag, Tooltip } from 'antd';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { auditService } from '@/services/misc/miscService';
import { JsonDiff } from '@/components/JsonDiff';
import type { AuditLog } from '@/services/types';

export default function AuditPage() {
  const [sp] = useSearchParams();
  const initialAction = sp.get('action') ?? '';
  const [filter, setFilter] = useState<{ traceId?: string; action?: string; userId?: string }>({
    action: initialAction,
  });
  const [traceInput, setTraceInput] = useState('');

  const { data } = useQuery({
    queryKey: ['audit', filter],
    queryFn: () => auditService.search({ page: 1, pageSize: 50, ...filter }),
  });

  return (
    <Card title="操作日志(超管视图)">
      <Space style={{ marginBottom: 16 }} wrap>
        <Input.Search
          placeholder="traceId(试试 demo-trace-001)"
          style={{ width: 280 }}
          value={traceInput}
          onChange={(e) => setTraceInput(e.target.value)}
          onSearch={(v) => setFilter((f) => ({ ...f, traceId: v || undefined }))}
          allowClear
          enterButton="按 traceId 串联"
        />
        <Input
          placeholder="操作类型(模糊)"
          style={{ width: 200 }}
          allowClear
          onChange={(e) => setFilter((f) => ({ ...f, action: e.target.value || undefined }))}
        />
        <Button
          onClick={() => {
            setTraceInput('demo-trace-001');
            setFilter({ traceId: 'demo-trace-001' });
          }}
        >
          一键演示串联
        </Button>
      </Space>
      <Table<AuditLog>
        rowKey="id"
        dataSource={data?.list ?? []}
        pagination={{ pageSize: 20 }}
        expandable={{
          expandedRowRender: (r) => <JsonDiff before={r.before} after={r.after} />,
        }}
        columns={[
          { title: '时间', dataIndex: 'timestamp', width: 200 },
          {
            title: 'traceId',
            dataIndex: 'traceId',
            render: (t) =>
              t === 'demo-trace-001' ? <Tag color="purple">{t}</Tag> : <code>{t}</code>,
          },
          { title: '来源', dataIndex: 'source' },
          { title: '操作人', dataIndex: 'userName' },
          { title: '操作', dataIndex: 'action' },
          { title: '资源', dataIndex: 'resourceId' },
          { title: 'IP', dataIndex: 'ip' },
          {
            title: '结果',
            dataIndex: 'result',
            render: (r, row) =>
              r === 'success' ? (
                <Tag color="green">成功</Tag>
              ) : (
                <Tooltip title={`错误码 ${row.errorCode ?? ''}`}>
                  <Tag color="red">失败</Tag>
                </Tooltip>
              ),
          },
        ]}
      />
    </Card>
  );
}
