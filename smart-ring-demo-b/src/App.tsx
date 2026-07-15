// 应用根 — 路由 + Provider
import { useEffect } from 'react';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthGuard } from '@/routes/guards';
import { ProLayoutShell } from '@/layouts/ProLayoutShell';
import { DemoControls } from '@/components/DemoControls';
import { useAuthStore } from '@/stores/authStore';
import LoginPage from '@/pages/auth/login';
import InviteAcceptPage from '@/pages/auth/invite-accept';
import WorkbenchPage from '@/pages/workbench';
import SubaccountListPage from '@/pages/subaccount/list';
import DeviceListPage from '@/pages/device/list';
import CustomerListPage from '@/pages/customer/list';
import CustomerDetailPage from '@/pages/customer/detail';
import ReportDetailPage from '@/pages/report/detail';
import AuditPage from '@/pages/audit/search';
import TaskCenterPage from '@/pages/task/center';
import NoticeInboxPage from '@/pages/notice/inbox';
import MePage from '@/pages/account/me';
import OrgSettingsPage from '@/pages/org/settings';

const qc = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false, staleTime: 10_000 },
  },
});

function Bootstrap({ children }: { children: React.ReactNode }) {
  const loadMe = useAuthStore((s) => s.loadMe);
  useEffect(() => {
    if (localStorage.getItem('demo_access_token')) {
      loadMe();
    } else {
      useAuthStore.setState({ initialized: true });
    }
  }, [loadMe]);
  return <>{children}</>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <QueryClientProvider client={qc}>
        <BrowserRouter>
          <Bootstrap>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Navigate to="/b/workbench" replace />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/invite" element={<InviteAcceptPage />} />
              <Route
                path="/b/*"
                element={
                  <AuthGuard>
                    <ProLayoutShell>
                      <Routes>
                        <Route path="workbench" element={<WorkbenchPage />} />
                        <Route path="subaccount" element={<SubaccountListPage />} />
                        <Route path="device" element={<DeviceListPage />} />
                        <Route path="customer" element={<CustomerListPage />} />
                        <Route path="customer/:id" element={<CustomerDetailPage />} />
                        <Route path="report/:id" element={<ReportDetailPage />} />
                        <Route path="audit" element={<AuditPage />} />
                        <Route path="task" element={<TaskCenterPage />} />
                        <Route path="notice" element={<NoticeInboxPage />} />
                        <Route path="me" element={<MePage />} />
                        <Route path="org" element={<OrgSettingsPage />} />
                        <Route path="*" element={<Navigate to="/b/workbench" replace />} />
                      </Routes>
                    </ProLayoutShell>
                  </AuthGuard>
                }
              />
            </Routes>
            <DemoControls />
          </Bootstrap>
        </BrowserRouter>
      </QueryClientProvider>
    </ConfigProvider>
  );
}
