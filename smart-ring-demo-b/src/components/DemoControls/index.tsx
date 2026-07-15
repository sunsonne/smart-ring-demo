// 演示工具悬浮面板 — URL ?demo=true 或 VITE_DEMO_MODE=true 时显示
import { useState } from 'react';
import { Button, Card, Drawer, Radio, Space, Switch, Tag, message } from 'antd';
import { ExperimentOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useDemoStore } from '@/stores/demoStore';
import { useAuthStore } from '@/stores/authStore';
import type { Role } from '@/services/types';
import { customerService } from '@/services/customer/customerService';

export function DemoControls() {
  const demo = useDemoStore();
  const auth = useAuthStore();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  if (!demo.enabled) return null;

  const onRoleChange = async (r: Role) => {
    demo.setRole(r);
    await auth.loadMe();
    message.success(`已切换角色:${r === 'superadmin' ? '超管' : r === 'admin' ? '管理员' : '查询员'}`);
  };

  const injectCrossOrg = async () => {
    try {
      await customerService.crossOrgProbe('cust_OUTSIDE_001');
      message.error('越权未拦截 — Demo Bug');
    } catch {
      message.warning('行级隔离已生效,403 已记录到审计');
      navigate('/b/audit?action=cross_org');
    }
  };

  return (
    <>
      <Button
        type="primary"
        shape="circle"
        size="large"
        icon={<ExperimentOutlined />}
        style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 1000 }}
        onClick={() => setOpen(true)}
        title="演示工具"
      />
      <Drawer
        title={<span>演示工具 <Tag color="orange">demo only</Tag></span>}
        open={open}
        onClose={() => setOpen(false)}
        width={360}
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Card size="small" title="角色切换(演示权限差异)">
            <Radio.Group value={demo.role} onChange={(e) => onRoleChange(e.target.value)}>
              <Radio.Button value="superadmin">超管</Radio.Button>
              <Radio.Button value="admin">管理员</Radio.Button>
              <Radio.Button value="viewer">查询员</Radio.Button>
            </Radio.Group>
          </Card>
          <Card size="small" title="MFA 开关(演示 TOTP 登录)">
            <Switch
              checked={demo.mfaEnabled}
              onChange={(v) => {
                demo.setMfa(v);
                message.info(v ? '已开启 MFA,登录需要 TOTP=123456' : '已关闭 MFA');
              }}
            />
            <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 8 }}>
              开启后登录页出现 TOTP 输入框,固定 123456 通过。
            </div>
          </Card>
          <Card size="small" title="网络延迟模式">
            <Radio.Group value={demo.netMode} onChange={(e) => demo.setNetMode(e.target.value)}>
              <Radio.Button value="fast">快(50ms)</Radio.Button>
              <Radio.Button value="real">真实(200-1500ms)</Radio.Button>
              <Radio.Button value="slow">慢(1.5-4s)</Radio.Button>
              <Radio.Button value="unstable">不稳定(5%失败)</Radio.Button>
            </Radio.Group>
          </Card>
          <Card size="small" title="加速时间(任务 10s/30s → 1s/3s)">
            <Switch checked={demo.fastTask} onChange={demo.setFastTask} />
          </Card>
          <Card size="small" title="注入跨机构访问(演示行级隔离)">
            <Button danger onClick={injectCrossOrg}>
              注入越权请求
            </Button>
            <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 8 }}>
              将向 cust_OUTSIDE_001 发请求,后端返 403,自动跳审计页。
            </div>
          </Card>
          <Card size="small" title="重置 demo 状态">
            <Button danger onClick={demo.reset}>
              清空 localStorage + 刷新
            </Button>
          </Card>
        </Space>
      </Drawer>
    </>
  );
}
