/**
 * mock 网络延迟工具
 */
import { DemoConfig } from '../config/demo-config'
import { demoStore } from '../stores/demoStore'

export function mockDelay(): Promise<void> {
  if (demoStore.fastMode) return Promise.resolve()
  const { mockDelayMin, mockDelayMax } = DemoConfig
  const ms = mockDelayMin + Math.floor(Math.random() * (mockDelayMax - mockDelayMin))
  return new Promise((resolve) => setTimeout(resolve, ms))
}
