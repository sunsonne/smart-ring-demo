/**
 * deviceService — 绑定 / 解绑 / 状态(全 mock)
 */
import { mockDelay } from '../../utils/delay'
import { genTraceId } from '../../utils/trace'
import { deviceStore } from '../../stores/deviceStore'
import { consentStore } from '../../stores/consentStore'
import { demoStore } from '../../stores/demoStore'
import { mockBleClient } from './bleClient'
import { AUTHORIZED_DEVICE_SN, ALREADY_BOUND_DEVICE_SN } from '../mock/mockData'
import { ErrorCode, type ApiResp, type DeviceStatus } from '../types'

export const deviceService = {
  /**
   * 模拟服务端绑定校验:
   *   - 已撤回 → ERR_PRIVACY_REVOKED
   *   - 非授权 SN → ERR_DEVICE_NOT_AUTHORIZED
   *   - 已被绑 SN → ERR_DEVICE_ALREADY_BOUND
   *   - 通过 → 写 deviceStore
   */
  async bind(deviceSn: string): Promise<ApiResp<{ bindId: string }>> {
    await mockDelay()
    if (consentStore.isRevoked) {
      return {
        code: ErrorCode.ERR_PRIVACY_REVOKED,
        msg: '您已撤回健康数据收集授权,无法绑定',
        data: null,
        traceId: genTraceId(),
      }
    }
    if (deviceSn === ALREADY_BOUND_DEVICE_SN) {
      return {
        code: ErrorCode.ERR_DEVICE_ALREADY_BOUND,
        msg: '该戒指已被绑定,请联系机构核实',
        data: null,
        traceId: genTraceId(),
      }
    }
    if (deviceSn !== AUTHORIZED_DEVICE_SN) {
      return {
        code: ErrorCode.ERR_DEVICE_NOT_AUTHORIZED,
        msg: '该戒指未授权销售,请联系您购买的机构',
        data: null,
        traceId: genTraceId(),
      }
    }
    deviceStore.bind(deviceSn)
    return {
      code: ErrorCode.OK,
      msg: 'ok',
      data: { bindId: `bind-${demoStore.getNow()}` },
      traceId: genTraceId(),
    }
  },

  async unbind(): Promise<ApiResp<void>> {
    await mockDelay()
    mockBleClient.disconnect()
    deviceStore.unbind()
    return { code: ErrorCode.OK, msg: 'ok', data: null, traceId: genTraceId() }
  },

  /**
   * 获取设备状态:叠加 demoStore.bleScenario 演示状态
   */
  async getStatus(): Promise<ApiResp<DeviceStatus>> {
    await mockDelay()
    const base = deviceStore.status
    if (!base.bound) {
      return { code: ErrorCode.OK, msg: 'ok', data: { bound: false }, traceId: genTraceId() }
    }
    let patched: DeviceStatus = { ...base, lastReportTs: demoStore.getNow() }
    switch (demoStore.bleScenario) {
      case 'DISCONNECTED':
        patched = { ...patched, connected: false, lastReportTs: demoStore.getNow() - 3_600_000 }
        break
      case 'LOW_BATTERY':
        patched = { ...patched, battery: 15, connected: true }
        break
      default:
        patched = { ...patched, connected: mockBleClient.isConnected() || true, battery: base.battery ?? 78 }
    }
    return { code: ErrorCode.OK, msg: 'ok', data: patched, traceId: genTraceId() }
  },
}
