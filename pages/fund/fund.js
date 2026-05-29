const { getToday } = require('../../utils/util')
const dbModule = require('../../utils/db')
const growth = require('../../utils/growth')

const TREE_STAGES = [
  { min: 0, emoji: '🟤', title: '小种子', hint: '开始记录收益，种下财富种子吧' },
  { min: 1, emoji: '🌱', title: '破土发芽', hint: '财富之路已经启程' },
  { min: 3, emoji: '🌿', title: '嫩芽初长', hint: '坚持记录，小苗正在长大' },
  { min: 7, emoji: '🪴', title: '枝繁叶茂', hint: '你的财富之树越来越壮了' },
  { min: 15, emoji: '🌳', title: '参天大树', hint: '财富之树已经枝繁叶茂' },
  { min: 30, emoji: '🌸', title: '花开满枝', hint: '理财达人，花开富贵' }
]

Page({
  data: {
    date: '',
    fundName: '',
    amount: '',
    note: '',
    groupedRecords: [],
    fundList: [],
    todayTotal: 0,
    allTotal: 0,
    totalAsset: '0.00',
    maxDate: '',
    expandedDate: '',
    showAdd: false,
    showManagePool: false,
    fundPool: [],
    fundPoolNames: [],
    selectedPoolIndex: -1,
    newPoolName: '',
    newPoolIcon: '📈',
    poolIcons: ['📈', '💹', '🏦', '💎', '🪙', '📊', '💰', '🔮'],
    treeEmoji: '🟤',
    treeTitle: '小种子',
    treeHint: '开始记录收益，种下财富种子吧',
    treeProgress: 0
  },

  onLoad() {
    const today = getToday()
    this.setData({ date: today, maxDate: today })
  },

  onShow() {
    this.loadFundPool()
    this.loadRecords()
  },

  onPullDownRefresh() {
    Promise.all([this.loadFundPool(), this.loadRecords()]).then(() => wx.stopPullDownRefresh())
  },

  toggleAdd() {
    this.setData({ showAdd: !this.data.showAdd })
  },

  toggleManagePool() {
    this.setData({ showManagePool: !this.data.showManagePool })
  },

  onPoolNameInput(e) {
    this.setData({ newPoolName: e.detail.value })
  },

  selectPoolIcon(e) {
    this.setData({ newPoolIcon: e.currentTarget.dataset.icon })
  },

  onDateChange(e) {
    this.setData({ date: e.detail.value })
  },

  onPoolSelect(e) {
    const idx = parseInt(e.detail.value)
    this.setData({
      selectedPoolIndex: idx,
      fundName: this.data.fundPoolNames[idx]
    })
  },

  onAmountInput(e) {
    this.setData({ amount: e.detail.value })
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value })
  },

  toggleGroup(e) {
    const date = e.currentTarget.dataset.date
    this.setData({ expandedDate: this.data.expandedDate === date ? '' : date })
  },

  async loadFundPool() {
    try {
      const res = await dbModule.getRecords('fund_pool', { orderBy: 'createTime', order: 'asc', limit: 100 })
      const fundPool = res.data || []
      const fundPoolNames = fundPool.map(f => f.name)
      this.setData({ fundPool, fundPoolNames })
    } catch (err) {
      console.error('加载基金池失败', err)
    }
  },

  async addPoolFund() {
    const { newPoolName, newPoolIcon, fundPool } = this.data
    if (!newPoolName) {
      wx.showToast({ title: '请输入基金名称', icon: 'none' })
      return
    }
    if (fundPool.some(f => f.name === newPoolName)) {
      wx.showToast({ title: '该基金已存在', icon: 'none' })
      return
    }
    try {
      await dbModule.addRecord('fund_pool', { name: newPoolName, icon: newPoolIcon })
      wx.showToast({ title: '已添加', icon: 'success' })
      this.setData({ newPoolName: '', newPoolIcon: '📈' })
      this.loadFundPool()
    } catch (err) {
      console.error('添加基金池失败', err)
    }
  },

  async removePoolFund(e) {
    const id = e.currentTarget.dataset.id
    try {
      const res = await wx.showModal({ title: '确认删除', content: '删除后该基金将从池中移除', confirmColor: '#FFB850' })
      if (res.confirm) {
        await dbModule.removeRecord('fund_pool', id)
        wx.showToast({ title: '已删除', icon: 'success' })
        this.loadFundPool()
      }
    } catch (err) {
      console.error('删除基金池失败', err)
    }
  },

  async submitRecord() {
    const { date, fundName, amount, note, selectedPoolIndex, fundPoolNames } = this.data
    const name = selectedPoolIndex >= 0 ? fundPoolNames[selectedPoolIndex] : fundName
    if (!name) {
      wx.showToast({ title: '请选择或输入基金名称', icon: 'none' })
      return
    }
    if (!amount) {
      wx.showToast({ title: '请输入收益金额', icon: 'none' })
      return
    }
    const amountNum = parseFloat(amount)
    if (isNaN(amountNum)) {
      wx.showToast({ title: '请输入有效金额', icon: 'none' })
      return
    }

    try {
      wx.showLoading({ title: '保存中...' })
      await dbModule.addRecord('funds', {
        date,
        fundName: name,
        amount: amountNum,
        note: note || ''
      })
      growth.addExp('fund')
      this._triggerPetAction('fund')
      wx.showToast({ title: '已记录', icon: 'success' })
      this.setData({ fundName: '', amount: '', note: '', selectedPoolIndex: -1, showAdd: false })
      this.loadRecords()
    } catch (err) {
      console.error('保存基金收益失败', err)
      wx.showToast({ title: '保存失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  async loadRecords() {
    try {
      const res = await dbModule.getRecords('funds', { orderBy: 'date', order: 'desc', limit: 1000 })
      const records = res.data || []

      const dateMap = {}
      records.forEach(r => {
        if (!dateMap[r.date]) {
          dateMap[r.date] = { date: r.date, items: [], total: 0 }
        }
        dateMap[r.date].items.push(r)
        dateMap[r.date].total += r.amount || 0
      })

      const groupedRecords = Object.values(dateMap).sort((a, b) => b.date.localeCompare(a.date))
      groupedRecords.forEach(g => {
        g.totalStr = g.total.toFixed(2)
        g.isPositive = g.total >= 0
      })

      const poolIconMap = {}
      this.data.fundPool.forEach(f => { poolIconMap[f.name] = f.icon })

      const fundMap = {}
      records.forEach(r => {
        if (!fundMap[r.fundName]) {
          fundMap[r.fundName] = {
            name: r.fundName,
            icon: poolIconMap[r.fundName] || '📊',
            total: 0,
            count: 0
          }
        }
        fundMap[r.fundName].total += r.amount || 0
        fundMap[r.fundName].count++
      })

      const fundList = Object.values(fundMap).map(f => ({
        ...f,
        total: f.total.toFixed(2)
      }))

      this.setData({ groupedRecords, fundList })
      this.calcStats(records)
      this.updateTree(records)
      this.drawAssetSilhouette()
    } catch (err) {
      console.error('加载基金记录失败', err)
    }
  },

  updateTree(records) {
    const profitDays = new Set()
    records.forEach(r => {
      if (r.amount > 0) profitDays.add(r.date)
    })
    const count = profitDays.size

    let stage = TREE_STAGES[0]
    let nextStage = TREE_STAGES[1]
    for (let i = TREE_STAGES.length - 1; i >= 0; i--) {
      if (count >= TREE_STAGES[i].min) {
        stage = TREE_STAGES[i]
        nextStage = TREE_STAGES[i + 1] || stage
        break
      }
    }

    const progress = nextStage.min > stage.min
      ? Math.min(100, ((count - stage.min) / (nextStage.min - stage.min)) * 100)
      : 100

    this.setData({
      treeEmoji: stage.emoji,
      treeTitle: stage.title,
      treeHint: stage.hint,
      treeProgress: Math.round(progress)
    })
  },

  async calcStats(allRecords) {
    try {
      const today = getToday()
      let records = allRecords
      if (!records) {
        const allRes = await dbModule.getRecords('funds', { orderBy: 'date', order: 'desc', limit: 1000 })
        records = allRes.data || []
      }

      const todayTotal = records.filter(r => r.date === today).reduce((sum, r) => sum + (r.amount || 0), 0)
      const allTotal = records.reduce((sum, r) => sum + (r.amount || 0), 0)

      const totalAssetVal = wx.getStorageSync('fund_base_asset') || 0
      const displayAsset = totalAssetVal > 0
        ? (totalAssetVal + allTotal).toFixed(2)
        : allTotal.toFixed(2)

      this.setData({
        todayTotal: todayTotal.toFixed(2),
        allTotal: allTotal.toFixed(2),
        totalAsset: displayAsset
      })
    } catch (err) {
      console.error('计算统计失败', err)
    }
  },

  async deleteRecord(e) {
    const id = e.currentTarget.dataset.id
    try {
      const res = await wx.showModal({ title: '确认删除', content: '删除后不可恢复，确定要删除这条记录吗？', confirmColor: '#FFB850' })
      if (res.confirm) {
        await dbModule.removeRecord('funds', id)
        wx.showToast({ title: '已删除', icon: 'success' })
        this.loadRecords()
      }
    } catch (err) {
      console.error('删除失败', err)
    }
  },

  _triggerPetAction(action) {
    const pet = this.selectComponent('#globalPet')
    if (pet && pet.onFundAction) pet.onFundAction()
  },

  onShareAppMessage() {
    return {
      title: '小甜生活站 - 我的小金库',
      path: '/pages/fund/fund'
    }
  },

  onShareTimeline() {
    return {
      title: '小甜生活站 - 我的小金库'
    }
  },

  drawAssetSilhouette() {
    const query = wx.createSelectorQuery()
    query.select('#assetSilhouette')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0]) return
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getWindowInfo().pixelRatio
        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)
        const w = res[0].width
        const h = res[0].height

        ctx.clearRect(0, 0, w, h)

        this.getRecentAssetPoints().then(points => {
          const dataPoints = this.normalizePoints(points, w, h)
          if (dataPoints.length < 2) return

          this.drawSmoothAreaLine(ctx, dataPoints, w, h)
        })
      })
  },

  async getRecentAssetPoints() {
    try {
      const res = await dbModule.getRecords('funds', { orderBy: 'date', order: 'desc', limit: 7 })
      const records = (res.data || []).reverse()
      if (records.length === 0) return [0, 0, 0, 0, 0]

      let cumulative = 0
      const points = records.map(r => {
        cumulative += r.amount || 0
        return cumulative
      })

      return points
    } catch (err) {
      return [0, 0, 0, 0, 0]
    }
  },

  normalizePoints(points, w, h) {
    const min = Math.min(...points)
    const max = Math.max(...points)
    const range = max - min || 1
    const padY = h * 0.15

    return points.map((p, i) => ({
      x: (i / (points.length - 1)) * w,
      y: padY + ((max - p) / range) * (h - padY * 2)
    }))
  },

  drawSmoothAreaLine(ctx, pts, w, h) {
    ctx.beginPath()
    ctx.moveTo(pts[0].x, pts[0].y)

    for (let i = 0; i < pts.length - 1; i++) {
      const curr = pts[i]
      const next = pts[i + 1]
      const cpx = (curr.x + next.x) / 2
      ctx.bezierCurveTo(cpx, curr.y, cpx, next.y, next.x, next.y)
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.lineWidth = 1
    ctx.stroke()

    ctx.lineTo(pts[pts.length - 1].x, h)
    ctx.lineTo(pts[0].x, h)
    ctx.closePath()

    const gradient = ctx.createLinearGradient(0, 0, 0, h)
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.15)')
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.0)')
    ctx.fillStyle = gradient
    ctx.fill()
  }
})
