/**
 * stores/index.ts — 统一初始化入口
 */
import { userStore } from './userStore'
import { consentStore } from './consentStore'
import { deviceStore } from './deviceStore'
import { reportStore } from './reportStore'

export { userStore, consentStore, deviceStore, reportStore }
export { demoStore } from './demoStore'

export function initStores(): void {
  userStore.hydrate()
  consentStore.hydrate()
  deviceStore.hydrate()
  reportStore.hydrate()
}

/**
 * 重置所有 store(demo-tools 用)
 * 注:consentStore 是否清空取决于场景;此处全部清空以便重新走完整流程
 */
export function resetAllStores(): void {
  userStore.clear()
  consentStore.clear()
  deviceStore.clear()
  reportStore.clear()
}
