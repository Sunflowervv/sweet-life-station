const BEAD_PALETTE = [
  [255, 240, 238], [253, 215, 210], [250, 170, 161],
  [247, 99, 96], [255, 139, 136], [255, 192, 189],
  [255, 245, 230], [255, 224, 179], [255, 204, 128],
  [248, 246, 240], [239, 236, 228], [215, 210, 200],
  [153, 222, 159], [189, 237, 194],
  [155, 183, 212], [107, 142, 179], [59, 96, 136],
  [0, 6, 57], [50, 54, 87],
  [255, 255, 255], [0, 0, 0], [128, 128, 128], [192, 192, 192],
  [253, 60, 62], [255, 183, 178],
  [255, 152, 0], [255, 184, 80], [255, 213, 128], [255, 236, 179],
  [255, 235, 59], [255, 241, 118], [205, 220, 57], [156, 204, 101],
  [76, 175, 80], [129, 199, 132], [165, 214, 167],
  [0, 150, 136], [128, 203, 196], [38, 166, 154], [100, 200, 180],
  [3, 169, 244], [100, 181, 246], [144, 202, 249], [179, 229, 252],
  [63, 81, 181], [121, 134, 203], [159, 168, 218], [197, 202, 233],
  [156, 39, 176], [186, 104, 200], [206, 147, 216], [225, 190, 231],
  [233, 30, 99], [240, 98, 146], [244, 143, 177], [248, 187, 208],
  [121, 85, 72], [161, 136, 127], [188, 170, 164], [215, 204, 200],
  [255, 249, 196], [244, 229, 188], [239, 218, 172],
  [92, 97, 134], [63, 81, 120], [144, 164, 196],
  [164, 227, 230], [128, 222, 224], [179, 242, 243], [224, 247, 250],
  [255, 205, 210], [243, 229, 245], [225, 245, 234], [232, 245, 233],
  [255, 224, 178], [255, 204, 153], [230, 185, 150],
  [210, 165, 130], [185, 140, 110], [160, 120, 90],
  [255, 171, 145], [255, 138, 101], [244, 81, 30],
  [230, 74, 25], [191, 54, 12], [139, 69, 19],
  [255, 250, 240], [253, 245, 230], [250, 235, 215], [245, 222, 179]
]

function rgbToLab(r, g, b) {
  r /= 255; g /= 255; b /= 255
  let rr = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92
  let gg = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92
  let bb = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92
  rr *= 100; gg *= 100; bb *= 100
  let x = rr * 0.4124 + gg * 0.3576 + bb * 0.1805
  let y = rr * 0.2126 + gg * 0.7152 + bb * 0.0722
  let z = rr * 0.0193 + gg * 0.1192 + bb * 0.9505
  x /= 95.047; y /= 100.0; z /= 108.883
  x = x > 0.008856 ? Math.pow(x, 1 / 3) : (7.787 * x) + 16 / 116
  y = y > 0.008856 ? Math.pow(y, 1 / 3) : (7.787 * y) + 16 / 116
  z = z > 0.008856 ? Math.pow(z, 1 / 3) : (7.787 * z) + 16 / 116
  return [(116 * y) - 16, 500 * (x - y), 200 * (y - z)]
}

const BEAD_PALETTE_LAB = BEAD_PALETTE.map(c => rgbToLab(c[0], c[1], c[2]))

