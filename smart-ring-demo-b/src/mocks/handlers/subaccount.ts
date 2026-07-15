import { http } from 'msw';
import { applyDelay, err, ok, pageParams, paginate } from '../utils';
import { subaccounts } from '../data/orgs';

export const subaccountHandlers = [
  http.get('/api/b/subaccount/list', async ({ request }) => {
    await applyDelay();
    const url = new URL(request.url);
    const role = url.searchParams.get('role');
    const status = url.searchParams.get('status');
    let list = [...subaccounts];
    if (role) list = list.filter((s) => s.role === role);
    if (status) list = list.filter((s) => s.status === status);
    const { page, pageSize } = pageParams(url);
    return ok(paginate(list, page, pageSize), '/api/b/subaccount/list');
  }),

  http.post('/api/b/subaccount/invite', async ({ request }) => {
    await applyDelay();
    const body = (await request.json()) as { email?: string };
    return ok(
      {
        inviteUrl: `${window.location.origin}/invite?token=demo-invite-token-001`,
        email: body.email,
      },
      '/api/b/subaccount/invite',
    );
  }),

  http.put('/api/b/subaccount/role', async () => {
    await applyDelay();
    return ok(null, '/api/b/subaccount/role');
  }),

  http.post('/api/b/subaccount/disable', async ({ request }) => {
    await applyDelay();
    const path = '/api/b/subaccount/disable';
    const body = (await request.json()) as { userId?: string; handoverToUserId?: string };
    if (!body.handoverToUserId) {
      return err(
        30003,
        '停用子账号必须选择客户去向',
        'error.b.subaccount_disable_no_handover',
        path,
        422,
      );
    }
    return ok(null, path);
  }),
];
