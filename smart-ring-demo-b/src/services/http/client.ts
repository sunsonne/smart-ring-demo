// 薄 fetch 封装 — 演示用,生产工程应有完整的拦截器、重试、超时、链路追踪
import { ApiError, ApiResponse } from './types';

const TOKEN_KEY = 'demo_access_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  query?: Record<string, string | number | undefined | null>;
};

function buildUrl(path: string, query?: RequestOptions['query']): string {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === '') continue;
    params.append(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export async function request<T = unknown>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { body, query, headers, ...rest } = opts;
  const token = tokenStore.get();
  const url = buildUrl(path, query);

  const res = await fetch(url, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let payload: ApiResponse<T>;
  try {
    payload = (await res.json()) as ApiResponse<T>;
  } catch {
    throw new ApiError({
      code: -1,
      message: '响应解析失败',
      messageKey: 'error.network',
      traceId: '',
      httpStatus: res.status,
    });
  }

  if (payload.code !== 0) {
    throw new ApiError({
      code: payload.code,
      message: payload.message,
      messageKey: payload.messageKey,
      traceId: payload.traceId,
      httpStatus: res.status,
    });
  }
  return payload.data as T;
}

export async function requestForm<T = unknown>(path: string, form: FormData): Promise<T> {
  const token = tokenStore.get();
  const res = await fetch(path, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const payload = (await res.json()) as ApiResponse<T>;
  if (payload.code !== 0) {
    throw new ApiError({
      code: payload.code,
      message: payload.message,
      messageKey: payload.messageKey,
      traceId: payload.traceId,
      httpStatus: res.status,
    });
  }
  return payload.data as T;
}
