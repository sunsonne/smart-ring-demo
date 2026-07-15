/**
 * pages/report/list — 报告列表(段4 路径2-Case2.3)
 */
import { reportService } from '../../../services/report/reportService'
import type { Report } from '../../../services/types'

const SCENARIO_TAG: Record<string, { text: string; cls: string }> = {
  NORMAL: { text: '正常', cls: 'tag-normal' },
  SLEEP: { text: '睡眠', cls: 'tag-sleep' },
  EXERCISE: { text: '运动', cls: 'tag-exercise' },
  ABNORMAL: { text: '关注', cls: 'tag-abnormal' },
}

Page({
  data: {
    items: [] as Array<Report & { tag: { text: string; cls: string } }>,
    loading: true,
  },

  async onShow() {
    const resp = await reportService.list()
    const items = (resp.data?.items ?? []).map((r) => ({
      ...r,
      tag: SCENARIO_TAG[r.scenario] ?? SCENARIO_TAG.NORMAL,
    }))
    this.setData({ items, loading: false })
  },

  onItem(e: WechatMiniprogram.BaseEvent) {
    const id = e.currentTarget.dataset.id as string
    wx.navigateTo({ url: `/pages/report/detail/index?id=${id}` })
  },
})
