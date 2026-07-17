// 业务领域类型 — 与 PRD §6 + 段 3 §3.6 对齐
// 严禁复制到生产工程(生产工程应由 OpenAPI 生成)

export type Role = 'superadmin' | 'admin' | 'viewer';

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  orgId: string;
  orgName: string;
  mfaEnabled: boolean;
}

export interface LoginResp {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: CurrentUser;
}

export interface InviteInfo {
  email: string;
  role: Role;
  orgName: string;
  inviterName: string;
}

export interface Subaccount {
  id: string;
  name: string;
  email: string;
  phoneMasked: string;
  role: Role;
  status: 'active' | 'disabled' | 'invited';
  customerCount: number;
  createdAt: string;
  lastLoginAt: string | null;
}

export type DeviceStatus = 'in_stock' | 'sold' | 'active' | 'disabled' | 'scrapped';

export interface Device {
  id: string;
  sn: string;
  status: DeviceStatus;
  importedAt: string;
  soldAt: string | null;
  activatedAt: string | null;
  disabledAt: string | null;
  scrappedAt: string | null;
  scrapReason: string | null;
  ownerUserIdMasked: string | null;
  ownerSubaccountId: string | null;
  ownerSubaccountName: string | null;
  note: string | null;
}

export interface DeviceTimelineItem {
  status: DeviceStatus;
  at: string;
  operator: string | null;
  reason: string | null;
}

export interface DeviceDetail extends Device {
  timeline: DeviceTimelineItem[];
}

export type CustomerReportStatus = 'normal' | 'no_data_24h' | 'consent_revoked' | 'not_activated';

export interface Customer {
  id: string;
  phoneMasked: string;
  phoneTail4: string;
  gender: 'male' | 'female' | 'unknown';
  age: number | null;
  deviceSn: string;
  reportStatus: CustomerReportStatus;
  lastReportAt: string | null;
  ownerSubaccountId: string;
  ownerSubaccountName: string;
  tags: string[];
  note: string;
}

export interface CustomerDetail extends Customer {
  registeredAt: string;
  bindAt: string;
}

export interface UnmaskPhoneResp {
  phone: string;
  tempToken: string;
  expiresIn: number;
}

export type Metric = 'heart_rate' | 'spo2' | 'temperature' | 'steps' | 'sleep';

export interface DataPoint {
  ts: string;
  value: number;
}

export interface SleepStagePoint {
  ts: string;
  awake: number;
  light: number;
  deep: number;
  rem: number;
}

export interface ReportSummary {
  id: string;
  customerId: string;
  date: string;
  title: string;
  algoVersion: string;
  status: 'generated' | 'processing' | 'failed';
}

export interface ReportDetail extends ReportSummary {
  deviceSn: string;
  metrics: {
    restingHeartRate: number;
    spo2Min: number;
    deepSleepRatio: number;
    avgTemperature: number;
    dailySteps: number;
  };
  dataCompleteness: { actual: number; expected: number };
  pdfUrl: string;
}

export interface AuditLog {
  id: string;
  traceId: string;
  timestamp: string;
  userId: string;
  userName: string;
  orgId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  source: 'B 端' | 'C 端' | '后端服务';
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  ip: string;
  result: 'success' | 'failure';
  errorCode?: number;
  reason?: string;
}

export type TaskType = 'device_import' | 'data_export' | 'scrap_review';
export type TaskStatus = 'queued' | 'running' | 'success' | 'failed' | 'expired';

export interface Task {
  id: string;
  type: TaskType;
  status: TaskStatus;
  progress: number;
  summary: string;
  submittedAt: string;
  completedAt: string | null;
  downloadUrl: string | null;
  retryCount: number;
  resultSummary: string | null;
}

export interface Notice {
  id: string;
  type: 'task_result' | 'announcement' | 'system';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface HealthAlertItem {
  customerId: string;
  lastReportAt: string | null;
  reportId: string | null;
}

export interface Dashboard {
  activeDeviceCount: number; // 激活设备数
  activeUsers7d: number;
  warningCount: number; // 健康预警用户人数
  totalUsers7d: { date: string; count: number }[]; // 近 7 天累计用户总量
  activated7d: { date: string; count: number }[]; // 近 7 天每日激活用户数
  healthDistribution: { name: string; value: number }[]; // 健康 / 改善提示 / 健康告警
  healthIssues: { name: string; value: number }[]; // 主要健康问题分类占比
  warnings: HealthAlertItem[]; // 健康预警明细
}
