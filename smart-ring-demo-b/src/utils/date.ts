// ponytail: 只做展示格式化,不做时区换算 —— demo 数据都是 UTC ISO 字符串
import dayjs from 'dayjs';

/**
 * 展示时间:2026-06-25T01:00:00Z → 2026-06-25 09:00
 * 传空/undefined/null 返回 '-';传的不是合法时间原样返回。
 */
export function fmtDateTime(v?: string | null): string {
  if (!v) return '-';
  const d = dayjs(v);
  return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : v;
}

export function fmtDate(v?: string | null): string {
  if (!v) return '-';
  const d = dayjs(v);
  return d.isValid() ? d.format('YYYY-MM-DD') : v;
}
