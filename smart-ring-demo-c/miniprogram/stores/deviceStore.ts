/**
 * deviceStore — 戒指设备状态
 */
import { BaseStore } from './baseStore'
import type { DeviceStatus } from '../services/types'
import { maskDeviceSn } from '../utils/mask'

const STORAGE_KEY = 'demo:device'

class DeviceStore extends BaseStore {
  status: DeviceStatus = { bound: false }

  hydrate(): void {
    const raw = wx.getStorageSync(STORAGE_KEY) as DeviceStatus | ''
    if (raw && typeof raw === 'object') {
      this.status = raw
    }
  }

  persist(): void {
    wx.setStorageSync(STORAGE_KEY, this.status)
  }

  bind(deviceSn: string): void {
    this.status = {
      bound: true,
      deviceSn,
      deviceSnMasked: maskDeviceSn(deviceSn),
      battery: 78,
      connected: true,
      lastReportTs: Date.now(),
      firmwareVersion: 'fw-1.0.0', // TODO(reason: 待硬件厂商确认, owner: T1)
      totalReportCount: 0,
    }
    this.persist()
    this.notify()
  }

  updateStatus(patch: Partial<DeviceStatus>): void {
    this.status = { ...this.status, ...patch }
    this.persist()
    this.notify()
  }

  unbind(): void {
    this.status = { bound: false }
    this.persist()
    this.notify()
  }

  clear(): void {
    this.status = { bound: false }
    wx.removeStorageSync(STORAGE_KEY)
    this.notify()
  }
}

export const deviceStore = new DeviceStore()
