# smart-ring-demo-c

智能戒指健康监测 — C 端微信小程序演示原型(纯前端 mock)

## 这是什么

一个可演示的 C 端小程序原型,用于:
- 给投资人 / 销售 / 法务 / 硬件厂商演示产品长什么样
- 给设计师做交互验证
- **不上线、不连真后端、不收集真实数据**

**Demo ≠ MVP**:生产工程见 P0~P5 路径,与本仓库完全独立。

## 怎么打开

→ 请直接阅读 `docs/DEMO-README.md`(给非技术 PM 写的图文步骤)。

## 路演 5 分钟话术

→ 请直接阅读 `docs/demo-script.md`。

## 已知边界

→ 请直接阅读 `docs/known-limits.md`。

## 工程结构(技术参考)

```
miniprogram/
├── pages/         15 个页面
├── services/      全 mock 的 service 层 + MockBleClient
├── stores/        自研 mini-store(用户/设备/同意/报告/演示)
├── components/    复用组件(本期最小)
├── utils/         日期/脱敏/延迟/traceId
├── config/        协议链接、Demo 开关
├── app.{ts,json,wxss}
docs/
├── DEMO-README.md  ← 给非技术 PM 的演示指引
├── demo-script.md  ← 5 分钟演示话术
└── known-limits.md ← Demo 边界与转向生产的判定
```

## 技术栈

- 微信小程序原生 + TypeScript 5.4(strict)
- TDesign-MiniProgram(UI,只引用了最少量组件)
- 无 React / Vue / Taro,无后端 SDK
- 自研 mini-store(< 100 行,零依赖)

## AppID

`wx9209c3486539755c`(已在 `project.config.json` 配置)
