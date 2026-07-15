/**
 * mini-store 基类 — ADR-D103
 * 订阅-发布模式,与小程序 setData 协同。
 * 用法:
 *   const store = new MyStore()
 *   page.onLoad(){ store.subscribe(this, ['field1','field2']) }
 *   page.onUnload(){ store.unsubscribe(this) }
 */

export class BaseStore {
  private subscribers = new Set<{
    page: WechatMiniprogram.Page.TrivialInstance
    fields: string[]
  }>()

  subscribe(
    page: WechatMiniprogram.Page.TrivialInstance,
    fields: string[],
  ): void {
    this.subscribers.add({ page, fields })
    this.pushTo(page, fields)
  }

  unsubscribe(page: WechatMiniprogram.Page.TrivialInstance): void {
    for (const sub of this.subscribers) {
      if (sub.page === page) {
        this.subscribers.delete(sub)
        return
      }
    }
  }

  /**
   * 通知所有订阅者刷新关心的字段
   */
  notify(): void {
    for (const sub of this.subscribers) {
      this.pushTo(sub.page, sub.fields)
    }
  }

  private pushTo(
    page: WechatMiniprogram.Page.TrivialInstance,
    fields: string[],
  ): void {
    const patch: Record<string, unknown> = {}
    for (const f of fields) {
      patch[f] = (this as any)[f]
    }
    try {
      page.setData(patch)
    } catch (e) {
      // 页面可能已经卸载
      console.warn('[Store] setData failed:', e)
    }
  }
}
