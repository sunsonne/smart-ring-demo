// MSW 通用工具:统一响应包装 + 网络延迟模拟。

import { HttpResponse, delay } from 'msw';
import { nanoid } from 'nanoid';
import type { ApiResponse } from '@/services/http/types';

// 网络延迟配置 — demo-tools 可改写 window.__demoNet
type NetMode = 'fast' | 'real' | 'slow' | 'unstable';

declare global {
  interface Window {
    __demoNet?: NetMode;
    __demoFastTask?: boolean;
  }
}

export async function applyDelay(): Promise<void> {
  const mode = window.__demoNet ?? 'real';
  let ms = 0;
  switch (mode) {
    case 'fast':
      ms = 50;
      break;
    case 'real':
      ms = 200 + Math.random() * 1300;
      break;
    case 'slow':
      ms = 1500 + Math.random() * 2500;
      break;
    case 'unstable':
      ms = 200 + Math.random() * 1300;
      break;
  }
  await delay(ms);
}

export function makeTraceId(): string {
  return `tr_${nanoid(10)}`;
}

export function ok<T>(data: T, path: string): Response {
  const body: ApiResponse<T> = {
    code: 0,
    message: 'ok',
    messageKey: 'ok',
    traceId: makeTraceId(),
    timestamp: new Date().toISOString(),
    path,
    data,
  };
  return HttpResponse.json(body, { status: 200 });
}

export function err(
  code: number,
  message: string,
  messageKey: string,
  path: string,
  httpStatus = 422,
): Response {
  const body: ApiResponse<null> = {
    code,
    message,
    messageKey,
    traceId: makeTraceId(),
    timestamp: new Date().toISOString(),
    path,
    data: null,
  };
  return HttpResponse.json(body, { status: httpStatus });
}

// demo-tools 的"5% 随机失败注入"
export function maybeUnstableFail(path: string): Response | null {
  if (window.__demoNet === 'unstable' && Math.random() < 0.05) {
    return err(30099, '网络异常,请重试', 'error.b.network_unstable', path, 503);
  }
  return null;
}

export function pageParams(url: URL): { page: number; pageSize: number } {
  const page = Number(url.searchParams.get('page') ?? '1') || 1;
  const pageSize = Number(url.searchParams.get('pageSize') ?? '20') || 20;
  return { page: Math.max(1, page), pageSize: Math.max(1, Math.min(100, pageSize)) };
}

export function paginate<T>(
  list: T[],
  page: number,
  pageSize: number,
): { list: T[]; total: number; page: number; pageSize: number } {
  const start = (page - 1) * pageSize;
  return {
    list: list.slice(start, start + pageSize),
    total: list.length,
    page,
    pageSize,
  };
}
