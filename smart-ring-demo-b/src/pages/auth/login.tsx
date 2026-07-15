// 登录页
import { Alert, Button, Card, Form, Input, message } from 'antd';
import { LockOutlined, SafetyOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useDemoStore } from '@/stores/demoStore';
import { authService } from '@/services/auth/authService';
import { ApiError } from '@/services/http/types';
import { BlankLayout } from '@/layouts/BlankLayout';

export default function LoginPage() {
  const navigate = useNavigate();
  const auth = useAuthStore();
  const demo = useDemoStore();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (values: { username: string; password: string; totp?: string }) => {
    setLoading(true);
    try {
      const r = await authService.login(values);
      auth.login(r.accessToken, r.user);
      message.success('登录成功');
      navigate('/b/workbench');
    } catch (e) {
      if (e instanceof ApiError) {
        message.error(e.message);
      } else {
        message.error('登录失败');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <BlankLayout>
      <Card style={{ width: 420 }} title="智戒健康 · 机构管理平台" extra="Demo">
        <Alert
          type="info"
          showIcon
          message="演示模式 — 任意账号/密码均可登录"
          description={
            demo.mfaEnabled
              ? 'MFA 已开启,TOTP 固定为 123456'
              : '当前角色见右下角悬浮工具'
          }
          style={{ marginBottom: 16 }}
        />
        <Form layout="vertical" onFinish={onSubmit} initialValues={{ username: 'alice@demo.com', password: 'demo' }}>
          <Form.Item label="邮箱 / 手机号" name="username" rules={[{ required: true }]}>
            <Input prefix={<UserOutlined />} placeholder="alice@demo.com" />
          </Form.Item>
          <Form.Item label="密码" name="password" rules={[{ required: true }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="任意密码" />
          </Form.Item>
          {demo.mfaEnabled && (
            <Form.Item label="TOTP 验证码(123456)" name="totp" rules={[{ required: true }]}>
              <Input prefix={<SafetyOutlined />} maxLength={6} placeholder="123456" />
            </Form.Item>
          )}
          <Button type="primary" htmlType="submit" block loading={loading}>
            登录
          </Button>
          <div style={{ marginTop: 12, textAlign: 'center', fontSize: 12, color: '#8c8c8c' }}>
            <a onClick={() => message.info('demo 模式请联系超管')}>忘记密码</a>
            <span style={{ margin: '0 8px' }}>·</span>
            <a onClick={() => navigate('/invite?token=demo-invite-token-001')}>查看邀请页</a>
          </div>
        </Form>
      </Card>
    </BlankLayout>
  );
}
