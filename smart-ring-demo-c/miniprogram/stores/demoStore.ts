/**
 * demoStore — Demo 演示控制开关 + 时间加速
 * 不持久化(刷新即重置,符合"演示原型"定位)
 */
import { BaseStore } from './baseStore'
import { DemoConfig } from '../config/demo-config'
import type { HealthScenario } from '../services/types'

export type BleScenario = 'NORMAL' | 'DISCONNECTED' | 'LOW_BATTERY' | 'BLE_TIMEOUT'

class DemoStore extends BaseStore {
  timeOffsetMs = 0
  fastMode = DemoConfig.defaultFastMode
  bleScenario: BleScenario = 'NORMAL'
  healthScenario: HealthScenario = 'NORMAL'
  isMinorMode = false

  getNow(): number {
    return Date.now() + this.timeOffsetMs
  }

  accelerate24h(): void {
    this.timeOffsetMs += 86_400_000
    this.notify()
  }

  resetTime(): void {
    this.timeOffsetMs = 0
    this.notify()
  }

  toggleFastMode(): void {
    this.fastMode = !this.fastMode
    this.notify()
  }

  setBleScenario(s: BleScenario): void {
    this.bleScenario = s
    this.notify()
  }

  setHealthScenario(s: HealthScenario): void {
    this.healthScenario = s
    this.notify()
  }

  setMinorMode(on: boolean): void {
    this.isMinorMode = on
    this.notify()
  }
}

export const demoStore = new DemoStore()
