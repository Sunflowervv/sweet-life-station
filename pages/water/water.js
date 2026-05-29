const { getToday } = require('../../utils/util')

const TIP_POOL_EARLY = [
  '吨吨吨... 唤醒身体啦 🌿',
  '给细胞洗个澡吧 ✨',
  '水润少女今日营业 🥤',
  '咕嘟咕嘟，变美第一步 🍓'
]

const TIP_POOL_MID = [
  '皮肤正在变透亮哦 💧',
  '今天也是水灵灵的女孩 🌸',
  '保持水分，活力满格 ⚡',
  '认真生活的你超迷人 🍯'
]

const TIP_POOL_LATE = [
  '马上就要达成目标啦，加油 🏆',
  '今天的饮水任务完成得超棒 🎈',
  '水分充足，疲劳退散 💤'
]

const TIP_POOL_DONE = [
  '满分！今日已是一颗饱满多汁的水蜜桃 🍑',
  '终极水润达成！吹爆你的自律力 ✨'
]

Page({
  data: {
    todayAmount: 0,
    dailyGoal: 2000,
    cupSize: 250,
    waterPercent: 0,
    reached: false,
    historyList: [],
    tips: [],
    statusClass: 'dry',
    statusText: '脱水干瘪 🌵',
    isBadgePop: false
  },

  tipIndex: 0,
  lastStatusClass: '',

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

  updateStatus(percent) {
    let statusClass = ''
    let statusText = ''

    if (percent <= 25) {
      statusClass = 'dry'
      statusText = '脱水干瘪 🌵'
    } else if (percent <= 60) {
      statusClass = 'watering'
      statusText = '正在注水 🐳'
    } else if (percent < 100) {
      statusClass = 'hydrated'
      statusText = '水光少女 🌸'
    } else {
      statusClass = 'perfect'
      statusText = '多汁蜜桃 🍑'
    }

    const isBadgePop = statusClass !== this.lastStatusClass
    this.lastStatusClass = statusClass

    this.setData({
      statusClass,
      statusText,
      isBadgePop
    })

    if (isBadgePop) {
      setTimeout(() => {
        this.setData({ isBadgePop: false })
      }, 400)
    }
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
    this.updateStatus(percent)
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

  getTipText(percent) {
    let pool
    if (percent >= 100) {
      pool = TIP_POOL_DONE
    } else if (percent >= 71) {
      pool = TIP_POOL_LATE
    } else if (percent >= 31) {
      pool = TIP_POOL_MID
    } else {
      pool = TIP_POOL_EARLY
    }
    return pool[Math.floor(Math.random() * pool.length)]
  },

  drinkWater() {
    wx.vibrateShort({ type: 'light' })

    const today = getToday()
    const allData = wx.getStorageSync('water_records') || {}
    const current = allData[today] || 0
    const newAmount = current + this.data.cupSize
    allData[today] = newAmount
    wx.setStorageSync('water_records', allData)

    this._triggerPetAction('water')

    const newPercent = this.data.dailyGoal > 0 ? Math.min(Math.round(newAmount / this.data.dailyGoal * 100), 100) : 0
    const tipText = this.getTipText(newPercent)
    const isMint = Math.random() < 0.4
    const dir = Math.random() < 0.5 ? 'left' : 'right'
    const tipId = this.tipIndex++

    const tips = this.data.tips.concat([{
      id: tipId,
      text: tipText,
      show: true,
      mint: isMint,
      dir: dir
    }])

    this.setData({ tips })

    setTimeout(() => {
      const currentTips = this.data.tips.filter(t => t.id !== tipId)
      this.setData({ tips: currentTips })
    }, 2100)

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

  _triggerPetAction(action) {
    const pet = this.selectComponent('#globalPet')
    if (pet && pet.onWaterAction) pet.onWaterAction()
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
