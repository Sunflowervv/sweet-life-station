const { getToday } = require('../../utils/util')

const TIP_POOL = [
  '功德 +1',
  '烦恼 -1',
  '无忧 +1',
  '好运 +1',
  '焦虑 -1',
  '财富 +888',
  '水逆退散',
  '头发 +1',
  '情绪稳定 +1',
  '福报 +1'
]

Page({
  data: {
    totalCount: 0,
    todayCount: 0,
    tapping: false,
    haloShow: false,
    tips: [],
    audioOn: true
  },

  audioCtx: null,
  tipIndex: 0,
  pendingCount: 0,
  saveTimer: null,

  onLoad() {
    this.audioCtx = wx.createInnerAudioContext()
    this.audioCtx.src = 'https://example.com/muyu.mp3'
    this.loadStats()
    const audioOn = wx.getStorageSync('muyu_audio_on')
    if (audioOn === '' || audioOn === undefined) {
      wx.setStorageSync('muyu_audio_on', true)
    }
    this.setData({ audioOn: wx.getStorageSync('muyu_audio_on') })
  },

  onUnload() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
      this.flushPendingCount()
    }
    if (this.audioCtx) {
      this.audioCtx.destroy()
    }
  },

  onHide() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
      this.flushPendingCount()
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

    if (this.data.audioOn && this.audioCtx) {
      this.audioCtx.stop()
      this.audioCtx.play()
    }

    const tipText = TIP_POOL[Math.floor(Math.random() * TIP_POOL.length)]
    const isGold = Math.random() < 0.25
    const dir = Math.random() < 0.5 ? 'left' : 'right'
    const tipId = this.tipIndex++
    const tips = this.data.tips.concat([{ id: tipId, text: tipText, show: true, gold: isGold, dir: dir }])
    this.setData({ tapping: true, tips, haloShow: true })

    setTimeout(() => { this.setData({ tapping: false }) }, 150)
    setTimeout(() => { this.setData({ haloShow: false }) }, 800)

    setTimeout(() => {
      const currentTips = this.data.tips.filter(t => t.id !== tipId)
      this.setData({ tips: currentTips })
    }, 1400)

    this.pendingCount++
    const newTodayCount = this.data.todayCount + 1
    const newTotalCount = this.data.totalCount + 1
    this.setData({ todayCount: newTodayCount, totalCount: newTotalCount })

    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
    }
    this.saveTimer = setTimeout(() => {
      this.flushPendingCount()
    }, 2500)
  },

  flushPendingCount() {
    if (this.pendingCount <= 0) return

    const today = getToday()
    let todayData = wx.getStorageSync('muyu_today') || {}
    let storedTodayCount = 0
    if (todayData.date === today) {
      storedTodayCount = todayData.count || 0
    }
    todayData = { date: today, count: storedTodayCount + this.pendingCount }
    const storedTotal = wx.getStorageSync('muyu_total') || 0

    wx.setStorageSync('muyu_today', todayData)
    wx.setStorageSync('muyu_total', storedTotal + this.pendingCount)

    this.pendingCount = 0
    this.saveTimer = null
  },

  toggleAudio() {
    const audioOn = !this.data.audioOn
    this.setData({ audioOn })
    wx.setStorageSync('muyu_audio_on', audioOn)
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
