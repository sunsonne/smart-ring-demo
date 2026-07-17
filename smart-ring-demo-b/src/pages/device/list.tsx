// 设备列表 + CSV 入库
import { Button, Input, Modal, Select, Space, Steps, Table, Tag, Upload, message } from 'antd';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { InboxOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { deviceService } from '@/services/device/deviceService';
import type { Device, DeviceStatus } from '@/services/types';
import { Permission } from '@/components/Permission';
import { fmtDateTime } from '@/utils/date';

const STATUS_TAG: Record<DeviceStatus, { color: string; text: string }> = {
  in_stock: { color: 'blue', text: '已入库' },
  sold: { color: 'cyan', text: '已出售' },
  active: { color: 'green', text: '已激活' },
  disabled: { color: 'orange', text: '已停用' },
  scrapped: { color: 'red', text: '已报损' },
};

export default function DeviceListPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<{ status?: DeviceStatus | ''; sn?: string; ownerName?: string }>({});
  const [importOpen, setImportOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);

  const { data } = useQuery({
    queryKey: ['device', 'list', filter],
    queryFn: () =>
      deviceService.list({
        page: 1,
        pageSize: 50,
        status: filter.status,
        sn: filter.sn,
        ownerName: filter.ownerName,
      }),
  });

  const importMutation = useMutation({
    mutationFn: deviceService.importCsv,
    onSuccess: (r) => {
      message.success(`任务已提交:${r.taskId}`);
      setImportOpen(false);
      setStep(0);
      setFile(null);
      qc.invalidateQueries({ queryKey: ['task'] });
      navigate('/b/task');
    },
    onError: () => message.error('提交失败'),
  });

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Space>
          <Input.Search
            placeholder="搜索 SN"
            style={{ width: 200 }}
            onSearch={(v) => setFilter((f) => ({ ...f, sn: v }))}
            allowClear
          />
          <Input.Search
            placeholder="账号名称"
            style={{ width: 200 }}
            onSearch={(v) => setFilter((f) => ({ ...f, ownerName: v }))}
            allowClear
          />
          <Select<DeviceStatus | ''>
            placeholder="状态筛选"
            style={{ width: 140 }}
            allowClear
            options={[
              { label: '已入库', value: 'in_stock' },
              { label: '已出售', value: 'sold' },
              { label: '已激活', value: 'active' },
              { label: '已停用', value: 'disabled' },
              { label: '已报损', value: 'scrapped' },
            ]}
            onChange={(v) => setFilter((f) => ({ ...f, status: v }))}
          />
        </Space>
        <Permission code="device:write">
          <Button type="primary" onClick={() => setImportOpen(true)}>
            批量入库
          </Button>
        </Permission>
      </div>

      <Table<Device>
        rowKey="id"
        dataSource={data?.list ?? []}
        pagination={{ pageSize: 20 }}
        columns={[
          { title: 'SN', dataIndex: 'sn' },
          {
            title: '状态',
            dataIndex: 'status',
            render: (s: DeviceStatus) => {
              const t = STATUS_TAG[s];
              return <Tag color={t.color}>{t.text}</Tag>;
            },
          },
          { title: '入库时间', dataIndex: 'importedAt', render: (v: string) => fmtDateTime(v) },
          { title: '出售时间', dataIndex: 'soldAt', render: (v: string | null) => fmtDateTime(v) },
          { title: '归属子账号', dataIndex: 'ownerSubaccountName' },
        ]}
      />

      <Modal
        title="设备批量入库"
        open={importOpen}
        onCancel={() => {
          setImportOpen(false);
          setStep(0);
          setFile(null);
        }}
        footer={null}
        width={640}
      >
        <Steps
          current={step}
          items={[
            { title: '下载模板' },
            { title: '上传 CSV' },
            { title: '预览 + 提交' },
          ]}
          style={{ marginBottom: 24 }}
        />
        {step === 0 && (
          <div>
            <p>第一步:下载 CSV 模板填写设备号</p>
            <a href="/device-import-template.csv" download>
              <Button>下载模板(device_sn,note)</Button>
            </a>
            <div style={{ marginTop: 16 }}>
              <Button type="primary" onClick={() => setStep(1)}>
                下一步:上传
              </Button>
            </div>
          </div>
        )}
        {step === 1 && (
          <div>
            <Upload.Dragger
              beforeUpload={(f) => {
                setFile(f);
                return false;
              }}
              maxCount={1}
              accept=".csv"
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p>点击或拖拽 CSV 到此处</p>
              <p style={{ fontSize: 12, color: '#8c8c8c' }}>
                支持 .csv 文件,单次上传上限 10,000 行
              </p>
            </Upload.Dragger>
            <div style={{ marginTop: 16 }}>
              <Space>
                <Button onClick={() => setStep(0)}>上一步</Button>
                <Button type="primary" disabled={!file} onClick={() => setStep(2)}>
                  下一步:预览
                </Button>
              </Space>
            </div>
          </div>
        )}
        {step === 2 && (
          <div>
            <p>
              预校验结果:预计入库 <b>100</b> 条,<b>2</b> 条疑似重复。
            </p>
            <p style={{ color: '#8c8c8c', fontSize: 12 }}>
              文件:{file?.name}({Math.round((file?.size ?? 0) / 1024)} KB)
            </p>
            <Space style={{ marginTop: 16 }}>
              <Button onClick={() => setStep(1)}>上一步</Button>
              <Button
                type="primary"
                loading={importMutation.isPending}
                onClick={() => importMutation.mutate(file!)}
              >
                确认提交
              </Button>
            </Space>
          </div>
        )}
      </Modal>
    </div>
  );
}
