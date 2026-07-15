/**
 * pages/device/pair — 配对中(段4 路径1-Case1.8 / 路径4-Case4.4)
 * 流程:scanning → authenticating → binding → 成功 / 失败
 */
import { mockBleClient } from '../../../services/device/bleClient'
import { deviceService } from '../../../services/device/deviceService'
import { ErrorCode } from '../../../services/types'

const PHASES = [
  { key: 'scanning', label: '扫描中...', percent: 25 },
  { key: 'authenticating', label: '认证中...', percent: 55 },
  { key: 'binding', label: '绑定中...', percent: 85 },
  { key: 'done', label: '绑定成功!', percent: 100 },
]

Page({
  data: {
    deviceName: '',
    deviceSn: '',
    phase: 'scanning',
    phaseLabel: '扫描中...',
    percent: 0,
    failed: false,
    failMsg: '',
    failCode: 0,
  },

  onLoad(query: Record<string, string>) {
    const sn = query.sn ?? ''
    const name = decodeURIComponent(query.name ?? '')
    this.setData({ deviceSn: sn, deviceName: name })
    this.startPair()
  },

  async startPair() {
    // 阶段 1+2:蓝牙握手
    this.applyPhase('scanning')
    await new Promise((r) => setTimeout(r, 500))
    this.applyPhase('authenticating')
    const ble = await mockBleClient.connect(this.data.deviceSn)
    if (!ble.success) {
      this.fail(ErrorCode.ERR_BLE_TIMEOUT, '蓝牙连接超时,请重新扫描')
      return
    }
    // 阶段 3:服务端绑定校验
    this.applyPhase('binding')
    const resp = await deviceService.bind(this.data.deviceSn)
    if (resp.code !== ErrorCode.OK) {
      mockBleClient.disconnect()
      this.fail(resp.code, resp.msg)
      return
    }
    this.applyPhase('done')
    setTimeout(() => {
      wx.showToast({ title: '绑定成功', icon: 'success' })
      setTimeout(() => wx.reLaunch({ url: '/pages/home/index' }), 800)
    }, 400)
  },

  applyPhase(key: string) {
    const ph = PHASES.find((p) => p.key === key)!
    this.setData({ phase: ph.key, phaseLabel: ph.label, percent: ph.percent })
  },

  fail(code: number, msg: string) {
    this.setData({ failed: true, failCode: code, failMsg: msg })
  },

  retry() {
    this.setData({ failed: false, phase: 'scanning', percent: 0 })
    this.startPair()
  },

  back() {
    wx.navigateBack()
  },

  toPrivacy() {
    wx.navigateTo({ url: '/pages/settings/privacy/index' })
  },
})