function findClosestBead(r, g, b) {
  const isWarm = r > g && r > b && r > 120
  const lab = rgbToLab(r, g, b)
  let minDist = Infinity
  let closest = BEAD_PALETTE[0]

  for (let i = 0; i < BEAD_PALETTE.length; i++) {
    const p = BEAD_PALETTE[i]
    const pLab = BEAD_PALETTE_LAB[i]
    let d = (lab[0] - pLab[0]) ** 2 + (lab[1] - pLab[1]) ** 2 + (lab[2] - pLab[2]) ** 2

    if (isWarm) {
      const pr = p[0], pg = p[1], pb = p[2]
      if (pr > pg && pr > pb) {
        d *= 0.7
      } else if (pr < pg && pr < pb) {
        d *= 1.8
      } else if (pg > pr && pg > pb) {
        d *= 1.3
      }
    }

    if (d < minDist) {
      minDist = d
      closest = p
    }
  }
  return closest
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(v => {
    const hex = Math.max(0, Math.min(255, Math.round(v))).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('')
}

function adjustPixel(r, g, b, saturation, contrast) {
  const factor = contrast / 100
  let nr = (r - 128) * factor + 128
  let ng = (g - 128) * factor + 128
  let nb = (b - 128) * factor + 128

  const gray = 0.299 * nr + 0.587 * ng + 0.114 * nb
  const satFactor = saturation / 100
  nr = gray + (nr - gray) * satFactor
  ng = gray + (ng - gray) * satFactor
  nb = gray + (nb - gray) * satFactor

  return [
    Math.max(0, Math.min(255, Math.round(nr))),
    Math.max(0, Math.min(255, Math.round(ng))),
    Math.max(0, Math.min(255, Math.round(nb)))
  ]
}

Page({
  data: {
    imagePath: '',
    hasImage: false,
    hasResult: false,
    cropConfirmed: false,
    gridSize: 32,
    saturation: 120,
    contrast: 115,
    isZoomed: false,
    canvasDisplaySize: 600,
    beadCount: 0,
    colorStats: [],
    savedPatterns: [],
    gridData: null,
    cropTop: 0,
    cropLeft: 0,
    cropSize: 200
  },

  _cropTouch: null,
  _imgDisplayInfo: null,
  _cropRect: null,

  onLoad() {
    const sysInfo = wx.getSystemInfoSync()
    const canvasPx = Math.floor(sysInfo.windowWidth - 48)
    this.setData({ canvasDisplaySize: canvasPx })
    this._canvasPx = canvasPx
    this.loadSavedPatterns()
  },

  loadSavedPatterns() {
    const saved = wx.getStorageSync('saved_beads_patterns') || []
    this.setData({ savedPatterns: saved })
    if (saved.length > 0) {
      setTimeout(() => {
        this.renderPreviews(saved)
      }, 300)
    }
  },

  renderPreviews(patterns) {
    patterns.forEach((pattern) => {
      const ctx = wx.createCanvasContext('preview_' + pattern.id, this)
      const gridSize = pattern.gridSize
      const cellSize = 60 / gridSize
      const scale = 2

      ctx.setFillStyle('#FFFFFF')
      ctx.fillRect(0, 0, 60, 60)

      for (let y = 0; y < gridSize; y++) {
        for (let x = 0; x < gridSize; x++) {
          const color = pattern.gridData[y * gridSize + x]
          const cx = x * cellSize + cellSize / 2
          const cy = y * cellSize + cellSize / 2
          const r = cellSize * 0.42

          ctx.setFillStyle(color)
          ctx.beginPath()
          ctx.arc(cx * scale, cy * scale, Math.max(0.5, r * scale), 0, Math.PI * 2)
          ctx.fill()

          ctx.setFillStyle('rgba(0,6,57,0.2)')
          ctx.beginPath()
          ctx.arc(cx * scale, cy * scale, Math.max(0.3, r * scale * 0.25), 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.draw()
    })
  },

  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          imagePath: res.tempFilePaths[0],
          hasImage: true,
          hasResult: false,
          cropConfirmed: false,
          isZoomed: false,
          gridData: null
        })
        this._imgDisplayInfo = null
      }
    })
  },

  onImageLoad(e) {
    const imgW = e.detail.width
    const imgH = e.detail.height

    const query = wx.createSelectorQuery().in(this)
    query.select('.crop-container').boundingClientRect((rect) => {
      if (!rect) return

      const containerW = rect.width
      const containerH = rect.height
      const imgRatio = imgW / imgH
      const containerRatio = containerW / containerH

      let dispW, dispH, offsetX, offsetY
      if (imgRatio > containerRatio) {
        dispW = containerW
        dispH = containerW / imgRatio
        offsetX = 0
        offsetY = (containerH - dispH) / 2
      } else {
        dispH = containerH
        dispW = containerH * imgRatio
        offsetX = (containerW - dispW) / 2
        offsetY = 0
      }

      this._imgDisplayInfo = {
        dispW, dispH, offsetX, offsetY,
        scaleX: imgW / dispW,
        scaleY: imgH / dispH
      }

      const minSide = Math.min(dispW, dispH)
      const initSize = minSide * 0.75
      const initLeft = offsetX + (dispW - initSize) / 2
      const initTop = offsetY + (dispH - initSize) / 2

      this._cropRect = { left: initLeft, top: initTop, size: initSize }

      this.setData({
        cropLeft: initLeft,
        cropTop: initTop,
        cropSize: initSize
      })
    }).exec()
  },

  onCropTouchStart(e) {
    if (e.touches.length !== 1) return
    const touch = e.touches[0]
    this._cropTouch = {
      startX: touch.clientX,
      startY: touch.clientY,
      startLeft: this._cropRect.left,
      startTop: this._cropRect.top,
      startSize: this._cropRect.size,
      mode: 'move'
    }

    if (e.target.dataset && e.target.dataset.handle) {
      this._cropTouch.mode = 'resize-' + e.target.dataset.handle
    }
  },

  onCropTouchMove(e) {
    if (!this._cropTouch || e.touches.length !== 1) return
    const touch = e.touches[0]
    const dx = touch.clientX - this._cropTouch.startX
    const dy = touch.clientY - this._cropTouch.startY
    const info = this._imgDisplayInfo
    if (!info) return

    const minSize = 40
    const maxLeft = info.offsetX + info.dispW
    const maxTop = info.offsetY + info.dispH

    let newLeft = this._cropTouch.startLeft
    let newTop = this._cropTouch.startTop
    let newSize = this._cropTouch.startSize

    const mode = this._cropTouch.mode

    if (mode === 'move') {
      newLeft = this._cropTouch.startLeft + dx
      newTop = this._cropTouch.startTop + dy

      newLeft = Math.max(info.offsetX, Math.min(newLeft, info.offsetX + info.dispW - newSize))
      newTop = Math.max(info.offsetY, Math.min(newTop, info.offsetY + info.dispH - newSize))
    } else if (mode === 'resize-br') {
      newSize = Math.max(minSize, Math.min(this._cropTouch.startSize + dx, this._cropTouch.startSize + dy))
      newLeft = this._cropTouch.startLeft
      newTop = this._cropTouch.startTop

      if (newLeft + newSize > maxLeft) newSize = maxLeft - newLeft
      if (newTop + newSize > maxTop) newSize = maxTop - newTop
    } else if (mode === 'resize-tl') {
      const delta = Math.min(dx, dy)
      newSize = Math.max(minSize, this._cropTouch.startSize - delta)
      newLeft = this._cropTouch.startLeft + this._cropTouch.startSize - newSize
      newTop = this._cropTouch.startTop + this._cropTouch.startSize - newSize

      if (newLeft < info.offsetX) {
        const diff = info.offsetX - newLeft
        newLeft = info.offsetX
        newSize -= diff
      }
      if (newTop < info.offsetY) {
        const diff = info.offsetY - newTop
        newTop = info.offsetY
        newSize -= diff
      }
    } else if (mode === 'resize-tr') {
      const delta = Math.min(dx, -dy)
      newSize = Math.max(minSize, this._cropTouch.startSize + delta)
      newLeft = this._cropTouch.startLeft
      newTop = this._cropTouch.startTop + this._cropTouch.startSize - newSize

      if (newLeft + newSize > maxLeft) newSize = maxLeft - newLeft
      if (newTop < info.offsetY) {
        const diff = info.offsetY - newTop
        newTop = info.offsetY
        newSize -= diff
      }
    } else if (mode === 'resize-bl') {
      const delta = Math.min(-dx, dy)
      newSize = Math.max(minSize, this._cropTouch.startSize + delta)
      newLeft = this._cropTouch.startLeft + this._cropTouch.startSize - newSize
      newTop = this._cropTouch.startTop

      if (newLeft < info.offsetX) {
        const diff = info.offsetX - newLeft
        newLeft = info.offsetX
        newSize -= diff
      }
      if (newTop + newSize > maxTop) newSize = maxTop - newTop
    }

    this._cropRect = { left: newLeft, top: newTop, size: newSize }
    this.setData({
      cropLeft: newLeft,
      cropTop: newTop,
      cropSize: newSize
    })
  },

  onCropTouchEnd() {
    this._cropTouch = null
  },

  confirmCrop() {
    this.setData({ cropConfirmed: true })
  },

  reCrop() {
    this.setData({
      cropConfirmed: false,
      hasResult: false,
      isZoomed: false,
      gridData: null
    })
  },

  setGridSize(e) {
    const size = parseInt(e.currentTarget.dataset.size)
    this.setData({ gridSize: size, hasResult: false, isZoomed: false })
  },

  onSaturationChange(e) {
    this.setData({ saturation: e.detail.value, hasResult: false })
  },

  onContrastChange(e) {
    this.setData({ contrast: e.detail.value, hasResult: false })
  },

  processBeads() {
    wx.showLoading({ title: '魔法生成中...' })

    const gridSize = this.data.gridSize
    const saturation = this.data.saturation
    const contrast = this.data.contrast
    const imagePath = this.data.imagePath
    const info = this._imgDisplayInfo
    const crop = this._cropRect

    if (!info || !crop) {
      wx.hideLoading()
      wx.showToast({ title: '请先选择裁剪区域', icon: 'none' })
      return
    }

    const srcX = (crop.left - info.offsetX) * info.scaleX
    const srcY = (crop.top - info.offsetY) * info.scaleY
    const srcW = crop.size * info.scaleX
    const srcH = crop.size * info.scaleY

    wx.getImageInfo({
      src: imagePath,
      success: (imgInfo) => {
        const imgW = imgInfo.width
        const imgH = imgInfo.height

        const canvasSize = gridSize * 2
        const hiddenCtx = wx.createCanvasContext('hiddenCanvas', this)
        hiddenCtx.setFillStyle('#FAF9F6')
        hiddenCtx.fillRect(0, 0, canvasSize, canvasSize)
        hiddenCtx.drawImage(imagePath, srcX, srcY, srcW, srcH, 0, 0, canvasSize, canvasSize)
        hiddenCtx.draw(false, () => {
          setTimeout(() => {
            wx.canvasGetImageData({
              canvasId: 'hiddenCanvas',
              x: 0,
              y: 0,
              width: canvasSize,
              height: canvasSize,
              success: (res) => {
                const pixels = res.data
                const gridData = []
                const colorMap = {}
                const scale = canvasSize / gridSize

                for (let gy = 0; gy < gridSize; gy++) {
                  for (let gx = 0; gx < gridSize; gx++) {
                    const sx = Math.floor(gx * scale)
                    const sy = Math.floor(gy * scale)
                    const idx = (sy * canvasSize + sx) * 4

                    const r = pixels[idx]
                    const g = pixels[idx + 1]
                    const b = pixels[idx + 2]
                    const a = pixels[idx + 3]

                    if (a < 30) {
                      gridData.push('#FFFFFF')
                      continue
                    }

                    const [ar, ag, ab] = adjustPixel(r, g, b, saturation, contrast)
                    const [br, bg, bb] = findClosestBead(ar, ag, ab)
                    const hex = rgbToHex(br, bg, bb)
                    gridData.push(hex)

                    if (!colorMap[hex]) {
                      colorMap[hex] = 0
                    }
                    colorMap[hex]++
                  }
                }

                const colorStats = Object.keys(colorMap)
                  .map(color => ({ color, count: colorMap[color] }))
                  .sort((a, b) => b.count - a.count)
                  .slice(0, 12)

                const bgColor = rgbToHex(250, 249, 246)
                const beadCount = gridData.filter(c => c !== '#FFFFFF' && c !== bgColor).length

                this.setData({
                  gridData,
                  hasResult: true,
                  beadCount,
                  colorStats,
                  isZoomed: false
                })

                this.renderBeadsGrid(gridData, gridSize)
                wx.hideLoading()
              },
              fail: () => {
                wx.hideLoading()
                wx.showToast({ title: '处理失败，请重试', icon: 'none' })
              }
            })
          }, 200)
        })
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: '读取图片失败', icon: 'none' })
      }
    })
  },

  renderBeadsGrid(gridData, gridSize) {
    const canvasSize = this._canvasPx || 300
    const cellSize = canvasSize / gridSize
    const ctx = wx.createCanvasContext('beadsCanvas', this)

    ctx.setFillStyle('#FFFFFF')
    ctx.fillRect(0, 0, canvasSize, canvasSize)

    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        const color = gridData[y * gridSize + x]
        const cx = x * cellSize + cellSize / 2
        const cy = y * cellSize + cellSize / 2
        const beadRadius = cellSize * 0.42

        ctx.setFillStyle(color)
        ctx.beginPath()
        ctx.arc(cx, cy, Math.max(1, beadRadius), 0, Math.PI * 2)
        ctx.fill()

        ctx.setFillStyle('rgba(255,255,255,0.18)')
        ctx.beginPath()
        ctx.arc(cx - beadRadius * 0.2, cy - beadRadius * 0.2, Math.max(0.5, beadRadius * 0.4), 0, Math.PI * 2)
        ctx.fill()

        ctx.setFillStyle('rgba(0,0,0,0.06)')
        ctx.beginPath()
        ctx.arc(cx + beadRadius * 0.08, cy + beadRadius * 0.08, Math.max(0.5, beadRadius * 0.88), 0, Math.PI * 2)
        ctx.fill()

        ctx.setFillStyle('rgba(0,6,57,0.2)')
        ctx.beginPath()
        ctx.arc(cx, cy, Math.max(0.3, beadRadius * 0.22), 0, Math.PI * 2)
        ctx.fill()

        ctx.setStrokeStyle('rgba(255,255,255,0.6)')
        ctx.setLineWidth(Math.max(0.3, cellSize * 0.04))
        ctx.beginPath()
        ctx.arc(cx, cy, Math.max(0.3, beadRadius * 0.22), -0.8, 0.8)
        ctx.stroke()
      }
    }

    ctx.draw()
  },

  toggleZoom() {
    this.setData({ isZoomed: !this.data.isZoomed })
  },

  savePattern() {
    if (!this.data.gridData) return

    const patterns = wx.getStorageSync('saved_beads_patterns') || []
    const newPattern = {
      id: Date.now(),
      name: '拼豆图纸 #' + (patterns.length + 1),
      gridSize: this.data.gridSize,
      beadCount: this.data.beadCount,
      gridData: this.data.gridData,
      createdAt: new Date().toLocaleDateString()
    }

    patterns.unshift(newPattern)
    wx.setStorageSync('saved_beads_patterns', patterns)

    this.setData({ savedPatterns: patterns })

    setTimeout(() => {
      this.renderPreviews([newPattern])
    }, 300)

    wx.showToast({ title: '收藏成功 ⭐', icon: 'none' })
  },

  loadPattern(e) {
    const index = e.currentTarget.dataset.index
    const pattern = this.data.savedPatterns[index]
    if (!pattern) return

    this.setData({
      gridData: pattern.gridData,
      gridSize: pattern.gridSize,
      beadCount: pattern.beadCount,
      hasResult: true,
      hasImage: false,
      cropConfirmed: true,
      isZoomed: false
    })

    setTimeout(() => {
      this.renderBeadsGrid(pattern.gridData, pattern.gridSize)
    }, 100)
  },

  deletePattern(e) {
    const index = e.currentTarget.dataset.index
    const patterns = this.data.savedPatterns
    patterns.splice(index, 1)
    wx.setStorageSync('saved_beads_patterns', patterns)
    this.setData({ savedPatterns: patterns })
    wx.showToast({ title: '已删除', icon: 'none' })
  },

  onShareAppMessage() {
    return {
      title: '小甜生活站 - 拼豆工坊',
      path: '/pages/beads/beads'
    }
  }
})
