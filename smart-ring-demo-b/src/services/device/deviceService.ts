import { request, requestForm } from '../http/client';
import type { PageQuery, PageResult } from '../http/types';
import type { Device, DeviceDetail, DeviceStatus } from '../types';

export const deviceService = {
  list: (
    params: PageQuery & {
      status?: DeviceStatus | '';
      sn?: string;
      ownerSubaccountId?: string;
      ownerName?: string;
    },
  ) =>
    request<PageResult<Device>>('/api/b/device/list', {
      query: params as Record<string, string | number | undefined | null>,
    }),
  importCsv: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return requestForm<{ taskId: string }>('/api/b/device/import-csv', fd);
  },
  sell: (body: {
    deviceId: string;
    phoneTail4: string;
    ownerSubaccountId: string;
    note?: string;
  }) => request<null>('/api/b/device/sell', { method: 'POST', body }),
  changeStatus: (body: {
    deviceId: string;
    action: 'disable' | 'scrap';
    reason: string;
  }) => request<null>('/api/b/device/status-change', { method: 'POST', body }),
  detail: (sn: string) => request<DeviceDetail>(`/api/b/device/${sn}`),
};
