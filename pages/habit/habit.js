const { getToday } = require('../../utils/util')
const dbModule = require('../../utils/db')
const growth = require('../../utils/growth')

Page({
  data: {
    habits: [],
    todayRecords: [],
    showAdd: false,
    habitName: '',
    habitIcon: '🔥',
    iconList: ['🔥', '💪', '📚', '🏃', '🧘', '💧', '🍎', '😴', '✍️', '🎵', '💊', '🌅'],
    completedCount: 0,
    totalCount: 0,
    progressPercent: 0,
    animatingId: '',
    heatmapCells: [],
    heatmapMonth: '',
    weekdays: ['一', '二', '三', '四', '五', '六', '日'],
    lifeEvents: [],
    showAddEvent: false,
    eventName: '',
    eventIcon: '🚿',
    eventIconList: ['🚿', '💇', '🧹', '🧺', '💊', '🛁', '✂️', '🪥'],
    legendItems: [],
    unlockedAchievements: []
  },

  onShow() {
    this.loadData()
    this.setData({ unlockedAchievements: growth.getUnlockedAchievements() })
  },

  onPullDownRefresh() {
    this.loadData().then(() => wx.stopPullDownRefresh())
  },

  toggleAdd() {
    this.setData({ showAdd: !this.data.showAdd })
  },

  onNameInput(e) {
    this.setData({ habitName: e.detail.value })
  },

  selectIcon(e) {
    this.setData({ habitIcon: e.currentTarget.dataset.icon })
  },

  toggleAddEvent() {
    this.setData({ showAddEvent: !this.data.showAddEvent, eventName: '', eventIcon: '🚿' })
  },

  onEventNameInput(e) {
    this.setData({ eventName: e.detail.value })
  },

  selectEventIcon(e) {
    this.setData({ eventIcon: e.currentTarget.dataset.icon })
  },

  async addLifeEvent() {
    const { eventName, eventIcon } = this.data
    if (!eventName) {
      wx.showToast({ title: '请输入事件名称', icon: 'none' })
      return
    }
    try {
      await dbModule.addRecord('life_events', { name: eventName, icon: eventIcon })
      wx.showToast({ title: '已添加', icon: 'success' })
      this.setData({ eventName: '', eventIcon: '🚿', showAddEvent: false })
      this.loadData()
    } catch (err) {
      console.error('添加生活事件失败', err)
    }
  },

  async toggleLifeEvent(e) {
    const id = e.currentTarget.dataset.id
    const today = getToday()
    try {
      const res = await dbModule.getRecords('life_event_records', {
        where: { eventId: id, date: today },
        limit: 1
      })
      if (res.data && res.data.length > 0) {
        await dbModule.removeRecord('life_event_records', res.data[0]._id)
      } else {
        wx.vibrateShort({ type: 'light' })
        await dbModule.addRecord('life_event_records', {
          eventId: id,
          date: today
        })
        growth.addExp('life_event')
      }
      this.loadData()
    } catch (err) {
      console.error('记录生活事件失败', err)
    }
  },

  async addHabit() {
    const { habitName, habitIcon } = this.data
    if (!habitName) {
      wx.showToast({ title: '请输入习惯名称', icon: 'none' })
      return
    }
    try {
      wx.showLoading({ title: '保存中...' })
      await dbModule.addRecord('habits', { name: habitName, icon: habitIcon })
      wx.showToast({ title: '已添加', icon: 'success' })
      this.setData({ habitName: '', habitIcon: '🔥', showAdd: false })
      this.loadData()
    } catch (err) {
      console.error('添加习惯失败', err)
      wx.showToast({ title: '添加失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  async loadData() {
    try {
      const today = getToday()
      const [habitsRes, recordsRes] = await Promise.all([
        dbModule.getRecords('habits', { orderBy: 'createTime', order: 'desc', limit: 100 }),
        dbModule.getRecords('habit_records', { where: { date: today }, limit: 100 })
      ])

      const habits = habitsRes.data || []
      const todayRecords = recordsRes.data || []
      const completedIds = new Set(todayRecords.map(r => r.habitId))

      const allRecordsRes = await dbModule.getRecords('habit_records', { limit: 1000 })
      const allRecords = allRecordsRes.data || []

      const habitsWithStatus = habits.map(h => {
        const streak = this._calcStreak(h._id, allRecords)
        return {
          ...h,
          checked: completedIds.has(h._id),
          recordId: todayRecords.find(r => r.habitId === h._id)?._id || null,
          streak
        }
      })

      const completedCount = habitsWithStatus.filter(h => h.checked).length
      const progressPercent = habits.length > 0 ? Math.round(completedCount / habits.length * 100) : 0

      const lifeEventsRes = await dbModule.getRecords('life_events', { limit: 100 })
      const lifeEvents = lifeEventsRes.data || []

      const todayEventRes = await dbModule.getRecords('life_event_records', { where: { date: today }, limit: 100 })
      const todayEventIds = new Set((todayEventRes.data || []).map(r => r.eventId))

      const now = new Date()
      const monthPrefix = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
      const monthEventRes = await dbModule.getRecords('life_event_records', { limit: 1000 })
      const monthEventRecords = (monthEventRes.data || []).filter(r => r.date.startsWith(monthPrefix))

      const lifeEventsWithStatus = lifeEvents.map(ev => {
        const monthCount = monthEventRecords.filter(r => r.eventId === ev._id).length
        return {
          ...ev,
          todayDone: todayEventIds.has(ev._id),
          monthCount
        }
      })

      this.setData({
        habits: habitsWithStatus,
        todayRecords,
        completedCount,
        totalCount: habits.length,
        progressPercent,
        lifeEvents: lifeEventsWithStatus
      })

      const allEventRecords = monthEventRes.data || []
      this.buildHeatmap(allRecords, habits, allEventRecords)
    } catch (err) {
      console.error('加载习惯数据失败', err)
    }
  },

  _calcStreak(habitId, allRecords) {
    const habitRecords = allRecords
      .filter(r => r.habitId === habitId)
      .map(r => r.date)
      .sort()
      .reverse()

    if (habitRecords.length === 0) return 0

    const dateSet = new Set(habitRecords)
    let streak = 0
    let checkDate = new Date()

    const todayStr = checkDate.getFullYear() + '-' +
      String(checkDate.getMonth() + 1).padStart(2, '0') + '-' +
      String(checkDate.getDate()).padStart(2, '0')

    if (!dateSet.has(todayStr)) {
      checkDate.setDate(checkDate.getDate() - 1)
    }

    for (let i = 0; i < 365; i++) {
      const dateStr = checkDate.getFullYear() + '-' +
        String(checkDate.getMonth() + 1).padStart(2, '0') + '-' +
        String(checkDate.getDate()).padStart(2, '0')
      if (dateSet.has(dateStr)) {
        streak++
        checkDate.setDate(checkDate.getDate() - 1)
      } else {
        break
      }
    }

    return streak
  },

  buildHeatmap(allRecords, habits, allEventRecords) {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const firstDayWeek = (new Date(year, month, 1).getDay() + 6) % 7

    const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    const heatmapMonth = year + '年 ' + monthNames[month]

    const todayStr = getToday()

    const habitDateMap = {}
    allRecords.forEach(r => {
      if (!habitDateMap[r.date]) habitDateMap[r.date] = []
      const habit = habits.find(h => h._id === r.habitId)
      if (habit) {
        habitDateMap[r.date].push({ type: 'habit', icon: habit.icon, name: habit.name })
      }
    })

    const eventDateMap = {}
    if (allEventRecords) {
      allEventRecords.forEach(r => {
        if (!eventDateMap[r.date]) eventDateMap[r.date] = []
        const ev = this.data.lifeEvents.find(e => e._id === r.eventId)
        if (ev) {
          eventDateMap[r.date].push({ type: 'event', icon: ev.icon, name: ev.name })
        }
      })
    }

    const totalHabits = habits.length || 1
    const cells = []

    for (let i = 0; i < firstDayWeek; i++) {
      cells.push({ date: '', level: 'empty', dayNum: '', mainIcon: '', subDots: [], isToday: false })
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = year + '-' +
        String(month + 1).padStart(2, '0') + '-' +
        String(d).padStart(2, '0')

      const habitItems = habitDateMap[dateStr] || []
      const eventItems = eventDateMap[dateStr] || []
      const allItems = [...eventItems, ...habitItems]

      const habitCount = habitItems.length
      let level = 'level-0'
      if (habitCount > 0) {
        const ratio = habitCount / totalHabits
        if (ratio >= 1) level = 'level-3'
        else if (ratio >= 0.5) level = 'level-2'
        else level = 'level-1'
      }

      let mainIcon = ''
      let subDots = []

      if (allItems.length > 0) {
        mainIcon = allItems[0].icon
        if (allItems.length > 1) {
          const dotColors = ['#99DE9F', '#FFB850', '#6BC475', '#EEF9EF', '#000639']
          subDots = allItems.slice(1, 4).map((item, idx) => ({
            color: item.type === 'event' ? '#5C6186' : dotColors[idx % dotColors.length]
          }))
        }
      }

      cells.push({
        date: dateStr,
        level,
        dayNum: String(d),
        mainIcon,
        subDots,
        isToday: dateStr === todayStr
      })
    }

    const legendItems = []
    this.data.lifeEvents.forEach(ev => {
      legendItems.push({ icon: ev.icon, name: ev.name })
    })
    habits.forEach(h => {
      legendItems.push({ icon: h.icon, name: h.name })
    })

    this.setData({ heatmapCells: cells, heatmapMonth, legendItems: legendItems.slice(0, 8) })
  },

  async toggleCheck(e) {
    const { id, checked, recordid } = e.currentTarget.dataset
    const today = getToday()

    try {
      if (checked && recordid) {
        await dbModule.removeRecord('habit_records', recordid)
      } else {
        wx.vibrateShort({ type: 'medium' })
        this.setData({ animatingId: id })
        setTimeout(() => { this.setData({ animatingId: '' }) }, 600)
        await dbModule.addRecord('habit_records', {
          habitId: id,
          date: today,
          completed: true
        })
        growth.addExp('habit')
        this._triggerPetAction('habit')
      }
      this.loadData()
    } catch (err) {
      console.error('打卡操作失败', err)
      wx.showToast({ title: '操作失败', icon: 'none' })
    }
  },

  async deleteHabit(e) {
    const id = e.currentTarget.dataset.id
    try {
      const res = await wx.showModal({ title: '确认删除', content: '删除习惯后，历史打卡记录也会清除', confirmColor: '#FFB850' })
      if (res.confirm) {
        await dbModule.removeRecord('habits', id)
        wx.showToast({ title: '已删除', icon: 'success' })
        this.loadData()
      }
    } catch (err) {
      console.error('删除失败', err)
    }
  },

  _triggerPetAction(action) {
    const pet = this.selectComponent('#globalPet')
    if (pet && pet.onHabitAction) pet.onHabitAction()
  },

  onShareAppMessage() {
    return {
      title: '小甜生活站 - 习惯打卡',
      path: '/pages/habit/habit'
    }
  },

  onShareTimeline() {
    return {
      title: '小甜生活站 - 习惯打卡'
    }
  }
})
