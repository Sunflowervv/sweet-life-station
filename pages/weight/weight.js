const { getToday, formatDate } = require('../../utils/util')
const dbModule = require('../../utils/db')
const growth = require('../../utils/growth')

const DIET_MAP = {
  fast: { icon: '🍜', tag: '空腹日', tagClass: 'diet-fast' },
  normal: { icon: '🍚', tag: '正常日', tagClass: 'diet-normal' },
  feast: { icon: '🍔', tag: '放纵日', tagClass: 'diet-feast' }
}

Page({
  data: {
    date: '',
    weight: '',
    note: '',
    dietStatus: '',
    records: [],
    chartData: [],
    period: 7,
    minDate: '',
    maxDate: '',
    showInput: false,
    touchStartX: 0,
    swipedId: '',
    userHeight: '',
    bmiValue: '',
    bmiTag: '',
    bmiTagClass: '',
    yMax: '',
    yMid: '',
    yMin: '',
    editingId: '',
    isExistingRecord: false
  },

  onLoad() {
    const today = getToday()
    const height = wx.getStorageSync('user_height') || ''
    this.setData({ date: today, maxDate: today, userHeight: height })
    if (height) this._updateBMI(height)
  },

  onShow() {
    const height = wx.getStorageSync('user_height') || ''
    if (height !== this.data.userHeight) {
      this.setData({ userHeight: height })
      if (height) this._updateBMI(height)
    }
    this.loadRecords()
  },

  onPullDownRefresh() {
    this.loadRecords().then(() => wx.stopPullDownRefresh())
  },

  onHeightInput(e) {
    this.setData({ userHeight: e.detail.value })
  },

  saveHeight() {
    const h = this.data.userHeight
    if (h && parseFloat(h) > 0) {
      wx.setStorageSync('user_height', parseFloat(h))
      this._updateBMI(parseFloat(h))
      this.loadRecords()
    }
  },

  _updateBMI(height) {
    const today = getToday()
    const latestRecord = this.data.records.find(r => r.date === today) || this.data.records[0]
    if (latestRecord) {
      const bmiInfo = this._calcBMI(latestRecord.weight, height)
      this.setData({
        bmiValue: bmiInfo.value,
        bmiTag: bmiInfo.tag,
        bmiTagClass: bmiInfo.tagClass
      })
    }
  },

  async onDateChange(e) {
    const selectedDate = e.detail.value
    this.setData({ date: selectedDate })

    try {
      const res = await dbModule.getRecords('weights', { where: { date: selectedDate }, limit: 1 })
      if (res.data && res.data.length > 0) {
        const record = res.data[0]
        this.setData({
          weight: String(record.weight),
          note: record.note || '',
          dietStatus: record.dietStatus || '',
          editingId: record._id,
          isExistingRecord: true
        })
      } else {
        this.setData({
          weight: '',
          note: '',
          dietStatus: '',
          editingId: '',
          isExistingRecord: false
        })
      }
    } catch (err) {
      console.error('查询日期记录失败', err)
    }
  },

  onWeightInput(e) {
    this.setData({ weight: e.detail.value })
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value })
  },

  selectDiet(e) {
    const diet = e.currentTarget.dataset.diet
    this.setData({ dietStatus: this.data.dietStatus === diet ? '' : diet })
  },

  async submitRecord() {
    const { date, weight, note, dietStatus, isExistingRecord, editingId } = this.data

    if (isExistingRecord && editingId) {
      const weightNum = weight ? parseFloat(weight) : 0
      const saveData = {
        note: note || '',
        dietStatus: dietStatus || ''
      }

      if (weight && !isNaN(weightNum) && weightNum > 0) {
        saveData.weight = weightNum
      }

      try {
        wx.showLoading({ title: '更新中...' })
        await dbModule.updateRecord('weights', editingId, saveData)
        wx.showToast({ title: '已更新', icon: 'success' })
        this.setData({ weight: '', note: '', dietStatus: '', editingId: '', isExistingRecord: false, showInput: false })
        this.loadRecords()
      } catch (err) {
        console.error('更新体重失败', err)
        wx.showToast({ title: '更新失败', icon: 'none' })
      } finally {
        wx.hideLoading()
      }
      return
    }

    if (!weight || !weight.trim()) {
      wx.showToast({ title: '请输入体重', icon: 'none' })
      return
    }
    const weightNum = parseFloat(weight)
    if (isNaN(weightNum) || weightNum <= 0) {
      wx.showToast({ title: '请输入有效的正数体重', icon: 'none' })
      return
    }
    if (weightNum < 20 || weightNum > 300) {
      wx.showToast({ title: '请输入合理体重范围(20-300kg)', icon: 'none' })
      return
    }

    try {
      wx.showLoading({ title: '保存中...' })
      const existingRes = await dbModule.getRecords('weights', { where: { date }, limit: 1 })
      const saveData = {
        weight: weightNum,
        note: note || '',
        dietStatus: dietStatus || ''
      }
      if (existingRes.data && existingRes.data.length > 0) {
        await dbModule.updateRecord('weights', existingRes.data[0]._id, saveData)
        wx.showToast({ title: '已更新', icon: 'success' })
      } else {
        await dbModule.addRecord('weights', { date, ...saveData })
        growth.addExp('weight')
        this._triggerPetAction('weight')
        wx.showToast({ title: '已记录', icon: 'success' })
      }
      this.setData({ weight: '', note: '', dietStatus: '', editingId: '', isExistingRecord: false, showInput: false })
      this.loadRecords()
    } catch (err) {
      console.error('保存体重失败', err)
      wx.showToast({ title: '保存失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  switchPeriod(e) {
    const period = parseInt(e.currentTarget.dataset.period)
    this.setData({ period })
    this.buildChartData()
  },

  async loadRecords() {
    try {
      const res = await dbModule.getRecords('weights', { orderBy: 'date', order: 'desc', limit: 100 })
      const records = (res.data || []).map(item => ({ ...item, swiped: false, diff: '', diffType: '' }))

      const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
      for (let i = 1; i < sorted.length; i++) {
        const diff = (sorted[i].weight - sorted[i - 1].weight).toFixed(1)
        sorted[i].diff = diff > 0 ? '+' + diff : diff
        sorted[i].diffType = diff > 0 ? 'up' : diff < 0 ? 'down' : ''
      }

      const diffMap = {}
      sorted.forEach(r => { diffMap[r._id] = { diff: r.diff, diffType: r.diffType } })

      const height = this.data.userHeight ? parseFloat(this.data.userHeight) : 0
      const finalRecords = records.map(r => {
        const bmiInfo = this._calcBMI(r.weight, height)
        const dietInfo = DIET_MAP[r.dietStatus] || {}
        return {
          ...r,
          diff: diffMap[r._id] ? diffMap[r._id].diff : '',
          diffType: diffMap[r._id] ? diffMap[r._id].diffType : '',
          bmiValue: bmiInfo.value,
          bmiTag: bmiInfo.tag,
          bmiTagClass: bmiInfo.tagClass,
          dietTag: dietInfo.tag || '',
          dietClass: dietInfo.tagClass || ''
        }
      })

      this.setData({ records: finalRecords })

      if (height && finalRecords.length > 0) {
        const latestRecord = finalRecords.find(r => r.date === getToday()) || finalRecords[0]
        const bmiInfo = this._calcBMI(latestRecord.weight, height)
        this.setData({
          bmiValue: bmiInfo.value,
          bmiTag: bmiInfo.tag,
          bmiTagClass: bmiInfo.tagClass
        })
      }

      this._echoTodayRecord(finalRecords)
      this.buildChartData()
    } catch (err) {
      console.error('加载体重记录失败', err)
    }
  },

  _echoTodayRecord(records) {
    const today = this.data.date
    const todayRecord = records.find(r => r.date === today)
    if (todayRecord) {
      this.setData({
        weight: String(todayRecord.weight),
        note: todayRecord.note || '',
        dietStatus: todayRecord.dietStatus || '',
        editingId: todayRecord._id,
        isExistingRecord: true
      })
    } else {
      this.setData({
        weight: '',
        note: '',
        dietStatus: '',
        editingId: '',
        isExistingRecord: false
      })
    }
  },

  buildChartData() {
    const { records, period } = this.data
    if (records.length < 2) {
      this.setData({ chartData: [] })
      return
    }

    const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
    const chartRecords = sorted.slice(-period)

    const weights = chartRecords.map(r => r.weight)
    const minW = Math.floor(Math.min(...weights) - 1)
    const maxW = Math.ceil(Math.max(...weights) + 1)
    const range = maxW - minW || 1

    const DIET_COLORS = {
      fast: { dotColor: '#EEF9EF', lineColor: '#6BC475' },
      normal: { dotColor: '#99DE9F', lineColor: '#000639' },
      feast: { dotColor: '#F76360', lineColor: '#F76360' }
    }

    const chartData = chartRecords.map((r, idx) => {
      const percent = ((r.weight - minW) / range) * 100
      const dietInfo = DIET_MAP[r.dietStatus] || {}
      const dietColors = DIET_COLORS[r.dietStatus] || {}
      const dateObj = new Date(r.date)
      return {
        date: r.date,
        shortDate: (dateObj.getMonth() + 1) + '/' + dateObj.getDate(),
        weight: r.weight,
        percent: Math.max(5, Math.min(95, percent)),
        dietIcon: dietInfo.icon || '·',
        dotColor: dietColors.dotColor || '#99DE9F',
        lineColor: dietColors.lineColor || '#000639',
        isFirst: idx === 0,
        isLast: idx === chartRecords.length - 1
      }
    })

    this.setData({
      chartData,
      yMax: maxW,
      yMid: ((maxW + minW) / 2).toFixed(1),
      yMin: minW
    })

    wx.nextTick(() => {
      this.drawChart()
    })
  },

  drawChart() {
    const { chartData, yMax, yMin } = this.data
    if (!chartData || chartData.length < 2) return

    const query = wx.createSelectorQuery().in(this)
    query.select('#weightChart')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) return

        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const sysInfo = wx.getSystemInfoSync()
        const dpr = sysInfo.pixelRatio
        const w = res[0].width
        const h = res[0].height

        canvas.width = w * dpr
        canvas.height = h * dpr
        ctx.scale(dpr, dpr)

        this._renderChart(ctx, w, h, chartData, yMax, yMin)
      })
  },

  _renderChart(ctx, w, h, chartData, yMax, yMin) {
    const padL = 42
    const padR = 14
    const padT = 32
    const padB = 28
    const cw = w - padL - padR
    const ch = h - padT - padB
    const range = yMax - yMin || 1

    ctx.clearRect(0, 0, w, h)

    for (let i = 0; i <= 2; i++) {
      const y = padT + (i / 2) * ch
      ctx.strokeStyle = 'rgba(169, 186, 157, 0.12)'
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.moveTo(padL, y)
      ctx.lineTo(w - padR, y)
      ctx.stroke()
    }

    ctx.fillStyle = '#757E6F'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    const yLabels = [yMax, ((yMax + yMin) / 2).toFixed(1), yMin]
    for (let i = 0; i <= 2; i++) {
      ctx.fillText(String(yLabels[i]), padL - 6, padT + (i / 2) * ch)
    }

    const pts = chartData.map((d, i) => ({
      x: padL + (i / Math.max(chartData.length - 1, 1)) * cw,
      y: padT + (1 - (d.weight - yMin) / range) * ch,
      dietIcon: d.dietIcon,
      shortDate: d.shortDate,
      dotColor: d.dotColor || '#99DE9F',
      lineColor: d.lineColor || '#000639'
    }))

    ctx.beginPath()
    pts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y)
      else ctx.lineTo(p.x, p.y)
    })
    ctx.lineTo(pts[pts.length - 1].x, padT + ch)
    ctx.lineTo(pts[0].x, padT + ch)
    ctx.closePath()
    const grad = ctx.createLinearGradient(0, padT, 0, padT + ch)
    grad.addColorStop(0, 'rgba(142, 188, 149, 0.1)')
    grad.addColorStop(1, 'rgba(142, 188, 149, 0.01)')
    ctx.fillStyle = grad
    ctx.fill()

    ctx.beginPath()
    ctx.strokeStyle = '#000639'
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    pts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y)
      else ctx.lineTo(p.x, p.y)
    })
    ctx.stroke()

    pts.forEach(p => {
      ctx.beginPath()
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2)
      ctx.fillStyle = p.dotColor
      ctx.fill()
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
    })

    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    ctx.font = '12px sans-serif'
    pts.forEach(p => {
      ctx.fillText(p.dietIcon, p.x, p.y - 10)
    })

    ctx.fillStyle = '#757E6F'
    ctx.font = '9px sans-serif'
    ctx.textBaseline = 'top'
    pts.forEach(p => {
      ctx.fillText(p.shortDate, p.x, padT + ch + 6)
    })
  },

  _calcBMI(weight, height) {
    const h = (height || this.data.userHeight) / 100
    if (!h || h <= 0) return { value: '', tag: '', tagClass: '' }
    const bmi = (weight / (h * h)).toFixed(1)
    if (bmi < 18.5) return { value: bmi, tag: '偏瘦', tagClass: 'bmi-thin' }
    if (bmi < 24) return { value: bmi, tag: '正常', tagClass: 'bmi-normal' }
    if (bmi < 28) return { value: bmi, tag: '偏胖', tagClass: 'bmi-overweight' }
    return { value: bmi, tag: '肥胖', tagClass: 'bmi-obese' }
  },

  onTouchStart(e) {
    this.setData({ touchStartX: e.touches[0].clientX })
  },

  onTouchEnd(e) {
    const endX = e.changedTouches[0].clientX
    const startX = this.data.touchStartX
    const id = e.currentTarget.dataset.id
    const diff = endX - startX

    if (diff < -60) {
      this.setData({ swipedId: id })
    } else if (diff > 60) {
      this.setData({ swipedId: '' })
    }
  },

  async deleteRecord(e) {
    const id = e.currentTarget.dataset.id
    try {
      const res = await wx.showModal({ title: '确认删除', content: '删除后不可恢复，确定要删除这条记录吗？', confirmColor: '#FFB850' })
      if (res.confirm) {
        await dbModule.removeRecord('weights', id)
        wx.showToast({ title: '已删除', icon: 'success' })
        this.setData({ swipedId: '' })
        this.loadRecords()
      }
    } catch (err) {
      console.error('删除失败', err)
    }
  },

  _triggerPetAction(action) {
    const pet = this.selectComponent('#globalPet')
    if (pet && pet.onWeightAction) pet.onWeightAction()
  },

  onShareAppMessage() {
    return {
      title: '小甜生活站 - 体重记录',
      path: '/pages/weight/weight'
    }
  },

  onShareTimeline() {
    return {
      title: '小甜生活站 - 体重记录'
    }
  }
})
