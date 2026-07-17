// 工作台看板 —— 3 卡片 + 用户概览(两图) + 用户健康概览(两图) + 健康预警明细
import { Button, Card, Col, Row, Spin, Statistic, Table, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import ReactECharts from 'echarts-for-react';
import { useNavigate } from 'react-router-dom';
import { dashboardService } from '@/services/misc/miscService';
import { fmtDateTime } from '@/utils/date';
import type { HealthAlertItem } from '@/services/types';

// 健康度分布配色:健康 / 改善提示 / 健康告警
const HEALTH_COLORS = ['#52c41a', '#faad14', '#f5222d'];

export default function WorkbenchPage() {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.get(),
  });

  if (isLoading || !data) return <Spin tip="加载工作台..." />;

  // 用户总量趋势(累计)
  const totalOption = {
    tooltip: { trigger: 'axis' as const },
    xAxis: { type: 'category' as const, data: data.totalUsers7d.map((d) => d.date.slice(5)) },
    yAxis: { type: 'value' as const, scale: true },
    grid: { left: 44, right: 16, top: 20, bottom: 30 },
    series: [
      {
        name: '用户总量',
        type: 'line' as const,
        smooth: true,
        data: data.totalUsers7d.map((d) => d.count),
        areaStyle: { opacity: 0.2 },
        lineStyle: { color: '#1677ff' },
        itemStyle: { color: '#1677ff' },
      },
    ],
  };

  // 每日激活用户量趋势(柱状)
  const activatedOption = {
    tooltip: { trigger: 'axis' as const },
    xAxis: { type: 'category' as const, data: data.activated7d.map((d) => d.date.slice(5)) },
    yAxis: { type: 'value' as const },
    grid: { left: 40, right: 16, top: 20, bottom: 30 },
    series: [
      {
        name: '当日激活',
        type: 'bar' as const,
        data: data.activated7d.map((d) => d.count),
        itemStyle: { color: '#13c2c2', borderRadius: [4, 4, 0, 0] },
        barWidth: '50%',
      },
    ],
  };

  // 用户健康度分布(饼图)
  const healthDistOption = {
    tooltip: { trigger: 'item' as const, formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0 },
    series: [
      {
        name: '健康度分布',
        type: 'pie' as const,
        radius: ['45%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        label: { formatter: '{b}\n{d}%' },
        data: data.healthDistribution.map((it, i) => ({
          ...it,
          itemStyle: { color: HEALTH_COLORS[i % HEALTH_COLORS.length] },
        })),
      },
    ],
  };

  // 用户健康问题汇总(横向条形图,便于长标签)
  const issuesSorted = [...data.healthIssues].sort((a, b) => a.value - b.value);
  const issuesOption = {
    tooltip: { trigger: 'axis' as const, axisPointer: { type: 'shadow' as const } },
    grid: { left: 88, right: 24, top: 10, bottom: 24 },
    xAxis: { type: 'value' as const },
    yAxis: { type: 'category' as const, data: issuesSorted.map((it) => it.name) },
    series: [
      {
        name: '人数',
        type: 'bar' as const,
        data: issuesSorted.map((it) => it.value),
        itemStyle: { color: '#722ed1', borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: 'right' as const },
        barWidth: '55%',
      },
    ],
  };

  return (
    <div>
      <Row gutter={[16, 16]}>
        {/* 顶部 3 张统计卡 */}
        <Col span={8}>
          <Card>
            <Statistic title="激活设备数" value={data.activeDeviceCount} suffix="台" />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="活跃用户(7d)" value={data.activeUsers7d} suffix="人" />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="健康预警"
              value={data.warningCount}
              suffix="人"
              valueStyle={{ color: data.warningCount > 0 ? '#cf1322' : undefined }}
            />
          </Card>
        </Col>

        {/* 用户概览 */}
        <Col span={24}>
          <Card title="用户概览" bodyStyle={{ paddingTop: 8 }}>
            <Row gutter={16}>
              <Col span={12}>
                <div style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 4 }}>
                  用户总量 · 近 7 日
                </div>
                <ReactECharts option={totalOption} style={{ height: 240 }} />
              </Col>
              <Col span={12}>
                <div style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 4 }}>
                  激活用户量 · 近 7 日
                </div>
                <ReactECharts option={activatedOption} style={{ height: 240 }} />
              </Col>
            </Row>
          </Card>
        </Col>

        {/* 用户健康概览 */}
        <Col span={24}>
          <Card title="用户健康概览" bodyStyle={{ paddingTop: 8 }}>
            <Row gutter={16}>
              <Col span={10}>
                <div style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 4 }}>
                  用户健康度分布
                </div>
                <ReactECharts option={healthDistOption} style={{ height: 280 }} />
              </Col>
              <Col span={14}>
                <div style={{ fontSize: 13, color: '#8c8c8c', marginBottom: 4 }}>
                  用户健康问题汇总
                </div>
                <ReactECharts option={issuesOption} style={{ height: 280 }} />
              </Col>
            </Row>
          </Card>
        </Col>

        {/* 健康预警明细 */}
        <Col span={24}>
          <Card title="健康预警明细">
            <Table<HealthAlertItem>
              rowKey="customerId"
              dataSource={data.warnings}
              pagination={{ pageSize: 10 }}
              locale={{ emptyText: '暂无预警' }}
              columns={[
                {
                  title: '用户 ID',
                  dataIndex: 'customerId',
                  render: (v: string) => (
                    <a onClick={() => navigate(`/b/customer/${v}`)}>{v}</a>
                  ),
                },
                {
                  title: '最近上报',
                  dataIndex: 'lastReportAt',
                  render: (v: string | null) =>
                    v ? fmtDateTime(v) : <Tag color="red">无数据</Tag>,
                },
                {
                  title: '健康报告',
                  dataIndex: 'reportId',
                  render: (rid: string | null) =>
                    rid ? (
                      <Button size="small" type="link" onClick={() => navigate(`/b/report/${rid}`)}>
                        查看
                      </Button>
                    ) : (
                      <span style={{ color: '#bfbfbf' }}>暂无</span>
                    ),
                },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
