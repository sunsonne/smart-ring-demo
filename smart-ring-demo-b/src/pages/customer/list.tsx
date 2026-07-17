// 用户列表 —— 多维筛选 + 行点击进详情(去手机号)
import { Input, Select, Space, Table, Tag } from 'antd';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { customerService } from '@/services/customer/customerService';
import { fmtDateTime } from '@/utils/date';
import type { Customer, CustomerReportStatus } from '@/services/types';

const STATUS_TAG: Record<CustomerReportStatus, { color: string; text: string }> = {
  normal: { color: 'green', text: '正常' },
  no_data_24h: { color: 'orange', text: '24h无上报' },
  consent_revoked: { color: 'red', text: '已撤回授权' },
  not_activated: { color: 'default', text: '未激活' },
};

export default function CustomerListPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<{ sn?: string; userId?: string; status?: string }>({});
  const { data } = useQuery({
    queryKey: ['customer', 'list', filter],
    queryFn: () => customerService.list({ page: 1, pageSize: 50, ...filter }),
  });

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input.Search
            placeholder="设备号"
            style={{ width: 200 }}
            allowClear
            onSearch={(v) => setFilter((f) => ({ ...f, sn: v }))}
          />
          <Input.Search
            placeholder="用户 ID"
            style={{ width: 200 }}
            allowClear
            onSearch={(v) => setFilter((f) => ({ ...f, userId: v }))}
          />
          <Select
            placeholder="上报状态"
            style={{ width: 160 }}
            allowClear
            options={Object.entries(STATUS_TAG).map(([k, v]) => ({ value: k, label: v.text }))}
            onChange={(v) => setFilter((f) => ({ ...f, status: v }))}
          />
        </Space>
      </div>
      <Table<Customer>
        rowKey="id"
        dataSource={data?.list ?? []}
        pagination={{ pageSize: 20 }}
        onRow={(r) => ({
          onClick: () => navigate(`/b/customer/${r.id}`),
          style: { cursor: 'pointer' },
        })}
        columns={[
          { title: '用户 ID', dataIndex: 'id' },
          {
            title: '性别',
            dataIndex: 'gender',
            render: (g: string) => (g === 'female' ? '女' : g === 'male' ? '男' : '-'),
          },
          { title: '年龄', dataIndex: 'age' },
          { title: '设备 SN', dataIndex: 'deviceSn' },
          {
            title: '上报状态',
            dataIndex: 'reportStatus',
            render: (s: CustomerReportStatus) => {
              const t = STATUS_TAG[s];
              return <Tag color={t.color}>{t.text}</Tag>;
            },
          },
          {
            title: '最近上报',
            dataIndex: 'lastReportAt',
            render: (v: string | null) => fmtDateTime(v),
          },
          { title: '归属', dataIndex: 'ownerSubaccountName' },
          {
            title: '标签',
            dataIndex: 'tags',
            render: (tags: string[]) => tags.map((t) => <Tag key={t}>{t}</Tag>),
          },
        ]}
      />
    </div>
  );
}
