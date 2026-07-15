/**
 * pages/static/policy — 协议占位页(隐私 / 用户 / 未成年人专项)
 * 生产工程应换成 COS 静态托管 H5
 */
const TEXTS = {
  privacy: {
    title: '隐私政策',
    body: `本《隐私政策》仅为 Demo 占位内容,不构成正式法律文件。
正式版本由法务团队(T4)在 M0 节点交付。

一、我们收集哪些信息
1. 微信账号:微信 openId / unionId / 昵称 / 头像
2. 健康数据:心率、血氧、体温、睡眠时段、体动 — 需您单独同意
3. 设备信息:戒指 SN、电量、连接状态、固件版本
4. 联系方式(可选):手机号

二、信息用途
1. 提供健康参考服务
2. 客户支持
3. 改进产品体验

三、您的权利
您随时可在「设置 → 隐私设置」中:查询 / 更正 / 删除 / 导出 / 撤回。

四、跨境传输
本应用所有数据存储于中国大陆,不进行跨境传输。`,
  },
  user: {
    title: '用户协议',
    body: `本《用户协议》仅为 Demo 占位内容。

服务条款、争议解决、违规处理等条款由法务团队提供正式版本。`,
  },
  minor: {
    title: '未成年人专项条款',
    body: `若被监护人为未满 14 周岁的未成年人,监护人应作为账户的实际同意方,代为完成所有授权与同意操作。

监护人责任:
1. 完成监护人身份验证(姓名 + 手机号 + 短信验证码)
2. 单独勾选同意收集未成年人健康数据
3. 监护人可随时为被监护人执行撤回 / 导出 / 删除操作

本应用不得自动向未成年人推送任何形式的广告或商业信息。`,
  },
}

Page({
  data: { title: '', body: '' },
  onLoad(query: Record<string, string>) {
    const t = (query.type ?? 'privacy') as keyof typeof TEXTS
    const cfg = TEXTS[t] ?? TEXTS.privacy
    wx.setNavigationBarTitle({ title: cfg.title })
    this.setData({ title: cfg.title, body: cfg.body })
  },
})
