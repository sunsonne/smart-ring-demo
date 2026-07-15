/**
 * 日期工具 — 全部走 demoStore.getNow() 获取"当前时间",支持时间加速
 */
import { demoStore } from '../stores/demoStore'

const PAD = (n: number) => n.toString().padStart(2, '0')

export function getNow(): number {
  return demoStore.getNow()
}

export function fmtDate(tsMs: number): string {
  const d = new Date(tsMs)
  return `${d.getFullYear()}-${PAD(d.getMonth() + 1)}-${PAD(d.getDate())}`
}

export function fmtDateTime(tsMs: number): string {
  const d = new Date(tsMs)
  return `${fmtDate(tsMs)} ${PAD(d.getHours())}:${PAD(d.getMinutes())}`
}

export function fmtRelativeTime(tsMs: number): string {
  const diff = getNow() - tsMs
  if (diff < 60_000) return '刚刚'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`
  return `${Math.floor(diff / 86_400_000)} 天前`
}

export function ageYears(birthYearMonth: string): number {
  // birthYearMonth: 'YYYY-MM'
  const [y, m] = birthYearMonth.split('-').map(Number)
  const now = new Date(getNow())
  let age = now.getFullYear() - y
  if (now.getMonth() + 1 < m) age -= 1
  return age
}

/**
 * 加速 24 小时(demo-tools 调用)
 */
export function accelerate24h(): void {
  demoStore.timeOffsetMs += 86_400_000
  demoStore.notify()
}
