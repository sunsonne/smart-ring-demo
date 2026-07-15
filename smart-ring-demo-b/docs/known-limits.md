# 已知限制

1. **数据无持久化** — 刷新页面或重启 dev server,所有 mock 数据回到初始状态。这是 demo 定位决定的。
2. **CSV 不真解析** — 上传任意文件都会"假装"入库 100 条。生产工程会真解析 + 唯一性校验。
3. **PDF 是占位** — `demo-pdf-sample.pdf` 是一个最简 PDF 文件,不含真实报告内容。
4. **MFA 固定 TOTP=123456** — 不是真 TOTP 算法。
5. **任意密码通过** — 登录 / 看明文 / 邀请接受,都不校验密码内容。
6. **角色切换不重新登录** — demo-tools 切角色直接改 store,绕过登录流程。生产工程必须重新登录。
7. **跨机构越权探针** — 仅 `/cross-org-probe` 路径强制返 403,真实 customerId 仍可访问。生产工程是后端 AOP 强制拦截。
8. **5% 失败注入** — 仅在「不稳定」网络模式下生效,演示路演慎用。
9. **dayjs 时区** — 当前按浏览器本地时区显示,未做 Asia/Shanghai 强制;生产工程见 P0.3 时区中间件。
10. **首次启动慢** — `npm install` 约 200MB,首次 3-5 分钟;二次启动 < 5 秒。

## 已知 TODO(代码内 grep `TODO(reason`)

- TODO(reason: i18n 仅搭目录,未引入 react-i18next,文案直接写在组件内, owner: 前端)
- TODO(reason: 设备出售弹窗未实现,详情页占位, owner: 前端 — 路演用不到)
- TODO(reason: 设备停用/报损按钮未弹窗,演示用不到, owner: 前端)
- TODO(reason: 站内信"标记已读"未实现,前端态切换即可, owner: 前端)
- TODO(reason: 密码强度条组件未实现,邀请接受页用简单 min 校验, owner: 前端)
- TODO(reason: ECharts 睡眠分阶段堆叠图未实现,默认折线图凑合, owner: 前端)
