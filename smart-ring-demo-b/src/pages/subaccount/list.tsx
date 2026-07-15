// 子账号管理列表
import { Button, Form, Input, Modal, Select, Space, Table, Tag, message } from 'antd';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { subaccountService } from '@/services/subaccount/subaccountService';
import { Permission } from '@/components/Permission';
import type { Role, Subaccount } from '@/services/types';
import { ApiError } from '@/services/http/types';

const ROLE_LABEL: Record<Role, string> = {
  superadmin: '超管',
  admin: '管理员',
  viewer: '查询员',
};

const STATUS_TAG: Record<string, { color: string; text: string }> = {
  active: { color: 'green', text: '启用' },
  disabled: { color: 'default', text: '已停用' },
  invited: { color: 'orange', text: '邀请中' },
};

export default function SubaccountListPage() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ['subaccount', 'list'],
    queryFn: () => subaccountService.list({ page: 1, pageSize: 50 }),
  });
  const [inviteOpen, setInviteOpen] = useState(false);
  const [disableTarget, setDisableTarget] = useState<Subaccount | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);

  const invite = useMutation({
    mutationFn: subaccountService.invite,
    onSuccess: (r) => {
      setInviteUrl(r.inviteUrl);
      qc.invalidateQueries({ queryKey: ['subaccount', 'list'] });
    },
    onError: (e) => message.error(e instanceof ApiError ? e.message : '邀请失败'),
  });

  const disable = useMutation({
    mutationFn: subaccountService.disable,
    onSuccess: () => {
      message.success('停用成功,客户已转移');
      setDisableTarget(null);
      qc.invalidateQueries({ queryKey: ['subaccount', 'list'] });
    },
    onError: (e) => message.error(e instanceof ApiError ? e.message : '停用失败'),
  });

  const handoverOptions = (data?.list ?? [])
    .filter((s) => s.status === 'active' && s.id !== disableTarget?.id)
    .map((s) => ({ label: `${s.name}(${ROLE_LABEL[s.role]})`, value: s.id }));

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0 }}>子账号管理</h2>
        <Permission code="subaccount:write">
          <Button type="primary" onClick={() => setInviteOpen(true)}>
            邀请子账号
          </Button>
        </Permission>
      </div>

      <Table<Subaccount>
        rowKey="id"
        dataSource={data?.list ?? []}
        pagination={false}
        columns={[
          { title: '姓名', dataIndex: 'name' },
          { title: '邮箱', dataIndex: 'email' },
          { title: '手机', dataIndex: 'phoneMasked' },
          { title: '角色', dataIndex: 'role', render: (r: Role) => ROLE_LABEL[r] },
          {
            title: '状态',
            dataIndex: 'status',
            render: (s: string) => {
              const t = STATUS_TAG[s];
              return t ? <Tag color={t.color}>{t.text}</Tag> : s;
            },
          },
          { title: '名下客户数', dataIndex: 'customerCount' },
          { title: '最近登录', dataIndex: 'lastLoginAt' },
          {
            title: '操作',
            render: (_, r) => (
              <Permission code="subaccount:write">
                <Space>
                  <Button size="small" disabled={r.role === 'superadmin'}>
                    改角色
                  </Button>
                  <Button
                    size="small"
                    danger
                    disabled={r.role === 'superadmin' || r.status === 'disabled'}
                    onClick={() => setDisableTarget(r)}
                  >
                    停用
                  </Button>
                </Space>
              </Permission>
            ),
          },
        ]}
      />

      <Modal
        title="邀请子账号"
        open={inviteOpen}
        onCancel={() => {
          setInviteOpen(false);
          setInviteUrl(null);
        }}
        footer={null}
      >
        {!inviteUrl ? (
          <Form
            layout="vertical"
            onFinish={(v: { name: string; email: string; phone: string; role: Role }) =>
              invite.mutate(v)
            }
          >
            <Form.Item label="姓名" name="name" rules={[{ required: true }]}>
              <Input placeholder="王小明" />
            </Form.Item>
            <Form.Item label="邮箱" name="email" rules={[{ required: true, type: 'email' }]}>
              <Input placeholder="wang@demo.com" />
            </Form.Item>
            <Form.Item label="手机号" name="phone" rules={[{ required: true }]}>
              <Input placeholder="13800001234" />
            </Form.Item>
            <Form.Item label="角色" name="role" initialValue="admin" rules={[{ required: true }]}>
              <Select
                options={[
                  { label: '管理员', value: 'admin' },
                  { label: '查询员', value: 'viewer' },
                ]}
              />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={invite.isPending}>
              生成邀请链接
            </Button>
          </Form>
        ) : (
          <div>
            <p>邀请链接已生成(24h 有效):</p>
            <Input.TextArea value={inviteUrl} readOnly rows={2} />
            <Space style={{ marginTop: 12 }}>
              <Button
                type="primary"
                onClick={() => {
                  navigator.clipboard.writeText(inviteUrl);
                  message.success('已复制');
                }}
              >
                复制链接
              </Button>
              <Button onClick={() => window.open(inviteUrl, '_blank')}>
                新窗口模拟接受
              </Button>
            </Space>
          </div>
        )}
      </Modal>

      <Modal
        title="停用子账号"
        open={!!disableTarget}
        onCancel={() => setDisableTarget(null)}
        footer={null}
      >
        <p>
          停用 <b>{disableTarget?.name}</b> 后,其名下 <b>{disableTarget?.customerCount}</b> 个客户
          必须转移到本机构其它启用账号。
        </p>
        <Form
          layout="vertical"
          onFinish={(v: { handoverToUserId: string }) =>
            disable.mutate({ userId: disableTarget!.id, handoverToUserId: v.handoverToUserId })
          }
        >
          <Form.Item
            label="客户去向(必选)"
            name="handoverToUserId"
            rules={[{ required: true, message: '请选择客户去向' }]}
          >
            <Select options={handoverOptions} placeholder="选择接收账号" />
          </Form.Item>
          <Space>
            <Button onClick={() => setDisableTarget(null)}>取消</Button>
            <Button danger type="primary" htmlType="submit" loading={disable.isPending}>
              确认停用
            </Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
