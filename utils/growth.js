const { getToday } = require('./util')
const dbModule = require('./db')

const LEVEL_TABLE = [
  { min: 0, level: 1, title: '初来乍到', plant: '🌱' },
  { min: 30, level: 2, title: '生活新手', plant: '🌿' },
  { min: 80, level: 3, title: '认真生活', plant: '🪴' },
  { min: 160, level: 4, title: '自律达人', plant: '🌳' },
  { min: 300, level: 5, title: '生活家', plant: '🌸' },
  { min: 500, level: 6, title: '完美主义者', plant: '🌺' },
  { min: 800, level: 7, title: '生活大师', plant: '🏵️' }
]

const ACHIEVEMENTS = [
  {
    id: 'streak_7',
    name: '晨曦微光',
    desc: '连续打卡7天',
    icon: '🌅',
    check: async () => {
      const res = await dbModule.getRecords('habit_records', { limit: 1000 })
      const records = res.data || []
      const dateSet = new Set(records.map(r => r.date))
      let maxStreak = 0
      let currentStreak = 0
      const sorted = [...dateSet].sort()
      for (let i = 0; i < sorted.length; i++) {
        if (i === 0) {
          currentStreak = 1
        } else {
          const prev = new Date(sorted[i - 1])
          const curr = new Date(sorted[i])
          const diff = (curr - prev) / (1000 * 60 * 60 * 24)
          currentStreak = diff === 1 ? currentStreak + 1 : 1
        }
        maxStreak = Math.max(maxStreak, currentStreak)
      }
      return maxStreak >= 7
    }
  },
  {
    id: 'wash_10',
    name: '精致满分女孩',
    desc: '本月洗头达10次',
    icon: '💇',
    check: async () => {
      const now = new Date()
      const monthPrefix = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
      const eventsRes = await dbModule.getRecords('life_events', { limit: 100 })
      const events = eventsRes.data || []
      const washEvent = events.find(e => e.name.includes('洗头') || e.icon === '🚿' || e.icon === '💇')
      if (!washEvent) return false
      const recordsRes = await dbModule.getRecords('life_event_records', { limit: 1000 })
      const records = (recordsRes.data || []).filter(r =>
        r.eventId === washEvent._id && r.date.startsWith(monthPrefix)
      )
      return records.length >= 10
    }
  },
  {
    id: 'weight_down_3',
    name: '身轻如燕',
    desc: '连续3天体重下降',
    icon: '🪶',
    check: async () => {
      const res = await dbModule.getRecords('weights', { orderBy: 'date', order: 'desc', limit: 10 })
      const records = res.data || []
      if (records.length < 4) return false
      const sorted = records.sort((a, b) => a.date.localeCompare(b.date))
      const last4 = sorted.slice(-4)
      let downCount = 0
      for (let i = 1; i < last4.length; i++) {
        if (last4[i].weight < last4[i - 1].weight) downCount++
      }
      return downCount >= 3
    }
  },
  {
    id: 'first_weight',
    name: '迈出第一步',
    desc: '首次记录体重',
    icon: '⚖️',
    check: async () => {
      const res = await dbModule.countRecords('weights')
      return res.total >= 1
    }
  },
  {
    id: 'first_fund',
    name: '理财启蒙',
    desc: '首次记录基金收益',
    icon: '💰',
    check: async () => {
      const res = await dbModule.countRecords('funds')
      return res.total >= 1
    }
  },
  {
    id: 'water_10',
    name: '水润女孩',
    desc: '累计喝水10次',
    icon: '💧',
    check: async () => {
      const count = wx.getStorageSync('water_total_count') || 0
      return count >= 10
    }
  }
]

const EXP_REWARDS = {
  weight: 5,
  water: 5,
  habit: 10,
  fund: 8,
  life_event: 8
}

function getLevel(exp) {
  let result = LEVEL_TABLE[0]
  for (let i = LEVEL_TABLE.length - 1; i >= 0; i--) {
    if (exp >= LEVEL_TABLE[i].min) {
      result = LEVEL_TABLE[i]
      break
    }
  }
  const nextLevel = LEVEL_TABLE.find(l => l.min > exp)
  const progress = nextLevel
    ? Math.min(100, ((exp - result.min) / (nextLevel.min - result.min)) * 100)
    : 100
  return {
    level: result.level,
    title: result.title,
    plant: result.plant,
    progress: Math.round(progress),
    currentExp: exp,
    nextExp: nextLevel ? nextLevel.min : result.min
  }
}

function addExp(action) {
  const reward = EXP_REWARDS[action] || 0
  if (reward === 0) return null
  const profile = wx.getStorageSync('user_profile') || {}
  const oldExp = profile.current_exp || 0
  const oldLevel = getLevel(oldExp).level
  const newExp = oldExp + reward
  const newLevelInfo = getLevel(newExp)
  profile.current_exp = newExp
  profile.level = newLevelInfo.level
  wx.setStorageSync('user_profile', profile)
  return {
    expGained: reward,
    newExp,
    newLevel: newLevelInfo.level,
    leveledUp: newLevelInfo.level > oldLevel,
    levelInfo: newLevelInfo
  }
}

async function checkAchievements() {
  const unlocked = wx.getStorageSync('achievements') || []
  const unlockedIds = new Set(unlocked.map(a => a.id))
  const newAchievements = []

  for (const ach of ACHIEVEMENTS) {
    if (unlockedIds.has(ach.id)) continue
    try {
      const earned = await ach.check()
      if (earned) {
        const record = {
          id: ach.id,
          name: ach.name,
          desc: ach.desc,
          icon: ach.icon,
          unlockedAt: new Date().toISOString()
        }
        newAchievements.push(record)
        unlocked.push(record)
      }
    } catch (err) {
      console.error('检测勋章失败', ach.id, err)
    }
  }

  if (newAchievements.length > 0) {
    wx.setStorageSync('achievements', unlocked)
  }

  return newAchievements
}

function getUnlockedAchievements() {
  return wx.getStorageSync('achievements') || []
}

function getProfile() {
  return wx.getStorageSync('user_profile') || {
    nickname: '小甜女孩',
    avatar: '/images/avatar.png',
    height: 0,
    current_exp: 0,
    level: 1
  }
}

function updateProfile(data) {
  const profile = getProfile()
  const updated = { ...profile, ...data }
  wx.setStorageSync('user_profile', updated)
  return updated
}

module.exports = {
  LEVEL_TABLE,
  ACHIEVEMENTS,
  EXP_REWARDS,
  getLevel,
  addExp,
  checkAchievements,
  getUnlockedAchievements,
  getProfile,
  updateProfile
}
