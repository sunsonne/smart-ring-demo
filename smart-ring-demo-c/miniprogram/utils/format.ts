/**
 * 数值格式化
 */
export function fmtNum(n: number | undefined, digits = 0): string {
  if (n === undefined || n === null || Number.isNaN(n)) return '--'
  return digits > 0 ? n.toFixed(digits) : Math.round(n).toString()
}

export function fmtMinutes(min: number | undefined): string {
  if (min === undefined) return '--'
  const h = Math.floor(min / 60)
  const m = min % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}
