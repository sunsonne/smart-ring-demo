# smart-ring-demo

智能戒指健康监测 —— 产品演示原型集合。**Demo,不是 MVP**;所有数据均为 mock,不连真后端。

## 两个子目录

| 目录 | 端 | 形态 | 技术栈 |
|---|---|---|---|
| [`smart-ring-demo-b/`](./smart-ring-demo-b) | B 端 | Web 路演原型(机构管理平台) | React 18 · Vite 5 · Ant Design Pro 6 · MSW · ECharts 5 |
| [`smart-ring-demo-c/`](./smart-ring-demo-c) | C 端 | 微信小程序演示原型 | 原生小程序 · TypeScript · 全 mock service 层 |

## 快速启动

**B 端**:

```bash
cd smart-ring-demo-b
npm install && npm run dev
# http://127.0.0.1:5173,任意账号密码登录
```

**C 端**:用微信开发者工具打开 `smart-ring-demo-c/` 目录。详见 [`smart-ring-demo-c/docs/DEMO-README.md`](./smart-ring-demo-c/docs/DEMO-README.md)。

## 用途

- 给投资人 / 销售 / 法务 / 硬件厂商演示产品长什么样
- 给设计师做交互验证
- **不上线、不连真后端、不收集真实数据**

生产实现见另一份工程(Java + Spring Boot),与本仓库完全独立。
