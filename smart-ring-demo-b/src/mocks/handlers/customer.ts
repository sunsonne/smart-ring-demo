import { http } from 'msw';
import { applyDelay, err, ok, pageParams, paginate } from '../utils';
import { customers, makeCustomerDetail, unmaskedPhone } from '../data/customers';
import { subaccounts } from '../data/orgs';
import { nanoid } from 'nanoid';

function currentRole(): string {
  return localStorage.getItem('demo_role') || 'superadmin';
}

export const customerHandlers = [
  http.get('/api/b/customer/list', async ({ request }) => {
    await applyDelay();
    const url = new URL(request.url);
    const sn = url.searchParams.get('sn');
    const phoneTail = url.searchParams.get('phoneTail');
    const userId = url.searchParams.get('userId');
    const status = url.searchParams.get('status');
    const ownerSubaccountId = url.searchParams.get('ownerSubaccountId');

    let list = [...customers];
    // 查询员仅看自己名下(以 u_004 David 作为当前查询员)
    if (currentRole() === 'viewer') {
      list = list.filter((c) => c.ownerSubaccountId === 'u_004');
    }
    if (sn) list = list.filter((c) => c.deviceSn.includes(sn));
    if (phoneTail) list = list.filter((c) => c.phoneTail4.includes(phoneTail));
    if (userId) list = list.filter((c) => c.id.includes(userId));
    if (status) list = list.filter((c) => c.reportStatus === status);
    if (ownerSubaccountId) list = list.filter((c) => c.ownerSubaccountId === ownerSubaccountId);

    const { page, pageSize } = pageParams(url);
    return ok(paginate(list, page, pageSize), '/api/b/customer/list');
  }),

  http.get('/api/b/customer/:id', async ({ params }) => {
    await applyDelay();
    const path = `/api/b/customer/${params.id}`;
    // demo 越权探针 — 任何非 cust_ 开头的 id 视为跨机构
    if (!String(params.id).startsWith('cust_')) {
      return err(30009, '跨机构访问被拒(行级隔离)', 'error.b.cross_org_access_denied', path, 403);
    }
    const c = customers.find((x) => x.id === params.id);
    if (!c) return err(30015, '客户不存在', 'error.b.customer_not_found', path, 404);
    return ok(makeCustomerDetail(c), path);
  }),

  http.post('/api/b/customer/:id/transfer', async ({ params, request }) => {
    await applyDelay();
    const path = `/api/b/customer/${params.id}/transfer`;
    const body = (await request.json()) as { toUserId?: string; reason?: string };
    const target = subaccounts.find((s) => s.id === body.toUserId);
    if (!target) return err(30015, '目标账号不存在', 'error.b.target_not_found', path, 404);
    if (target.status === 'disabled') {
      return err(30014, '目标子账号已停用,不可转移', 'error.b.transfer_target_disabled', path, 422);
    }
    if (!body.reason) {
      return err(30001, '请填写转移理由', 'error.b.input', path, 422);
    }
    return ok(null, path);
  }),

  http.post('/api/b/customer/:id/unmask-phone', async ({ params, request }) => {
    await applyDelay();
    const path = `/api/b/customer/${params.id}/unmask-phone`;
    const body = (await request.json()) as { password?: string; reason?: string };
    if (!body.password || !body.reason) {
      return err(30007, '密码与理由必填', 'error.b.unmask_password_wrong', path, 401);
    }
    const c = customers.find((x) => x.id === params.id);
    if (!c) return err(30015, '客户不存在', 'error.b.customer_not_found', path, 404);
    return ok(
      {
        phone: unmaskedPhone(c),
        tempToken: `tmp_${nanoid(8)}`,
        expiresIn: 60,
      },
      path,
    );
  }),

  http.patch('/api/b/customer/:id', async () => {
    await applyDelay();
    return ok(null, `/api/b/customer/_patch_`);
  }),

  http.get('/api/b/customer/:id/cross-org-probe', async ({ params }) => {
    await applyDelay();
    const path = `/api/b/customer/${params.id}/cross-org-probe`;
    return err(30009, '跨机构访问被拒(行级隔离)', 'error.b.cross_org_access_denied', path, 403);
  }),
];
