/**
 * pages/device/scan — 蓝牙扫描(段4 路径1-Case1.7)
 */
import { mockBleClient } from '../../../services/device/bleClient'
import type { ScanResult } from '../../../services/types'

Page({
  data: {
    devices: [] as ScanResult[],
    scanning: false,
    timedOut: false,
  },

  _scanTimeoutTimer: 0,
  _foundCb: (() => {}) as (d: ScanResult) => void,

  onLoad() {
    this._foundCb = (dev: ScanResult) => {
      const exists = this.data.devices.some((d) => d.deviceSn === dev.deviceSn)
      if (!exists) {
        this.setData({ devices: [...this.data.devices, dev], timedOut: false })
      }
    }
    mockBleClient.on('deviceFound', this._foundCb)
    this.startScan()
  },

  onUnload() {
    mockBleClient.off('deviceFound', this._foundCb)
    mockBleClient.stopScan()
    if (this._scanTimeoutTimer) clearTimeout(this._scanTimeoutTimer)
  },

  startScan() {
    this.setData({ devices: [], scanning: true, timedOut: false })
    mockBleClient.startScan()
    if (this._scanTimeoutTimer) clearTimeout(this._scanTimeoutTimer)
    this._scanTimeoutTimer = setTimeout(() => {
      this.setData({ scanning: false, timedOut: this.data.devices.length === 0 })
    }, 8000) as unknown as number
  },

  onPick(e: WechatMiniprogram.BaseEvent) {
    const deviceSn = e.currentTarget.dataset.sn as string
    const name = e.currentTarget.dataset.name as string
    mockBleClient.stopScan()
    wx.navigateTo({ url: `/pages/device/pair/index?sn=${deviceSn}&name=${encodeURIComponent(name)}` })
  },

  rescan() { this.startScan() },
})
