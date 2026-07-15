// 报告详情
import { Button, Card, Col, Descriptions, Row, Spin, Statistic, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { reportService } from '@/services/data/dataService';
import { HealthDisclaimer } from '@/components/HealthDisclaimer';

export default function ReportDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ['report', id],
    queryFn: () => reportService.detail(id),
    enabled: !!id,
  });

  if (!data) return <Spin tip="加载中..." />;

  return (
    <Card
      title={
        <span>
          <a onClick={() => navigate(-1)}>← 返回</a>
          <span style={{ marginLeft: 12 }}>{data.title}</span>
          <Tag color="blue" style={{ marginLeft: 12 }}>
            本机构售出戒指 SN:{data.deviceSn}
          </Tag>
        </span>
      }
      extra={
        <Button
          type="primary"
          href={data.pdfUrl}
          target="_blank"
          download={`${data.title}.pdf`}
        >
          下载 PDF
        </Button>
      }
    >
      <Descriptions size="small" column={3}>
        <Descriptions.Item label="客户 ID">{data.customerId}</Descriptions.Item>
        <Descriptions.Item label="算法版本">{data.algoVersion}</Descriptions.Item>
        <Descriptions.Item label="数据完整度">
          {data.dataCompleteness.actual}/{data.dataCompleteness.expected} (
          {Math.round((data.dataCompleteness.actual / data.dataCompleteness.expected) * 1000) /
            10}
          %)
        </Descriptions.Item>
      </Descriptions>
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="静息心率"
              value={data.metrics.restingHeartRate}
              suffix="bpm"
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="血氧最低值" value={data.metrics.spo2Min} suffix="%" />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="深度睡眠占比"
              value={Math.round(data.metrics.deepSleepRatio * 100)}
              suffix="%"
            />
          </Card>
        </Col>
        <Col span={8} style={{ marginTop: 16 }}>
          <Card>
            <Statistic
              title="平均体温"
              value={data.metrics.avgTemperature}
              precision={1}
              suffix="℃"
            />
          </Card>
        </Col>
        <Col span={8} style={{ marginTop: 16 }}>
          <Card>
            <Statistic title="日步数" value={data.metrics.dailySteps} suffix="步" />
          </Card>
        </Col>
      </Row>
      <HealthDisclaimer />
    </Card>
  );
}
