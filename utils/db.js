let _idCounter = 0

const _getId = () => {
  if (_idCounter === 0) {
    _idCounter = Date.now()
  }
  return String(++_idCounter)
}

const _getCollection = (name) => {
  try {
    const data = wx.getStorageSync('db_' + name)
    return data ? JSON.parse(data) : []
  } catch (e) {
    return []
  }
}

const _saveCollection = (name, data) => {
  try {
    wx.setStorageSync('db_' + name, JSON.stringify(data))
  } catch (e) {
    console.error('存储失败', e)
  }
}

const addRecord = (collectionName, data) => {
  const collection = _getCollection(collectionName)
  const id = _getId()
  const record = {
    _id: id,
    ...data,
    createTime: new Date().toISOString()
  }
  collection.push(record)
  _saveCollection(collectionName, collection)
  return Promise.resolve({ _id: id, errMsg: 'ok' })
}

const getRecords = (collectionName, options = {}) => {
  let collection = _getCollection(collectionName)
  const { where = {}, orderBy = 'createTime', order = 'desc', limit = 20, skip = 0 } = options

  if (Object.keys(where).length > 0) {
    collection = collection.filter(item => {
      return Object.keys(where).every(key => item[key] === where[key])
    })
  }

  collection.sort((a, b) => {
    const va = a[orderBy]
    const vb = b[orderBy]
    if (va < vb) return order === 'asc' ? -1 : 1
    if (va > vb) return order === 'asc' ? 1 : -1
    return 0
  })

  const paged = collection.slice(skip, skip + limit)
  return Promise.resolve({ data: paged, errMsg: 'ok' })
}

const updateRecord = (collectionName, id, data) => {
  const collection = _getCollection(collectionName)
  const index = collection.findIndex(item => item._id === id)
  if (index !== -1) {
    collection[index] = { ...collection[index], ...data }
    _saveCollection(collectionName, collection)
    return Promise.resolve({ errMsg: 'ok' })
  }
  return Promise.reject({ errMsg: 'record not found' })
}

const removeRecord = (collectionName, id) => {
  let collection = _getCollection(collectionName)
  collection = collection.filter(item => item._id !== id)
  _saveCollection(collectionName, collection)
  return Promise.resolve({ errMsg: 'ok' })
}

const countRecords = (collectionName, where = {}) => {
  let collection = _getCollection(collectionName)
  if (Object.keys(where).length > 0) {
    collection = collection.filter(item => {
      return Object.keys(where).every(key => item[key] === where[key])
    })
  }
  return Promise.resolve({ total: collection.length, errMsg: 'ok' })
}

const getAllData = () => {
  const collections = ['weights', 'funds', 'countdowns', 'habits', 'habit_records', 'life_events', 'life_event_records', 'fund_pool']
  const result = {}
  collections.forEach(name => {
    result[name] = _getCollection(name)
  })
  return result
}

const importAllData = (data) => {
  const collections = ['weights', 'funds', 'countdowns', 'habits', 'habit_records', 'life_events', 'life_event_records', 'fund_pool']
  collections.forEach(name => {
    if (data[name] && Array.isArray(data[name])) {
      _saveCollection(name, data[name])
    }
  })
}

const clearAllData = () => {
  const collections = ['weights', 'funds', 'countdowns', 'habits', 'habit_records', 'life_events', 'life_event_records', 'fund_pool']
  collections.forEach(name => {
    wx.removeStorageSync('db_' + name)
  })
}

module.exports = {
  addRecord,
  getRecords,
  updateRecord,
  removeRecord,
  countRecords,
  getAllData,
  importAllData,
  clearAllData
}
