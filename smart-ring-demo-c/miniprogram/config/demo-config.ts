/**
 * Demo 模式配置 — 集中存放演示开关默认值。
 * 真机演示前可以改这里调整默认表现。
 */
export const DemoConfig = {
  // 默认是否开启"快速模式"(关闭所有 mock 网络延迟)。路演时建议 true
  defaultFastMode: false,
  // mock 接口的随机延迟范围(ms)
  mockDelayMin: 200,
  mockDelayMax: 800,
  // demo-tools 入口手势:点击 logo 多少次后弹出
  demoToolsTapThreshold: 7,
  demoToolsTapWindowMs: 3000,
  // 验证码固定值(D1 §C.1 钉死)
  guardianSmsCode: '123456',
  // 监护人短信频控秒数
  guardianSmsCooldownSec: 60,
  // 演示用的"今天" — 不写死日期,使用 demoStore.getNow()
}

export const Brand = {
  name: '智能戒指',
  slogan: '健康参考',
  // 报告底部固定免责
  disclaimer: '本报告基于戒指采集数据生成,仅供健康参考,不构成医疗诊断或治疗建议。',
}
