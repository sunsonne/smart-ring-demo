import { authHandlers } from './auth';
import { subaccountHandlers } from './subaccount';
import { deviceHandlers } from './device';
import { customerHandlers } from './customer';
import { dataHandlers } from './data';
import { auditHandlers, dashboardHandlers, noticeHandlers, taskHandlers } from './misc';

export const handlers = [
  ...authHandlers,
  ...subaccountHandlers,
  ...deviceHandlers,
  ...customerHandlers,
  ...dataHandlers,
  ...auditHandlers,
  ...taskHandlers,
  ...noticeHandlers,
  ...dashboardHandlers,
];
