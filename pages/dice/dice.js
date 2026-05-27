Page({
  data: {
    diceType: 6,
    result: '?',
    rolling: false,
    rollingNumber: 1,
    historyList: []
  },

  rollTimer: null,
  shakeEnabled: false,

  onLoad() {
    this.loadHistory()
  },

  onShow() {
    this.shakeEnabled = true
    wx.startAccelerometer()
    wx.onAccelerometerChange((res) => {
      if (!this.shakeEnabled) return
      const force = Math.abs(res.x) + Math.abs(res.y) + Math.abs(res.z)
      if (force > 20 && !this.data.rolling) {
        this.rollDice()
      }
    })
  },

  onHide() {
    this.shakeEnabled = false
    wx.stopAccelerometer()
  },

  onUnload() {
    this.shakeEnabled = false
    wx.stopAccelerometer()
    if (this.rollTimer) {
      clearInterval(this.rollTimer)
    }
  },

  loadHistory() {
    const history = wx.getStorageSync('dice_history') || []
    this.setData({ historyList: history.slice(0, 20) })
  },

  setDiceType(e) {
    const type = Number(e.currentTarget.dataset.type)
    this.setData({ diceType: type, result: '?' })
  },

  rollDice() {
    if (this.data.rolling) return

    wx.vibrateShort({ type: 'medium' })

    this.setData({ rolling: true })

    let count = 0
    const maxCount = 12
    this.rollTimer = setInterval(() => {
      const randomNum = Math.floor(Math.random() * this.data.diceType) + 1
      this.setData({ rollingNumber: randomNum })
      count++
      if (count >= maxCount) {
        clearInterval(this.rollTimer)
        const finalResult = Math.floor(Math.random() * this.data.diceType) + 1
        this.setData({
          rolling: false,
          result: finalResult
        })
        this.saveToHistory(finalResult)
      }
    }, 50)
  },

  saveToHistory(result) {
    const now = new Date()
    const timeStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')
    const record = {
      type: this.data.diceType,
      result: result,
      time: timeStr
    }
    const history = wx.getStorageSync('dice_history') || []
    history.unshift(record)
    if (history.length > 50) history.pop()
    wx.setStorageSync('dice_history', history)
    this.setData({ historyList: history.slice(0, 20) })
  },

  clearHistory() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有掷骰记录吗？',
      confirmColor: '#FFB850',
      success: (res) => {
        if (res.confirm) {
          wx.setStorageSync('dice_history', [])
          this.setData({ historyList: [] })
        }
      }
    })
  },

  onShareAppMessage() {
    return {
      title: '小甜生活站 - 随机骰子',
      path: '/pages/dice/dice'
    }
  },

  onShareTimeline() {
    return {
      title: '小甜生活站 - 随机骰子'
    }
  }
})
