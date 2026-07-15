// 客户详情 — 4 Tab
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Descriptions,
  Form,
  Input,
  Modal,
  Radio,
  Select,
  Space,
  Spin,
  Table,
  Tabs,
  Tag,
  message,
} from 'antd';
import { useEffect, useRef, useState } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import ReactECharts from 'echarts-for-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { customerService } from '@/services/customer/customerService';
import { dataService, reportService } from '@/services/data/dataService';
import { subaccountService } from '@/services/subaccount/subaccountService';
import type { Metric, ReportSummary } from '@/services/types';
import { SensitiveValue } from '@/components/SensitiveValue';
import { Permission } from '@/components/Permission';
import { ApiError } from '@/services/http/types';

const METRIC_LABEL: Record<Metric, string> = {
  heart_rate: '心率',
  spo2: '血氧',
  temperature: '体温',
  steps: '步数',
  sleep: '睡眠',
};

export default function CustomerDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: detail } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => customerService.detail(id),
    enabled: !!id,
  });

  const [unmaskOpen, setUnmaskOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [unmasked, setUnmasked] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!unmasked) return;
    setCountdown(60);
    const tick = window.setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          window.clearInterval(tick);
          setUnmasked(null);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    timerRef.current = tick;
    return () => window.clearInterval(tick);
  }, [unmasked]);

  // 健康数据 Tab
  const [metric, setMetric] = useState<Metric>('heart_rate');
  const [range, setRange] = useState<[Dayjs, Dayjs]>([dayjs().subtract(6, 'day'), dayjs()]);
  const { data: points, isFetching } = useQuery({
    queryKey: ['data', 'query', id, metric, range[0].toISOString(), range[1].toISOString()],
    queryFn: () =>
      dataService.query({
        customerId: id,
        metric,
        start: range[0].toISOString(),
        end: range[1].toISOString(),
      }),
    enabled: !!id,
  });

  // 报告 Tab
  const { data: reports } = useQuery({
    queryKey: ['report', 'list', id],
    queryFn: () => reportService.list({ page: 1, pageSize: 50, customerId: id }),
    enabled: !!id,
  });

  const { data: subs } = useQuery({
    queryKey: ['subaccount', 'list'],
    queryFn: () => subaccountService.list({ page: 1, pageSize: 50 }),
  });

  const unmaskMutation = useMutation({
    mutationFn: (v: { password: string; reason: string }) => customerService.unmaskPhone(id, v),
    onSuccess: (r) => {
      setUnmasked(r.phone);
      setUnmaskOpen(false);
      message.success('已显示明文,60s 后自动恢复脱敏');
    },
    onError: (e) => message.error(e instanceof ApiError ? e.message : '操作失败'),
  });

  const transferMutation = useMutation({
    mutationFn: (v: { toUserId: string; reason: string }) => customerService.transfer(id, v),
    onSuccess: () => {
      message.success('转移成功,审计已记录');
      setTransferOpen(false);
      qc.invalidateQueries({ queryKey: ['customer', id] });
    },
    onError: (e) => message.error(e instanceof ApiError ? e.message : '转移失败'),
  });

  const exportMutation = useMutation({
    mutationFn: () =>
      dataService.exportTask({
        customerIds: [id],
        metrics: ['heart_rate', 'spo2', 'temperature', 'steps', 'sleep'],
        start: range[0].subtract(60, 'day').toISOString(),
        end: range[1].toISOString(),
      }),
    onSuccess: (r) => {
      message.success(`异步导出已提交:${r.taskId}`);
      setExportOpen(false);
      navigate('/b/task');
    },
  });

  if (!detail) return <Spin tip="加载中..." />;

  const chartOption = {
    tooltip: { trigger: 'axis' as const },
    xAxis: { type: 'category' as const, data: (points?.points ?? []).map((p) => p.ts.slice(5, 16)) },
    yAxis: { type: 'value' as const, scale: true },
    grid: { left: 50, right: 20, top: 20, bottom: 50 },
    dataZoom: [{ type: 'inside' as const }],
    series: [
      {
        type: 'line' as const,
        smooth: true,
        symbol: 'none',
        data: (points?.points ?? []).map((p) => p.value),
      },
    ],
  };

  const dataTabContent = (
    <Card>
      {detail.reportStatus === 'consent_revoked' && (
        <Alert
          type="warning"
          showIcon
          message="该用户已撤回健康数据收集授权,无可用数据"
          style={{ marginBottom: 16 }}
        />
      )}
      <Space style={{ marginBottom: 16 }} wrap>
        <Radio.Group value={metric} onChange={(e) => setMetric(e.target.value)}>
          {Object.entries(METRIC_LABEL).map(([k, v]) => (
            <Radio.Button key={k} value={k}>
              {v}
            </Radio.Button>
          ))}
        </Radio.Group>
        <DatePicker.RangePicker
          value={range}
          onChange={(v) => v && v[0] && v[1] && setRange([v[0], v[1]])}
          disabledDate={(current) => {
            if (!range[0]) return false;
            return Math.abs(current.diff(range[0], 'day')) > 31;
          }}
        />
        <span style={{ color: '#fa541c', fontSize: 12 }}>单次查询时间窗 ≤ 31 天</span>
        <Permission code="data:export">
          <Button onClick={() => setExportOpen(true)}>长时段?走异步导出</Button>
        </Permission>
      </Space>
      {isFetching ? (
        <Spin />
      ) : (
        <ReactECharts option={chartOption} style={{ height: 320 }} notMerge />
      )}
    </Card>
  );

  return (
    <div>
      <Card
        title={
          <Space>
            <a onClick={() => navigate('/b/customer')}>← 返回列表</a>
            <span>客户 {detail.id}</span>
            <Tag color="blue">{detail.deviceSn}</Tag>
          </Space>
        }
        extra={
          <Space>
            <Permission code="customer:transfer">
              <Button onClick={() => setTransferOpen(true)}>转移</Button>
            </Permission>
          </Space>
        }
      >
        <Tabs
          items={[
            {
              key: 'overview',
              label: '概览',
              children: (
                <Descriptions column={2} bordered size="small">
                  <Descriptions.Item label="用户 ID">{detail.id}</Descriptions.Item>
                  <Descriptions.Item label="设备 SN">{detail.deviceSn}</Descriptions.Item>
                  <Descriptions.Item label="手机号">
                    <SensitiveValue
                      value={detail.phoneMasked}
                      unmasked={unmasked}
                      countdown={unmasked ? countdown : undefined}
                      onUnmask={() => setUnmaskOpen(true)}
                    />
                  </Descriptions.Item>
                  <Descriptions.Item label="性别 / 年龄">
                    {detail.gender === 'female' ? '女' : detail.gender === 'male' ? '男' : '-'} /{' '}
                    {detail.age ?? '-'}
                  </Descriptions.Item>
                  <Descriptions.Item label="归属子账号">
                    {detail.ownerSubaccountName}
                  </Descriptions.Item>
                  <Descriptions.Item label="标签">
                    {detail.tags.map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </Descriptions.Item>
                  <Descriptions.Item label="备注" span={2}>
                    {detail.note || '(空)'}
                  </Descriptions.Item>
                </Descriptions>
              ),
            },
            { key: 'data', label: '健康数据', children: dataTabContent },
            {
              key: 'report',
              label: '报告',
              children: (
                <Table<ReportSummary>
                  rowKey="id"
                  dataSource={reports?.list ?? []}
                  pagination={false}
                  columns={[
                    { title: '日期', dataIndex: 'date' },
                    { title: '标题', dataIndex: 'title' },
                    { title: '算法版本', dataIndex: 'algoVersion' },
                    {
                      title: '状态',
                      dataIndex: 'status',
                      render: (s) => <Tag color="green">{s}</Tag>,
                    },
                    {
                      title: '操作',
                      render: (_, r) => (
                        <Button type="link" onClick={() => navigate(`/b/report/${r.id}`)}>
                          查看
                        </Button>
                      ),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      </Card>

      <Modal
        title="显示完整手机号 — 需二次授权"
        open={unmaskOpen}
        onCancel={() => setUnmaskOpen(false)}
        footer={null}
      >
        <Alert
          type="warning"
          showIcon
          message="此操作将记录到审计日志,含 traceId 与理由"
          style={{ marginBottom: 16 }}
        />
        <Form layout="vertical" onFinish={(v) => unmaskMutation.mutate(v)}>
          <Form.Item label="当前账号密码" name="password" rules={[{ required: true }]}>
            <Input.Password placeholder="demo 任意密码通过" />
          </Form.Item>
          <Form.Item
            label="理由(≤200 字)"
            name="reason"
            rules={[{ required: true, max: 200 }]}
          >
            <Input.TextArea rows={3} placeholder="客户主动来电咨询,需回拨确认设备绑定" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={unmaskMutation.isPending}>
            确认显示明文(60s 后自动恢复)
          </Button>
        </Form>
      </Modal>

      <Modal title="转移客户" open={transferOpen} onCancel={() => setTransferOpen(false)} footer={null}>
        <Form layout="vertical" onFinish={(v) => transferMutation.mutate(v)}>
          <Form.Item label="目标子账号" name="toUserId" rules={[{ required: true }]}>
            <Select
              placeholder="选择本机构启用账号"
              options={(subs?.list ?? [])
                .filter((s) => s.status === 'active' && s.id !== detail.ownerSubaccountId)
                .map((s) => ({ label: s.name, value: s.id }))}
            />
          </Form.Item>
          <Form.Item label="转移理由" name="reason" rules={[{ required: true, max: 200 }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={transferMutation.isPending}>
            二次确认转移
          </Button>
        </Form>
      </Modal>

      <Modal
        title="异步导出"
        open={exportOpen}
        onCancel={() => setExportOpen(false)}
        onOk={() => exportMutation.mutate()}
        confirmLoading={exportMutation.isPending}
      >
        <p>
          将导出该客户近 60 天全部 5 个指标的原始数据 + 报告。任务完成后将通过站内信通知,
          下载链接 7 天内有效。
        </p>
      </Modal>
    </div>
  );
}
