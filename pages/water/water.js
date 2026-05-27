const { getToday } = require('../../utils/util')

Page({
  data: {
    todayAmount: 0,
    dailyGoal: 2000,
    cupSize: 250,
    waterPercent: 0,
    reached: false,
    historyList: []
  },

  onLoad() {
    this.loadSettings()
    this.loadTodayData()
    this.loadHistory()
  },

  onShow() {
    this.loadTodayData()
    this.loadHistory()
  },

  loadSettings() {
    const settings = wx.getStorageSync('water_settings') || {}
    this.setData({
      dailyGoal: settings.dailyGoal || 2000,
      cupSize: settings.cupSize || 250
    })
  },

  saveSettings() {
    wx.setStorageSync('water_settings', {
      dailyGoal: this.data.dailyGoal,
      cupSize: this.data.cupSize
    })
  },

  loadTodayData() {
    const today = getToday()
    const allData = wx.getStorageSync('water_records') || {}
    const todayData = allData[today] || 0
    const percent = this.data.dailyGoal > 0 ? Math.min(Math.round(todayData / this.data.dailyGoal * 100), 100) : 0
    const reached = todayData >= this.data.dailyGoal
    this.setData({
      todayAmount: todayData,
      waterPercent: percent,
      reached
    })
  },

  loadHistory() {
    const allData = wx.getStorageSync('water_records') || {}
    const dates = Object.keys(allData).sort().reverse().slice(0, 7)
    const historyList = dates.map(date => {
      const amount = allData[date] || 0
      const percent = this.data.dailyGoal > 0 ? Math.min(Math.round(amount / this.data.dailyGoal * 100), 100) : 0
      return {
        date: date.slice(5),
        amount,
        percent,
        reached: amount >= this.data.dailyGoal
      }
    })
    this.setData({ historyList })
  },

  drinkWater() {
    wx.vibrateShort({ type: 'light' })
    const today = getToday()
    const allData = wx.getStorageSync('water_records') || {}
    const current = allData[today] || 0
    const newAmount = current + this.data.cupSize
    allData[today] = newAmount
    wx.setStorageSync('water_records', allData)
    this.loadTodayData()
    this.loadHistory()
  },

  decreaseCup() {
    const cupSize = Math.max(50, this.data.cupSize - 50)
    this.setData({ cupSize })
    this.saveSettings()
  },

  increaseCup() {
    const cupSize = Math.min(1000, this.data.cupSize + 50)
    this.setData({ cupSize })
    this.saveSettings()
  },

  decreaseGoal() {
    const dailyGoal = Math.max(500, this.data.dailyGoal - 250)
    this.setData({ dailyGoal })
    this.saveSettings()
    this.loadTodayData()
    this.loadHistory()
  },

  increaseGoal() {
    const dailyGoal = Math.min(5000, this.data.dailyGoal + 250)
    this.setData({ dailyGoal })
    this.saveSettings()
    this.loadTodayData()
    this.loadHistory()
  },

  onShareAppMessage() {
    return {
      title: '小甜生活站 - 喝水打卡',
      path: '/pages/water/water'
    }
  },

  onShareTimeline() {
    return {
      title: '小甜生活站 - 喝水打卡'
    }
  }
})
