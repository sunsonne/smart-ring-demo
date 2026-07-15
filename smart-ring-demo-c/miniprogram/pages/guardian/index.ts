/**
 * pages/guardian — 监护人同意(段4 路径3)
 * 触发:profile.isMinor && !guardianConsentAt
 * 短信验证码固定 `123456`
 */
import { guardianService } from '../../services/account/guardianService'
import { DemoConfig } from '../../config/demo-config'
import { PolicyLinks } from '../../config/policy'

const RELATIONS = [
  { value: 'father', label: '父' },
  { value: 'mother', label: '母' },
  { value: 'legal', label: '法定监护人' },
  { value: 'other', label: '其他' },
]

Page({
  data: {
    birthYearMonth: '2015-03',
    guardianName: '',
    relation: 'father',
    relationLabel: '父',
    relations: RELATIONS,
    relationIndex: 0,
    guardianPhone: '',
    smsCode: '',
    healthConsent: false,
    cooldown: 0,
    smsSending: false,
    submitting: false,
  },

  _cooldownTimer: 0,

  onUnload() {
    if (this._cooldownTimer) clearInterval(this._cooldownTimer)
  },

  onBirthChange(e: WechatMiniprogram.PickerChange) {
    this.setData({ birthYearMonth: e.detail.value as string })
  },

  onRelationChange(e: WechatMiniprogram.PickerChange) {
    const idx = Number(e.detail.value)
    this.setData({
      relationIndex: idx,
      relation: RELATIONS[idx].value,
      relationLabel: RELATIONS[idx].label,
    })
  },

  onNameInput(e: WechatMiniprogram.Input) {
    this.setData({ guardianName: e.detail.value })
  },

  onPhoneInput(e: WechatMiniprogram.Input) {
    this.setData({ guardianPhone: e.detail.value })
  },

  onCodeInput(e: WechatMiniprogram.Input) {
    this.setData({ smsCode: e.detail.value })
  },

  toggleHealth() {
    this.setData({ healthConsent: !this.data.healthConsent })
  },

  async sendSms() {
    if (this.data.cooldown > 0 || this.data.smsSending) return
    if (!/^1[3-9]\d{9}$/.test(this.data.guardianPhone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    this.setData({ smsSending: true })
    const resp = await guardianService.sendSms(this.data.guardianPhone)
    this.setData({ smsSending: false })
    if (resp.code !== 0) {
      wx.showToast({ title: resp.msg, icon: 'none' })
      return
    }
    wx.showToast({
      title: `验证码已发(Demo: ${DemoConfig.guardianSmsCode})`,
      icon: 'none',
      duration: 2500,
    })
    this.startCooldown()
  },

  startCooldown() {
    this.setData({ cooldown: DemoConfig.guardianSmsCooldownSec })
    this._cooldownTimer = setInterval(() => {
      const next = this.data.cooldown - 1
      if (next <= 0) {
        clearInterval(this._cooldownTimer)
        this.setData({ cooldown: 0 })
      } else {
        this.setData({ cooldown: next })
      }
    }, 1000) as unknown as number
  },

  async onSubmit() {
    if (this.data.submitting) return
    const { birthYearMonth, guardianName, relation, guardianPhone, smsCode, healthConsent } = this.data
    if (!guardianName || !guardianPhone || !smsCode || !healthConsent) {
      wx.showToast({ title: '请补全所有信息并勾选同意', icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    const resp = await guardianService.consent({
      birthYearMonth,
      guardianName,
      relation: relation as any,
      guardianPhone,
      smsCode,
      healthConsent: true,
    })
    this.setData({ submitting: false })
    if (resp.code !== 0) {
      wx.showToast({ title: resp.msg, icon: 'none' })
      return
    }
    wx.showToast({ title: '已完成监护人同意', icon: 'success' })
    setTimeout(() => wx.reLaunch({ url: '/pages/home/index' }), 800)
  },

  openMinorPolicy() {
    wx.navigateTo({ url: PolicyLinks.minor })
  },
})
