import { http } from 'msw';
import { applyDelay, err, maybeUnstableFail, ok } from '../utils';
import { makeCurrentUser, ORG_NAME } from '../data/orgs';
import type { Role } from '@/services/types';

const VALID_INVITE = 'demo-invite-token-001';
const consumedInvites = new Set<string>();

function currentRole(): Role {
  return (localStorage.getItem('demo_role') as Role) || 'superadmin';
}

export const authHandlers = [
  http.post('/api/b/auth/login', async ({ request }) => {
    await applyDelay();
    const path = '/api/b/auth/login';
    const fail = maybeUnstableFail(path);
    if (fail) return fail;
    const body = (await request.json()) as { username?: string; password?: string; totp?: string };
    if (!body.username || !body.password) {
      return err(30001, '账号或密码不能为空', 'error.b.input', path, 422);
    }
    const mfaOn = localStorage.getItem('demo_mfa') === 'on';
    if (mfaOn && !body.totp) {
      return err(30011, '需要 TOTP 验证码', 'error.b.mfa_required', path, 401);
    }
    if (mfaOn && body.totp !== '123456') {
      return err(30012, 'TOTP 验证码错误(demo 固定为 123456)', 'error.b.mfa_wrong', path, 401);
    }
    return ok(
      {
        accessToken: 'demo_access_token_' + Date.now(),
        refreshToken: 'demo_refresh_token',
        expiresIn: 7200,
        user: makeCurrentUser(currentRole()),
      },
      path,
    );
  }),

  http.post('/api/b/auth/logout', async () => {
    await applyDelay();
    return ok(null, '/api/b/auth/logout');
  }),

  http.get('/api/b/account/me', async () => {
    await applyDelay();
    return ok(makeCurrentUser(currentRole()), '/api/b/account/me');
  }),

  http.get('/api/b/auth/invite/:token', async ({ params }) => {
    await applyDelay();
    const path = `/api/b/auth/invite/${params.token}`;
    if (params.token !== VALID_INVITE || consumedInvites.has(String(params.token))) {
      return err(30010, '邀请链接已过期或已使用', 'error.b.invite_token_expired', path, 410);
    }
    return ok(
      {
        email: 'wang@demo.com',
        role: 'admin' as Role,
        orgName: ORG_NAME,
        inviterName: 'Alice(超管)',
      },
      path,
    );
  }),

  http.post('/api/b/auth/invite/accept', async ({ request }) => {
    await applyDelay();
    const path = '/api/b/auth/invite/accept';
    const body = (await request.json()) as { token?: string };
    if (!body.token || body.token !== VALID_INVITE || consumedInvites.has(body.token)) {
      return err(30010, '邀请链接已过期或已使用', 'error.b.invite_token_expired', path, 410);
    }
    consumedInvites.add(body.token);
    return ok(makeCurrentUser('admin'), path);
  }),
];
