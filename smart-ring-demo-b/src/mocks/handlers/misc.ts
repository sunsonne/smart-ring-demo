import { http } from 'msw';
import { applyDelay, ok, pageParams, paginate } from '../utils';
import { auditLogs } from '../data/auditLogs';
import { tasks } from '../data/tasks';
import { notices } from '../data/orgs';
import { devices } from '../data/devices';
import { customers } from '../data/customers';
import { reports } from '../data/reports';
import type { Dashboard } from '@/services/types';

export const auditHandlers = [
  http.post('/api/b/audit/search', async ({ request }) => {
    await applyDelay();
    const body = (await request.json()) as {
      page?: number;
      pageSize?: number;
      userName?: string;
      action?: string;
      startTime?: string;
      endTime?: string;
    };
    let list = [...auditLogs];
    if (body.userName) list = list.filter((l) => l.userName.includes(body.userName!));
    if (body.action) list = list.filter((l) => l.action === body.action);
    if (body.startTime) list = list.filter((l) => l.timestamp >= body.startTime!);
    if (body.endTime) list = list.filter((l) => l.timestamp <= body.endTime!);
    const page = body.page ?? 1;
    const pageSize = body.pageSize ?? 20;
    return ok(paginate(list, page, pageSize), '/api/b/audit/search');
  }),
];

export const taskHandlers = [
  http.get('/api/b/task/list', async ({ request }) => {
    await applyDelay();
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');
    let list = [...tasks];
    if (id) list = list.filter((t) => t.id === id);
    if (status) list = list.filter((t) => t.status === status);
    if (type) list = list.filter((t) => t.type === type);
    const { page, pageSize } = pageParams(url);
    return ok(paginate(list, page, pageSize), '/api/b/task/list');
  }),
];

export const noticeHandlers = [
  http.get('/api/b/notice/list', async ({ request }) => {
    await applyDelay();
    const url = new URL(request.url);
    const { page, pageSize } = pageParams(url);
    return ok(paginate([...notices], page, pageSize), '/api/b/notice/list');
  }),
];

export const dashboardHandlers = [
  http.get('/api/b/dashboard', async () => {
    await applyDelay();
    const activeDeviceCount = devices.filter((d) => d.status === 'active').length;
    // 近 7 天日期序列(锚点 2026-06-25,与 mock 数据整体时间一致)
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date('2026-06-25');
      d.setUTCDate(d.getUTCDate() - (6 - i));
      return d.toISOString().slice(0, 10);
    });
    // 用户总量:累计增长曲线(单调递增)
    const totalUsers7d = days.map((date, i) => ({
      date,
      count: 1200 + i * 60 + Math.floor(Math.sin(i * 0.9) * 30),
    }));
    // 激活用户量:每日新增激活(有波动)
    const activated7d = days.map((date, i) => ({
      date,
      count: 40 + Math.floor(Math.cos(i * 1.3) * 15) + (i % 2 === 0 ? 10 : 0),
    }));
    // 健康预警明细:所有 no_data_24h + consent_revoked 客户 —— 最近报告(若有)
    const warned = customers.filter(
      (c) => c.reportStatus === 'no_data_24h' || c.reportStatus === 'consent_revoked',
    );
    const warnings = warned.map((c) => {
      const rpt = reports.find((r) => r.customerId === c.id) ?? null;
      return {
        customerId: c.id,
        lastReportAt: c.lastReportAt,
        reportId: rpt?.id ?? null,
      };
    });
    // 健康度分布(基于 customers 的 reportStatus 粗略映射)
    const normal = customers.filter((c) => c.reportStatus === 'normal').length;
    const alertN = warned.length;
    const improve = Math.max(0, customers.length - normal - alertN);
    const healthDistribution = [
      { name: '健康', value: normal },
      { name: '改善提示', value: improve },
      { name: '健康告警', value: alertN },
    ];
    // 主要健康问题分类(mock 分布)
    const healthIssues = [
      { name: '睡眠不足', value: 32 },
      { name: '心率异常', value: 21 },
      { name: '血氧偏低', value: 14 },
      { name: '久坐少动', value: 18 },
      { name: '体温异常', value: 8 },
    ];
    const data: Dashboard = {
      activeDeviceCount,
      activeUsers7d: normal,
      warningCount: alertN,
      totalUsers7d,
      activated7d,
      healthDistribution,
      healthIssues,
      warnings,
    };
    return ok(data, '/api/b/dashboard');
  }),
];
