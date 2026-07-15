/**
 * reportStore — 报告缓存(Demo 不真做缓存,这里只放"未读标识")
 */
import { BaseStore } from './baseStore'

const STORAGE_KEY = 'demo:report-read'

class ReportStore extends BaseStore {
  readIds = new Set<string>()

  hydrate(): void {
    const raw = wx.getStorageSync(STORAGE_KEY) as string[] | ''
    if (Array.isArray(raw)) {
      this.readIds = new Set(raw)
    }
  }

  persist(): void {
    wx.setStorageSync(STORAGE_KEY, Array.from(this.readIds))
  }

  markRead(id: string): void {
    this.readIds.add(id)
    this.persist()
    this.notify()
  }

  isRead(id: string): boolean {
    return this.readIds.has(id)
  }

  clear(): void {
    this.readIds.clear()
    wx.removeStorageSync(STORAGE_KEY)
    this.notify()
  }
}

export const reportStore = new ReportStore()
