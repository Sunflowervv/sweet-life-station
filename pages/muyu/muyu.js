const { getToday } = require('../../utils/util')

const TIP_POOL = [
  '［好运 +1］',
  '［焦虑 -1］',
  '［功德 +1］',
  '［财富 +888］',
  '［脂肪 -100g］',
  '［水逆退散］',
  '［头发 +1］',
  '［情绪稳定 +1］'
]

Page({
  data: {
    totalCount: 0,
    todayCount: 0,
    tapping: false,
    tips: [],
    tipPool: TIP_POOL
  },

  audioCtx: null,
  tipIndex: 0,

  onLoad() {
    this.audioCtx = wx.createInnerAudioContext()
    this.audioCtx.src = 'https://example.com/muyu.mp3'
    this.loadStats()
  },

  onUnload() {
    if (this.audioCtx) {
      this.audioCtx.destroy()
    }
  },

  loadStats() {
    const total = wx.getStorageSync('muyu_total') || 0
    const today = getToday()
    const todayData = wx.getStorageSync('muyu_today') || {}
    let todayCount = 0
    if (todayData.date === today) {
      todayCount = todayData.count || 0
    }
    this.setData({ totalCount: total, todayCount: todayCount })
  },

  tapMuyu() {
    wx.vibrateShort({ type: 'light' })

    if (this.audioCtx) {
      this.audioCtx.stop()
      this.audioCtx.play()
    }

    const tipText = TIP_POOL[Math.floor(Math.random() * TIP_POOL.length)]
    const tipId = this.tipIndex++
    const tips = this.data.tips.concat([{ id: tipId, text: tipText, show: true }])
    this.setData({ tapping: true, tips })

    setTimeout(() => {
      this.setData({ tapping: false })
    }, 300)

    setTimeout(() => {
      const currentTips = this.data.tips.filter(t => t.id !== tipId)
      this.setData({ tips: currentTips })
    }, 1200)

    const today = getToday()
    let todayData = wx.getStorageSync('muyu_today') || {}
    let todayCount = 0
    if (todayData.date === today) {
      todayCount = (todayData.count || 0) + 1
    } else {
      todayCount = 1
    }
    todayData = { date: today, count: todayCount }
    const totalCount = this.data.totalCount + 1

    wx.setStorageSync('muyu_today', todayData)
    wx.setStorageSync('muyu_total', totalCount)

    this.setData({ totalCount, todayCount })
  },

  onShareAppMessage() {
    return {
      title: '小甜生活站 - 电子木鱼',
      path: '/pages/muyu/muyu'
    }
  },

  onShareTimeline() {
    return {
      title: '小甜生活站 - 电子木鱼'
    }
  }
})
