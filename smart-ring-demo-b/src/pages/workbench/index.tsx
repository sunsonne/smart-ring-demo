// 工作台看板 — 6 卡片
import { Card, Col, List, Row, Spin, Statistic, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import ReactECharts from 'echarts-for-react';
import { dashboardService } from '@/services/misc/miscService';
import dayjs from 'dayjs';

export default function WorkbenchPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.get(),
  });

  if (isLoading || !data) return <Spin tip="加载工作台..." />;

  const trendOption = {
    tooltip: { trigger: 'axis' as const },
    xAxis: { type: 'category' as const, data: data.trend7d.map((d) => d.date.slice(5)) },
    yAxis: { type: 'value' as const },
    grid: { left: 40, right: 20, top: 20, bottom: 30 },
    series: [
      {
        type: 'line' as const,
        smooth: true,
        data: data.trend7d.map((d) => d.count),
        areaStyle: {},
        lineStyle: { color: '#1677ff' },
        itemStyle: { color: '#1677ff' },
      },
    ],
  };

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card>
            <Statistic title="在售设备数" value={data.deviceOnSale} suffix="台" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="激活率"
              value={Math.round(data.activationRate * 100)}
              suffix="%"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="活跃用户(7d)" value={data.activeUsers7d} suffix="人" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="待办任务" value={data.todoCount} suffix="项" />
          </Card>
        </Col>
        <Col span={16}>
          <Card title="近 7 日数据上报趋势">
            <ReactECharts option={trendOption} style={{ height: 280 }} />
          </Card>
        </Col>
        <Col span={8}>
          <Card title="最近站内信" extra={<a href="/b/notice">查看全部</a>}>
            <List
              size="small"
              dataSource={data.notices}
              renderItem={(n) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <span>
                        {n.title}
                        {!n.read && (
                          <Tag color="red" style={{ marginLeft: 8 }}>
                            未读
                          </Tag>
                        )}
                      </span>
                    }
                    description={dayjs(n.createdAt).format('MM-DD HH:mm')}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
