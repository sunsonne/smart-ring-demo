/**
 * MockBleClient — 完全模拟微信蓝牙 SDK 的最小子集
 * 演示策略:无需真戒指,屏幕动画 + setTimeout 推送假事件。
 *
 * 真实生产工程对接硬件厂商 SDK + wx.* 蓝牙 API(P2.2 / P2.5),与本 Mock 完全独立。
 */

import type { ScanResult } from '../types'
import { MOCK_SCAN_LIST } from '../mock/mockData'
import { demoStore } from '../../stores/demoStore'

type BleEvent = 'deviceFound' | 'connected' | 'disconnected' | 'data'
type Listener = (payload: any) => void

class MockBleClient {
  private listeners = new Map<BleEvent, Set<Listener>>()
  private scanTimer: number | null = null
  private streamTimer: number | null = null
  private connected = false
  private currentDeviceSn: string | null = null

  on(event: BleEvent, cb: Listener): void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set())
    this.listeners.get(event)!.add(cb)
  }

  off(event: BleEvent, cb: Listener): void {
    this.listeners.get(event)?.delete(cb)
  }

  private emit(event: BleEvent, payload: any): void {
    this.listeners.get(event)?.forEach((cb) => cb(payload))
  }

  startScan(): void {
    this.stopScan()
    // 模拟:陆续(每 400~800ms)推送一个设备
    let i = 0
    const tick = () => {
      if (i >= MOCK_SCAN_LIST.length) return
      const dev: ScanResult = MOCK_SCAN_LIST[i++]
      this.emit('deviceFound', dev)
      this.scanTimer = setTimeout(tick, 400 + Math.random() * 400) as unknown as number
    }
    this.scanTimer = setTimeout(tick, 600) as unknown as number
  }

  stopScan(): void {
    if (this.scanTimer !== null) {
      clearTimeout(this.scanTimer)
      this.scanTimer = null
    }
  }

  async connect(deviceSn: string): Promise<{ success: boolean; phase?: string; error?: string }> {
    this.stopScan()
    // 演示蓝牙超时分支
    if (demoStore.bleScenario === 'BLE_TIMEOUT') {
      await new Promise((r) => setTimeout(r, 1500))
      return { success: false, phase: 'authenticating', error: 'BLE_TIMEOUT' }
    }
    // 模拟握手:扫描 -> 认证 -> 绑定 三阶段
    await new Promise((r) => setTimeout(r, 800))
    await new Promise((r) => setTimeout(r, 1000))
    await new Promise((r) => setTimeout(r, 600))
    this.connected = true
    this.currentDeviceSn = deviceSn
    this.emit('connected', { deviceSn })
    return { success: true }
  }

  isConnected(): boolean {
    return this.connected
  }

  disconnect(): void {
    if (this.streamTimer !== null) {
      clearInterval(this.streamTimer)
      this.streamTimer = null
    }
    if (this.connected) {
      this.connected = false
      const sn = this.currentDeviceSn
      this.currentDeviceSn = null
      this.emit('disconnected', { deviceSn: sn })
    }
  }

  /**
   * 模拟重连(主页"重新连接"按钮调用)
   */
  async reconnect(): Promise<{ success: boolean }> {
    if (!this.currentDeviceSn) return { success: false }
    await new Promise((r) => setTimeout(r, 1500))
    this.connected = true
    this.emit('connected', { deviceSn: this.currentDeviceSn })
    return { success: true }
  }
}

export const mockBleClient = new MockBleClient()
