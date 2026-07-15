// 邀请接受页
import { Alert, Button, Card, Checkbox, Form, Input, Result, Spin, message } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BlankLayout } from '@/layouts/BlankLayout';
import { authService } from '@/services/auth/authService';
import { ApiError } from '@/services/http/types';
import type { InviteInfo } from '@/services/types';
import { useAuthStore } from '@/stores/authStore';

export default function InviteAcceptPage() {
  const [sp] = useSearchParams();
  const token = sp.get('token') ?? '';
  const [info, setInfo] = useState<InviteInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  const auth = useAuthStore();

  useEffect(() => {
    authService
      .getInvite(token)
      .then((r) => setInfo(r))
      .catch((e) => setError(e instanceof ApiError ? e.message : '加载失败'))
      .finally(() => setLoading(false));
  }, [token]);

  const onSubmit = async (values: { name: string; phone: string; password: string }) => {
    try {
      const u = await authService.acceptInvite({ token, ...values });
      auth.login('demo_access_token', u);
      setDone(true);
      setTimeout(() => navigate('/b/workbench'), 1500);
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : '提交失败');
    }
  };

  if (loading) {
    return (
      <BlankLayout>
        <Card style={{ width: 480 }}>
          <Spin tip="正在校验邀请链接..." />
        </Card>
      </BlankLayout>
    );
  }

  if (error) {
    return (
      <BlankLayout>
        <Card style={{ width: 480 }}>
          <Result status="error" title="邀请失效" subTitle={error} />
        </Card>
      </BlankLayout>
    );
  }

  if (done) {
    return (
      <BlankLayout>
        <Card style={{ width: 480 }}>
          <Result status="success" title="注册成功" subTitle="即将跳转工作台..." />
        </Card>
      </BlankLayout>
    );
  }

  return (
    <BlankLayout>
      <Card style={{ width: 480 }} title="接受邀请">
        <Alert
          type="info"
          showIcon
          message={`您被「${info?.orgName}」邀请加入`}
          description={`邀请人:${info?.inviterName} · 角色:${
            info?.role === 'admin' ? '管理员' : info?.role === 'viewer' ? '查询员' : '超管'
          }`}
          style={{ marginBottom: 16 }}
        />
        <Form layout="vertical" onFinish={onSubmit}>
          <Form.Item label="姓名" name="name" rules={[{ required: true }]}>
            <Input placeholder="王小明" />
          </Form.Item>
          <Form.Item label="手机号" name="phone" rules={[{ required: true }]}>
            <Input placeholder="13800001234" />
          </Form.Item>
          <Form.Item
            label="密码"
            name="password"
            rules={[{ required: true, min: 8, message: '至少 8 位' }]}
          >
            <Input.Password placeholder="8~32 位,含大小写+数字+特殊字符" />
          </Form.Item>
          <Form.Item
            name="agree"
            valuePropName="checked"
            rules={[
              {
                validator: (_, v) =>
                  v ? Promise.resolve() : Promise.reject(new Error('请勾选协议')),
              },
            ]}
          >
            <Checkbox>我已阅读并同意《服务协议》和《数据处理协议》</Checkbox>
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            完成注册
          </Button>
        </Form>
      </Card>
    </BlankLayout>
  );
}
