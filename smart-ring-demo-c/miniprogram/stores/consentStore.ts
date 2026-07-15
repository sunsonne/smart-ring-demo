/**
 * consentStore — 隐私同意状态
 * 持久化(演示"再次冷启动免重复同意"以及撤回状态)
 */
import { BaseStore } from './baseStore'
import type { ConsentState } from '../services/types'
import { AGREEMENT_VERSION } from '../config/policy'
import { demoStore } from './demoStore'

const STORAGE_KEY = 'demo:consent'

class ConsentStore extends BaseStore {
  state?: ConsentState

  get hasConsent(): boolean {
    return !!this.state && !!this.state.acceptedAt && !!this.state.healthConsentAt && !this.state.revokedAt
  }

  get isRevoked(): boolean {
    return !!this.state?.revokedAt
  }

  hydrate(): void {
    const raw = wx.getStorageSync(STORAGE_KEY) as ConsentState | ''
    if (raw && typeof raw === 'object') {
      this.state = raw
    }
  }

  persist(): void {
    if (this.state) {
      wx.setStorageSync(STORAGE_KEY, this.state)
    } else {
      wx.removeStorageSync(STORAGE_KEY)
    }
  }

  accept(healthConsent: boolean): void {
    const now = demoStore.getNow()
    this.state = {
      agreementVersion: AGREEMENT_VERSION,
      acceptedAt: now,
      healthConsentAt: healthConsent ? now : undefined,
      revokedAt: undefined,
    }
    this.persist()
    this.notify()
  }

  revoke(): void {
    if (!this.state) return
    this.state = {
      ...this.state,
      revokedAt: demoStore.getNow(),
      healthConsentAt: undefined,
    }
    this.persist()
    this.notify()
  }

  reAccept(): void {
    if (!this.state) return this.accept(true)
    const now = demoStore.getNow()
    this.state = {
      ...this.state,
      healthConsentAt: now,
      revokedAt: undefined,
    }
    this.persist()
    this.notify()
  }

  clear(): void {
    this.state = undefined
    wx.removeStorageSync(STORAGE_KEY)
    this.notify()
  }
}

export const consentStore = new ConsentStore()
