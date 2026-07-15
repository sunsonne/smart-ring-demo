// 通用 API 响应与分页类型 — 与生产 P0.2 接口契约保持一致
// 严禁复制到生产工程(生产工程有完整 OpenAPI 自动生成的类型,不应手写)

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  messageKey: string;
  traceId: string;
  timestamp: string;
  path: string;
  data: T | null;
}

export interface PageQuery {
  page?: number;
  pageSize?: number;
}

export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export class ApiError extends Error {
  code: number;
  messageKey: string;
  traceId: string;
  httpStatus: number;
  constructor(opts: {
    code: number;
    message: string;
    messageKey: string;
    traceId: string;
    httpStatus: number;
  }) {
    super(opts.message);
    this.code = opts.code;
    this.messageKey = opts.messageKey;
    this.traceId = opts.traceId;
    this.httpStatus = opts.httpStatus;
  }
}
