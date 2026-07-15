/**
 * pages/report/share — 分享长图(段4 路径2-Case2.6)
 * Canvas 2D 生成长图并预览
 */
import { reportService } from '../../../services/report/reportService'
import type { ReportDetail } from '../../../services/types'

Page({
  data: {
    loading: true,
    imgPath: '',
    report: null as ReportDetail | null,
  },

  async onLoad(query: Record<string, string>) {
    const id = query.id
    if (!id) {
      wx.navigateBack()
      return
    }
    const resp = await reportService.detail(id)
    if (!resp.data) {
      wx.showToast({ title: '加载失败', icon: 'none' })
      return
    }
    this.setData({ report: resp.data })
    setTimeout(() => this.drawShareCanvas(resp.data!), 50)
  },

  drawShareCanvas(report: ReportDetail) {
    const query = wx.createSelectorQuery().in(this)
    query.select('#share-canvas').fields({ node: true, size: true }).exec((res) => {
      const canvas = res[0]?.node
      if (!canvas) return
      const ctx = canvas.getContext('2d') as any
      const dpr = wx.getSystemInfoSync().pixelRatio
      const W = 600
      const H = 900
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.scale(dpr, dpr)

      // 背景
      const grad = ctx.createLinearGradient(0, 0, 0, H)
      grad.addColorStop(0, '#e0e9ff')
      grad.addColorStop(1, '#ffffff')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)

      // 标题
      ctx.fillStyle = '#1f2937'
      ctx.font = 'bold 36px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('💍 智能戒指 · 健康参考', W / 2, 80)

      ctx.font = '18px sans-serif'
      ctx.fillStyle = '#6b7280'
      ctx.fillText(report.reportDate, W / 2, 110)

      // 指标卡
      const drawMetric = (x: number, y: number, label: string, value: string) => {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(x, y, 250, 100)
        ctx.fillStyle = '#0052d9'
        ctx.font = 'bold 40px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(value, x + 125, y + 55)
        ctx.fillStyle = '#6b7280'
        ctx.font = '16px sans-serif'
        ctx.fillText(label, x + 125, y + 80)
      }
      drawMetric(40, 160, '静息心率 bpm', `${report.hr.resting}`)
      drawMetric(310, 160, '平均血氧 %', `${report.spo2.avg}`)
      drawMetric(40, 290, '睡眠时长', `${(report.sleep.totalMin / 60).toFixed(1)}h`)
      drawMetric(310, 290, '步数', `${report.motion.steps}`)

      // 解读
      ctx.fillStyle = '#1f2937'
      ctx.font = '20px sans-serif'
      ctx.textAlign = 'left'
      const wrap = (text: string, x: number, y: number, maxW: number, lh: number): number => {
        const chars = Array.from(text)
        let line = ''
        let yy = y
        for (const c of chars) {
          const test = line + c
          if (ctx.measureText(test).width > maxW) {
            ctx.fillText(line, x, yy)
            line = c
            yy += lh
          } else {
            line = test
          }
        }
        if (line) ctx.fillText(line, x, yy)
        return yy + lh
      }
      let yPos = wrap(report.interpretation, 40, 450, 520, 32)

      // 底部免责
      ctx.fillStyle = '#909399'
      ctx.font = '14px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('本报告仅供健康参考,不构成医疗诊断或治疗建议', W / 2, H - 60)
      ctx.fillText('— 智能戒指 健康参考 —', W / 2, H - 30)

      // 导出
      wx.canvasToTempFilePath({
        canvas,
        success: (r) => this.setData({ imgPath: r.tempFilePath, loading: false }),
        fail: (e) => {
          console.error('canvas export failed', e)
          this.setData({ loading: false })
        },
      })
    })
  },

  onSaveImg() {
    if (!this.data.imgPath) return
    wx.saveImageToPhotosAlbum({
      filePath: this.data.imgPath,
      success: () => wx.showToast({ title: '已保存到相册', icon: 'success' }),
      fail: () => wx.showToast({ title: '保存失败,请授权相册', icon: 'none' }),
    })
  },

  onShareAppMessage() {
    return {
      title: '我的健康报告',
      path: '/pages/launch/index',
      imageUrl: this.data.imgPath || undefined,
    }
  },
})
