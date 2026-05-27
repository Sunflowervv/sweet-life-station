const dbModule = require('../../utils/db')

Page({
  data: {
    countdowns: [],
    showAdd: false,
    name: '',
    targetDate: '',
    icon: '🎯',
    iconList: ['🎯', '🎂', '💍', '🎄', '🎉', '✈️', '🎓', '💕', '🏠', '💪', '📅', '🎁'],
    minDate: ''
  },

  onLoad() {
    const today = new Date()
    const minDate = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0')
    this.setData({ minDate })
  },

  onShow() {
    this.loadCountdowns()
  },

  toggleAdd() {
    this.setData({ showAdd: !this.data.showAdd })
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value })
  },

  onDateChange(e) {
    this.setData({ targetDate: e.detail.value })
  },

  selectIcon(e) {
    this.setData({ icon: e.currentTarget.dataset.icon })
  },

  async addCountdown() {
    const { name, targetDate, icon } = this.data
    if (!name) {
      wx.showToast({ title: '请输入名称', icon: 'none' })
      return
    }
    if (!targetDate) {
      wx.showToast({ title: '请选择目标日期', icon: 'none' })
      return
    }

    try {
      wx.showLoading({ title: '保存中...' })
      await dbModule.addRecord('countdowns', { name, targetDate, icon })
      wx.showToast({ title: '已添加', icon: 'success' })
      this.setData({ name: '', targetDate: '', icon: '🎯', showAdd: false })
      this.loadCountdowns()
    } catch (err) {
      console.error('添加倒计时失败', err)
      wx.showToast({ title: '添加失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  async loadCountdowns() {
    try {
      const res = await dbModule.getRecords('countdowns', { orderBy: 'targetDate', order: 'asc', limit: 100 })
      const countdowns = (res.data || []).map(item => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const target = new Date(item.targetDate)
        target.setHours(0, 0, 0, 0)
        const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24))
        return { ...item, daysLeft: diff, isPast: diff < 0, isToday: diff === 0 }
      })
      const upcoming = countdowns.filter(c => !c.isPast)
      const past = countdowns.filter(c => c.isPast)
      this.setData({ countdowns: [...upcoming, ...past] })
    } catch (err) {
      console.error('加载倒计时失败', err)
    }
  },

  async deleteCountdown(e) {
    const id = e.currentTarget.dataset.id
    try {
      const res = await wx.showModal({ title: '确认删除', content: '删除后不可恢复' })
      if (res.confirm) {
        await dbModule.removeRecord('countdowns', id)
        wx.showToast({ title: '已删除', icon: 'success' })
        this.loadCountdowns()
      }
    } catch (err) {
      console.error('删除失败', err)
    }
  },

  onShareAppMessage() {
    return {
      title: '小甜生活站 - 倒计时',
      path: '/pages/countdown/countdown'
    }
  },

  onShareTimeline() {
    return {
      title: '小甜生活站 - 倒计时'
    }
  }
})
