/**
 * pages/report/detail — 报告详情(段4 路径2-Case2.4/2.5/2.6/2.7)
 * 图表用 Canvas 2D 绘制 — 心率折线 + 睡眠堆叠柱
 */
import { reportService } from '../../../services/report/reportService'
import { fmtMinutes } from '../../../utils/format'
import type { ReportDetail } from '../../../services/types'

Page({
  data: {
    loading: true,
    report: null as ReportDetail | null,
    sleepRatio: { deep: 0, light: 0, rem: 0, awake: 0 },
    isAbnormal: false,
    sleepTotalFmt: '',
  },

  async onLoad(query: Record<string, string>) {
    const id = query.id
    if (!id) {
      wx.showToast({ title: '参数错误', icon: 'none' })
      wx.navigateBack()
      return
    }
    const resp = await reportService.detail(id)
    if (resp.code !== 0 || !resp.data) {
      wx.showToast({ title: resp.msg, icon: 'none' })
      return
    }
    const report = resp.data
    const total = report.sleep.totalMin || 1
    this.setData({
      loading: false,
      report,
      isAbnormal: report.scenario === 'ABNORMAL',
      sleepTotalFmt: fmtMinutes(report.sleep.totalMin),
      sleepRatio: {
        deep: (report.sleep.deepMin / total) * 100,
        light: (report.sleep.lightMin / total) * 100,
        rem: (report.sleep.remMin / total) * 100,
        awake: (report.sleep.awakeMin / total) * 100,
      },
    })
    // 异步绘制图表
    setTimeout(() => this.drawHrChart(report), 30)
  },

  drawHrChart(report: ReportDetail) {
    const query = wx.createSelectorQuery().in(this)
    query.select('#hr-canvas').fields({ node: true, size: true }).exec((res) => {
      const canvas = res[0]?.node
      if (!canvas) return
      const ctx = canvas.getContext('2d') as any
      const dpr = wx.getSystemInfoSync().pixelRatio
      const w = res[0].width * dpr
      const h = res[0].height * dpr
      canvas.width = w
      canvas.height = h
      ctx.scale(dpr, dpr)
      const cw = res[0].width
      const ch = res[0].height
      const padL = 8, padR = 8, padT = 16, padB = 24

      const data = report.hr.series
      const max = Math.max(...data.map((p) => p.value)) + 5
      const min = Math.max(0, Math.min(...data.map((p) => p.value)) - 5)
      const xs = (i: number) => padL + (i / (data.length - 1)) * (cw - padL - padR)
      const ys = (v: number) => padT + (1 - (v - min) / (max - min)) * (ch - padT - padB)

      // 网格
      ctx.strokeStyle = '#f3f4f6'
      ctx.lineWidth = 1
      for (let g = 0; g <= 3; g++) {
        const y = padT + (g / 3) * (ch - padT - padB)
        ctx.beginPath()
        ctx.moveTo(padL, y)
        ctx.lineTo(cw - padR, y)
        ctx.stroke()
      }
      // 折线
      ctx.strokeStyle = '#0052d9'
      ctx.lineWidth = 2
      ctx.beginPath()
      data.forEach((p, i) => {
        const x = xs(i)
        const y = ys(p.value)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()
      // 区域填充
      ctx.lineTo(xs(data.length - 1), ch - padB)
      ctx.lineTo(xs(0), ch - padB)
      ctx.closePath()
      ctx.fillStyle = 'rgba(0, 82, 217, 0.08)'
      ctx.fill()
      // x 轴标签
      ctx.fillStyle = '#909399'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'center'
      ;[0, 6, 12, 18, 23].forEach((h) => {
        ctx.fillText(`${h}时`, xs(h), ch - 4)
      })
    })
  },

  async onPdfDownload() {
    if (!this.data.report) return
    wx.showLoading({ title: '获取下载链接...' })
    const resp = await reportService.pdfUrl(this.data.report.reportId)
    wx.hideLoading()
    if (resp.code !== 0 || !resp.data?.url) {
      wx.showToast({ title: '下载链接获取失败', icon: 'none' })
      return
    }
    // 真机演示:本 Demo 用 URL 不真实可达 → 直接演示效果即可
    wx.showModal({
      title: 'PDF 已就绪',
      content: `预签名下载链接(5 分钟有效):\n${resp.data.url}\n\n演示版本不真实下载,生产工程会通过 wx.downloadFile + wx.openDocument 调起原生预览。`,
      showCancel: false,
    })
  },

  onShareTap() {
    if (!this.data.report) return
    wx.navigateTo({ url: `/pages/report/share/index?id=${this.data.report.reportId}` })
  },

  // 微信原生分享
  onShareAppMessage() {
    return {
      title: '我的健康报告 · 智能戒指',
      path: '/pages/launch/index',
    }
  },
})
