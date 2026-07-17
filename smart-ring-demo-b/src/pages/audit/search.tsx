// 审计日志检索
import { Card, DatePicker, Input, Select, Space, Table, Tag, Tooltip } from 'antd';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Dayjs } from 'dayjs';
import { auditService } from '@/services/misc/miscService';
import { fmtDateTime } from '@/utils/date';
import type { AuditLog } from '@/services/types';

// 与 mocks/data/auditLogs.ts 的 AUDIT_ACTIONS 对齐
const ACTION_OPTIONS = [
  '设备入库',
  '设备激活',
  '用户数据下载',
  '用户健康报告下载',
  '设备删除',
];

export default function AuditPage() {
  const [filter, setFilter] = useState<{
    userName?: string;
    action?: string;
    startTime?: string;
    endTime?: string;
  }>({});

  const { data } = useQuery({
    queryKey: ['audit', filter],
    queryFn: () => auditService.search({ page: 1, pageSize: 50, ...filter }),
  });

  const onRangeChange = (v: [Dayjs | null, Dayjs | null] | null) => {
    setFilter((f) => ({
      ...f,
      startTime: v?.[0]?.startOf('day').toISOString(),
      endTime: v?.[1]?.endOf('day').toISOString(),
    }));
  };

  return (
    <Card title="操作日志">
      <Space style={{ marginBottom: 16 }} wrap>
        <Input
          placeholder="操作人"
          style={{ width: 200 }}
          allowClear
          onChange={(e) => setFilter((f) => ({ ...f, userName: e.target.value || undefined }))}
        />
        <DatePicker.RangePicker
          placeholder={['开始日期', '结束日期']}
          onChange={(v) => onRangeChange(v as [Dayjs | null, Dayjs | null] | null)}
        />
        <Select
          placeholder="操作类型"
          style={{ width: 200 }}
          allowClear
          options={ACTION_OPTIONS.map((a) => ({ label: a, value: a }))}
          onChange={(v) => setFilter((f) => ({ ...f, action: v || undefined }))}
        />
      </Space>
      <Table<AuditLog>
        rowKey="id"
        dataSource={data?.list ?? []}
        pagination={{ pageSize: 20 }}
        columns={[
          { title: '时间', dataIndex: 'timestamp', width: 180, render: (v: string) => fmtDateTime(v) },
          { title: '操作人', dataIndex: 'userName' },
          { title: '操作类型', dataIndex: 'action' },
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
