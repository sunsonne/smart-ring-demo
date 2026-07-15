/**
 * userStore — 用户与登录态
 * 持久化到 Storage,刷新仍在(便于演示"日常使用"路径)
 */
import { BaseStore } from './baseStore'
import type { Profile } from '../services/types'

const STORAGE_KEY = 'demo:user'

interface UserData {
  token?: string
  refreshToken?: string
  profile?: Profile
}

class UserStore extends BaseStore {
  token?: string
  refreshToken?: string
  profile?: Profile

  get isLoggedIn(): boolean {
    return !!this.token && !!this.profile
  }

  hydrate(): void {
    const raw = wx.getStorageSync(STORAGE_KEY) as UserData | ''
    if (raw && typeof raw === 'object') {
      this.token = raw.token
      this.refreshToken = raw.refreshToken
      this.profile = raw.profile
    }
  }

  persist(): void {
    wx.setStorageSync(STORAGE_KEY, {
      token: this.token,
      refreshToken: this.refreshToken,
      profile: this.profile,
    } as UserData)
  }

  setSession(token: string, refreshToken: string, profile: Profile): void {
    this.token = token
    this.refreshToken = refreshToken
    this.profile = profile
    this.persist()
    this.notify()
  }

  updateProfile(patch: Partial<Profile>): void {
    if (!this.profile) return
    this.profile = { ...this.profile, ...patch }
    this.persist()
    this.notify()
  }

  clear(): void {
    this.token = undefined
    this.refreshToken = undefined
    this.profile = undefined
    wx.removeStorageSync(STORAGE_KEY)
    this.notify()
  }
}

export const userStore = new UserStore()
