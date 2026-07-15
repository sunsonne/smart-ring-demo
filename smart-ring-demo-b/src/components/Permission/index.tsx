// 权限包裹组件 — 没权限直接返回 fallback(默认 null)
import { ReactNode } from 'react';
import { hasPerm } from '@/stores/permissionStore';

interface Props {
  code: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function Permission({ code, children, fallback = null }: Props) {
  if (!hasPerm(code)) return <>{fallback}</>;
  return <>{children}</>;
}
