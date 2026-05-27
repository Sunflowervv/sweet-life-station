const formatTime = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return [year, month, day].map(n => n < 10 ? '0' + n : '' + n).join('-')
}

const formatDate = date => {
  const month = date.getMonth() + 1
  const day = date.getDate()
  return [month, day].map(n => n < 10 ? '0' + n : '' + n).join('/')
}

const getDaysDiff = (dateStr1, dateStr2) => {
  const d1 = new Date(dateStr1)
  const d2 = new Date(dateStr2)
  return Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24))
}

const getToday = () => formatTime(new Date())

module.exports = {
  formatTime,
  formatDate,
  getDaysDiff,
  getToday
}
