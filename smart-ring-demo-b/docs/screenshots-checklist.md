# 截图清单(15 张,请由 PM 实拍)

> 浏览器全屏 + 1440 宽度,显示比例 100%。在 demo-tools 把网络模式切到「快」+ 角色按下表切换。
> 截图后存到本目录 `docs/screenshots/`,命名严格按下表。

| # | 文件名 | 路径 | 角色 | 操作步骤 |
|---|---|---|---|---|
| 01 | `01-workbench-superadmin.png` | `/b/workbench` | 超管 | 登录后默认页,6 卡片完整 |
| 02 | `02-invite-modal.png` | `/b/subaccount` → 点「邀请」 | 超管 | 弹窗 + 已生成的邀请链接 + 两个按钮 |
| 03 | `03-invite-accept.png` | `/invite?token=demo-invite-token-001` | (无登录) | 邀请接受表单页 |
| 04 | `04-csv-import-progress.png` | `/b/device` → 批量入库 → 第 3 步预览 | 超管 | 显示「预计入库 100 条,2 条疑似重复」 |
| 05 | `05-task-center.png` | `/b/task` | 超管 | 任务列表 — 含 running + success + failed + expired |
| 06 | `06-unmask-modal.png` | 客户详情 → 点「显示完整」 | 超管 | unmask 弹窗 + 警告条 |
| 07 | `07-unmask-success-with-countdown.png` | 提交 unmask 后 | 超管 | 明文 + ⏱ XXs 倒计时 |
| 08 | `08-31day-limit.png` | 客户详情 → 健康数据 Tab | 超管 | RangePicker 展开 + 60 天位置灰色不可选 + 红字提示 |
| 09 | `09-async-export-progress.png` | `/b/task` 提交导出后约 5s | 超管 | 看到刚刚提交的任务在 running 状态 |
| 10 | `10-report-detail.png` | `/b/report/rpt_cust_0001_0` | 超管 | Banner + 5 指标 + 健康免责底部 |
| 11 | `11-audit-trace-chain.png` | `/b/audit` → 一键演示串联 | 超管 | 3 条 demo-trace-001 同链记录 + 展开 JSON Diff 一行 |
| 12 | `12-cross-org-blocked.png` | demo-tools 注入越权 → 自动跳审计 | 超管 | Toast 提示 + 列表过滤到拦截记录 |
| 13 | `13-role-switch-admin.png` | demo-tools 切到管理员 | 管理员 | 左侧菜单少了「操作日志」「机构设置」 |
| 14 | `14-role-switch-viewer.png` | demo-tools 切到查询员 | 查询员 | 客户列表只剩 5 个 + 菜单只剩 6 项 |
| 15 | `15-mfa-totp-input.png` | demo-tools 开 MFA → 退出 → 重新登录 | (登录页) | TOTP 输入框出现 |
