const dbModule = require('../../utils/db')
const { getToday } = require('../../utils/util')

Page({
  data: {
    recordCounts: {
      weights: 0,
      funds: 0,
      countdowns: 0,
      habits: 0,
      habit_records: 0
    },
    exporting: false,
    importing: false
  },

  onShow() {
    this.loadCounts()
  },

  async loadCounts() {
    try {
      const counts = {}
      const names = ['weights', 'funds', 'countdowns', 'habits', 'habit_records']
      for (const name of names) {
        const res = await dbModule.getRecords(name, { limit: 9999 })
        counts[name] = res.data.length
      }
      this.setData({ recordCounts: counts })
    } catch (err) {
      console.error('加载数据统计失败', err)
    }
  },

  async exportData() {
    if (this.data.exporting) return
    this.setData({ exporting: true })

    try {
      const allData = dbModule.getAllData()
      const exportObj = {
        app: '小甜生活站',
        version: 1,
        exportDate: getToday(),
        data: allData
      }
      const jsonStr = JSON.stringify(exportObj, null, 2)

      const fs = wx.getFileSystemManager()
      const filePath = `${wx.env.USER_DATA_PATH}/xiaotian_backup_${getToday()}.json`
      fs.writeFileSync(filePath, jsonStr, 'utf8')

      wx.shareFileMessage({
        filePath: filePath,
        fileName: `小甜生活站备份_${getToday()}.json`,
        success: () => {
          wx.showToast({ title: '请发送给自己', icon: 'success' })
        },
        fail: (err) => {
          console.error('分享文件失败', err)
          wx.showToast({ title: '导出失败', icon: 'none' })
        }
      })
    } catch (err) {
      console.error('导出失败', err)
      wx.showToast({ title: '导出失败', icon: 'none' })
    } finally {
      this.setData({ exporting: false })
    }
  },

  async importData() {
    if (this.data.importing) return

    try {
      const res = await wx.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['json']
      })

      if (!res.tempFiles || res.tempFiles.length === 0) return

      const filePath = res.tempFiles[0].path
      const confirmRes = await wx.showModal({
        title: '确认导入',
        content: '导入将覆盖当前所有数据，是否继续？',
        confirmColor: '#F5A623'
      })

      if (!confirmRes.confirm) return

      this.setData({ importing: true })

      const fs = wx.getFileSystemManager()
      const content = fs.readFileSync(filePath, 'utf8')
      const importObj = JSON.parse(content)

      if (!importObj.data) {
        wx.showToast({ title: '文件格式不正确', icon: 'none' })
        return
      }

      dbModule.importAllData(importObj.data)
      wx.showToast({ title: '导入成功', icon: 'success' })
      this.loadCounts()
    } catch (err) {
      console.error('导入失败', err)
      wx.showToast({ title: '导入失败，请检查文件', icon: 'none' })
    } finally {
      this.setData({ importing: false })
    }
  },

  async clearData() {
    try {
      const res = await wx.showModal({
        title: '⚠️ 危险操作',
        content: '清除所有数据后不可恢复，建议先导出备份！确定要清除吗？',
        confirmColor: '#F44336',
        confirmText: '确认清除'
      })
      if (!res.confirm) return

      const res2 = await wx.showModal({
        title: '再次确认',
        content: '真的要清除所有数据吗？',
        confirmColor: '#F44336'
      })
      if (!res2.confirm) return

      dbModule.clearAllData()
      wx.showToast({ title: '已清除', icon: 'success' })
      this.loadCounts()
    } catch (err) {
      console.error('清除失败', err)
    }
  },

  onShareAppMessage() {
    return {
      title: '小甜生活站 - 记录每一天的小确幸',
      path: '/pages/index/index'
    }
  },

  onShareTimeline() {
    return {
      title: '小甜生活站 - 记录每一天的小确幸'
    }
  }
})
