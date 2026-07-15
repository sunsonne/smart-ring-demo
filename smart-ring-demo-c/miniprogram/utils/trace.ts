/**
 * 简易 traceId 生成器(Demo 内部使用)
 * 生产工程走 W3C Trace Context,Demo 仅用于本地日志可读性。
 */
export function genTraceId(): string {
  const ts = Date.now().toString(36)
  const rand = Math.random().toString(36).slice(2, 10)
  return `${ts}-${rand}`
}
