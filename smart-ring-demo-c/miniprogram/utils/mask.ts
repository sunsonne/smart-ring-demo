/**
 * 脱敏工具(与生产一致的展示规则)
 */

export function maskPhone(phone: string): string {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(-4)
}

export function maskDeviceSn(sn: string): string {
  if (!sn) return sn
  return '****' + sn.slice(-4)
}
