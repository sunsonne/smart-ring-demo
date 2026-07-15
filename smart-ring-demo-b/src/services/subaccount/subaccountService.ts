import { request } from '../http/client';
import type { PageResult, PageQuery } from '../http/types';
import type { Role, Subaccount } from '../types';

export const subaccountService = {
  list: (params: PageQuery & { role?: Role; status?: string }) =>
    request<PageResult<Subaccount>>('/api/b/subaccount/list', {
      query: params as Record<string, string | number | undefined | null>,
    }),
  invite: (body: { name: string; email: string; phone: string; role: Role }) =>
    request<{ inviteUrl: string }>('/api/b/subaccount/invite', { method: 'POST', body }),
  changeRole: (body: { userId: string; newRole: Role }) =>
    request<null>('/api/b/subaccount/role', { method: 'PUT', body }),
  disable: (body: { userId: string; handoverToUserId: string }) =>
    request<null>('/api/b/subaccount/disable', { method: 'POST', body }),
};
