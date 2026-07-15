import { request } from '../http/client';
import type { PageQuery, PageResult } from '../http/types';
import type { Customer, CustomerDetail, UnmaskPhoneResp } from '../types';

export const customerService = {
  list: (
    params: PageQuery & {
      sn?: string;
      userId?: string;
      phoneTail?: string;
      tags?: string;
      status?: string;
      ownerSubaccountId?: string;
    },
  ) =>
    request<PageResult<Customer>>('/api/b/customer/list', {
      query: params as Record<string, string | number | undefined | null>,
    }),
  detail: (id: string) => request<CustomerDetail>(`/api/b/customer/${id}`),
  transfer: (id: string, body: { toUserId: string; reason: string }) =>
    request<null>(`/api/b/customer/${id}/transfer`, { method: 'POST', body }),
  unmaskPhone: (id: string, body: { password: string; reason: string }) =>
    request<UnmaskPhoneResp>(`/api/b/customer/${id}/unmask-phone`, {
      method: 'POST',
      body,
    }),
  patch: (id: string, body: { note?: string; tags?: string[] }) =>
    request<null>(`/api/b/customer/${id}`, { method: 'PATCH', body }),
  crossOrgProbe: (id: string) =>
    request<null>(`/api/b/customer/${id}/cross-org-probe`),
};
