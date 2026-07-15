// 鉴权 service — 包装 fetch,业务层调用
import { request, requestForm, tokenStore } from '../http/client';
import type { CurrentUser, InviteInfo, LoginResp, Role } from '../types';

export const authService = {
  login: (body: { username: string; password: string; totp?: string }) =>
    request<LoginResp>('/api/b/auth/login', { method: 'POST', body }),
  logout: () => request<null>('/api/b/auth/logout', { method: 'POST' }),
  me: () => request<CurrentUser>('/api/b/account/me'),
  getInvite: (token: string) => request<InviteInfo>(`/api/b/auth/invite/${token}`),
  acceptInvite: (body: {
    token: string;
    name: string;
    phone: string;
    password: string;
  }) => request<CurrentUser>('/api/b/auth/invite/accept', { method: 'POST', body }),
  setToken: tokenStore.set,
  clearToken: tokenStore.clear,
  _requestForm: requestForm,
  _Role: null as unknown as Role,
};
