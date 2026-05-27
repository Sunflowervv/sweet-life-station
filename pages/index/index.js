const { getToday } = require('../../utils/util')
const dbModule = require('../../utils/db')
const growth = require('../../utils/growth')

const MUYU_TIPS = ['功德 +1', '好运 +1', '焦虑 -1', '财富 +888', '脂肪 -100g', '水逆退散', '头发 +1', '情绪稳定 +1']

Page({
  data: {
    today: '',
    greetingText: '',
    weightRecorded: false,
    latestWeight: '',
    weightTrend: '',
    weightTrendType: '',
    weightDiff: '',
    todayFundTotal: 0,
    fundRecorded: false,
    nearestCountdown: null,
    hasCountdown: false,
    habitTotal: 0,
    habitCompleted: 0,
    hasHabits: false,
    todayHabits: [],
    loading: true,
    muyuAnim: false,
    waterAnim: false,
    muyuTips: [],
    waterTips: [],
    muyuTipIdx: 0,
    waterTipIdx: 0,
    levelInfo: { level: 1, title: '初来乍到', plant: '🌱', progress: 0, currentExp: 0, nextExp: 30 },
    newAchievements: [],
    showAchievementPopup: false
  },

  _debounceTimers: {},

  onShow() {
    const today = getToday()
    this.setData({ today, greetingText: this._getGreeting() })
    this._loadLevelInfo()
    this.loadDashboard()
    this._checkNewAchievements()
  },

  onHide() {
    this._flushDebounce('water')
    this._flushDebounce('muyu')
  },

  onUnload() {
    this._flushDebounce('water')
    this._flushDebounce('muyu')
  },

  _getGreeting() {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 11) return '早上好！今天也是认真生活的一天 🌿'
    if (hour >= 11 && hour < 17) return '下午好，记得喝杯水休息一下哦 ✨'
    return '忙碌了一天，今晚要早点睡觉呀 🌙'
  },

  _debounce(key, fn, delay) {
    if (this._debounceTimers[key]) {
      clearTimeout(this._debounceTimers[key])
    }
    fn()
    this._debounceTimers[key] = setTimeout(() => {
      this._flushDebounce(key)
    }, delay)
  },

  _flushDebounce(key) {
    if (this._debounceTimers[key]) {
      clearTimeout(this._debounceTimers[key])
      this._debounceTimers[key] = null
    }
  },

  async loadDashboard() {
    try {
      await Promise.all([
        this.loadWeightSummary(),
        this.loadFundSummary(),
        this.loadCountdownSummary(),
        this.loadHabitSummary()
      ])
    } catch (err) {
      console.error('加载仪表盘失败', err)
    } finally {
      this.setData({ loading: false })
    }
  },

  async loadWeightSummary() {
    try {
      const today = getToday()
      const allRes = await dbModule.getRecords('weights', { orderBy: 'date', order: 'desc', limit: 100 })
      const allRecords = allRes.data || []

      const todayRecord = allRecords.find(r => r.date === today)

      if (todayRecord) {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const yesterdayStr = yesterday.getFullYear() + '-' +
          String(yesterday.getMonth() + 1).padStart(2, '0') + '-' +
          String(yesterday.getDate()).padStart(2, '0')
        const yesterdayRecord = allRecords.find(r => r.date === yesterdayStr)
        if (yesterdayRecord) {
          const diff = (todayRecord.weight - yesterdayRecord.weight).toFixed(1)
          if (diff > 0) {
            this.setData({
              weightRecorded: true,
              latestWeight: todayRecord.weight + ' kg',
              weightTrend: '较昨日 +' + diff + 'kg',
              weightTrendType: 'up',
              weightDiff: '↑ ' + diff + ' kg'
            })
          } else if (diff < 0) {
            this.setData({
              weightRecorded: true,
              latestWeight: todayRecord.weight + ' kg',
              weightTrend: '较昨日 ' + diff + 'kg',
              weightTrendType: 'down',
              weightDiff: '↓ ' + Math.abs(diff) + ' kg'
            })
          } else {
            this.setData({
              weightRecorded: true,
              latestWeight: todayRecord.weight + ' kg',
              weightTrend: '较昨日持平',
              weightTrendType: '',
              weightDiff: '— 持平'
            })
          }
        } else {
          this.setData({
            weightRecorded: true,
            latestWeight: todayRecord.weight + ' kg',
            weightTrend: '',
            weightTrendType: '',
            weightDiff: ''
          })
        }
      } else if (allRecords.length > 0) {
        const latest = allRecords[0]
        this.setData({
          weightRecorded: false,
          latestWeight: latest.weight + 'kg (' + latest.date + ')',
          weightTrend: '',
          weightTrendType: '',
          weightDiff: ''
        })
      } else {
        this.setData({
          weightRecorded: false,
          latestWeight: '未记录',
          weightTrend: '',
          weightTrendType: '',
          weightDiff: ''
        })
      }
    } catch (err) {
      console.error('加载体重摘要失败', err)
    }
  },

  async loadFundSummary() {
    try {
      const today = getToday()
      const res = await dbModule.getRecords('funds', { where: { date: today }, limit: 100 })
      const records = res.data || []
      if (records.length > 0) {
        const total = records.reduce((sum, item) => sum + (item.amount || 0), 0)
        this.setData({ todayFundTotal: total, fundRecorded: true })
      } else {
        this.setData({ todayFundTotal: 0, fundRecorded: false })
      }
    } catch (err) {
      console.error('加载基金摘要失败', err)
    }
  },

  async loadCountdownSummary() {
    try {
      const res = await dbModule.getRecords('countdowns', { orderBy: 'targetDate', order: 'asc', limit: 100 })
      const records = res.data || []
      if (records.length > 0) {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const upcoming = records.filter(item => new Date(item.targetDate) >= today)
        if (upcoming.length > 0) {
          const nearest = upcoming[0]
          const diff = Math.ceil((new Date(nearest.targetDate) - today) / (1000 * 60 * 60 * 24))
          this.setData({
            nearestCountdown: { name: nearest.name, days: diff, icon: nearest.icon },
            hasCountdown: true
          })
        } else {
          this.setData({ nearestCountdown: null, hasCountdown: true })
        }
      } else {
        this.setData({ nearestCountdown: null, hasCountdown: false })
      }
    } catch (err) {
      console.error('加载倒计时摘要失败', err)
    }
  },

  async loadHabitSummary() {
    try {
      const today = getToday()
      const habitsRes = await dbModule.getRecords('habits', { limit: 100 })
      const habits = habitsRes.data || []

      if (habits.length > 0) {
        const recordsRes = await dbModule.getRecords('habit_records', { where: { date: today }, limit: 100 })
        const todayRecords = recordsRes.data || []
        const completedIds = new Set(todayRecords.map(r => r.habitId))
        const completed = habits.filter(h => completedIds.has(h._id)).length

        const todayHabits = habits.map(h => ({
          _id: h._id,
          name: h.name,
          icon: h.icon,
          checked: completedIds.has(h._id),
          recordId: todayRecords.find(r => r.habitId === h._id)?._id || null
        }))

        this.setData({
          habitTotal: habits.length,
          habitCompleted: completed,
          hasHabits: true,
          todayHabits
        })
      } else {
        this.setData({ habitTotal: 0, habitCompleted: 0, hasHabits: false, todayHabits: [] })
      }
    } catch (err) {
      console.error('加载习惯摘要失败', err)
    }
  },

  async quickCheckHabit(e) {
    const { id, checked, recordid } = e.currentTarget.dataset
    const today = getToday()
    try {
      if (checked && recordid) {
        await dbModule.removeRecord('habit_records', recordid)
      } else {
        wx.vibrateShort({ type: 'medium' })
        await dbModule.addRecord('habit_records', {
          habitId: id,
          date: today,
          completed: true
        })
        growth.addExp('habit')
        this._loadLevelInfo()
      }
      this.loadHabitSummary()
    } catch (err) {
      console.error('快捷打卡失败', err)
    }
  },

  onWaterTap() {
    this._debounce('water', () => {
      this._showFloatTip('water')
      wx.vibrateShort({ type: 'light' })
      this.setData({ waterAnim: true })
      setTimeout(() => { this.setData({ waterAnim: false }) }, 600)
      const count = wx.getStorageSync('water_total_count') || 0
      wx.setStorageSync('water_total_count', count + 1)
      growth.addExp('water')
      this._loadLevelInfo()
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/water/water' })
      }, 800)
    }, 2000)
  },

  onMuyuTap() {
    this._debounce('muyu', () => {
      this._showFloatTip('muyu')
      wx.vibrateShort({ type: 'light' })
      this.setData({ muyuAnim: true })
      setTimeout(() => { this.setData({ muyuAnim: false }) }, 400)
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/muyu/muyu' })
      }, 800)
    }, 2000)
  },

  _showFloatTip(type) {
    const tipText = type === 'muyu'
      ? MUYU_TIPS[Math.floor(Math.random() * MUYU_TIPS.length)]
      : '💧 +1'
    const idx = type === 'muyu' ? this.data.muyuTipIdx++ : this.data.waterTipIdx++
    const key = type === 'muyu' ? 'muyuTips' : 'waterTips'
    const tips = this.data[key].concat([{ id: idx, text: tipText, show: true }])
    this.setData({ [key]: tips })

    setTimeout(() => {
      const current = this.data[key].filter(t => t.id !== idx)
      this.setData({ [key]: current })
    }, 1200)
  },

  _loadLevelInfo() {
    const profile = growth.getProfile()
    const levelInfo = growth.getLevel(profile.current_exp || 0)
    this.setData({ levelInfo })
  },

  async _checkNewAchievements() {
    try {
      const newAch = await growth.checkAchievements()
      if (newAch.length > 0) {
        this.setData({ newAchievements: newAch, showAchievementPopup: true })
        wx.vibrateShort({ type: 'medium' })
        setTimeout(() => {
          this.setData({ showAchievementPopup: false })
        }, 3000)
      }
    } catch (err) {
      console.error('检测勋章失败', err)
    }
  },

  closeAchievementPopup() {
    this.setData({ showAchievementPopup: false })
  },

  onAvatarError() {},

  goToWeight() {
    wx.switchTab({ url: '/pages/weight/weight' })
  },

  goToFund() {
    wx.switchTab({ url: '/pages/fund/fund' })
  },

  goToCountdown() {
    wx.navigateTo({ url: '/pages/countdown/countdown' })
  },

  goToHabit() {
    wx.switchTab({ url: '/pages/habit/habit' })
  },

  goToWater() {
    wx.navigateTo({ url: '/pages/water/water' })
  },

  goToMuyu() {
    wx.navigateTo({ url: '/pages/muyu/muyu' })
  },

  goToSettings() {
    wx.navigateTo({ url: '/pages/settings/settings' })
  },

  goToDice() {
    wx.navigateTo({ url: '/pages/dice/dice' })
  },

  onShareAppMessage() {
    return {
      title: '小甜生活站 - 认真生活的每一天',
      path: '/pages/index/index'
    }
  },

  onShareTimeline() {
    return {
      title: '小甜生活站 - 认真生活的每一天'
    }
  }
})
