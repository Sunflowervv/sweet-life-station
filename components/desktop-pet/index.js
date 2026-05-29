const PET_EMOJI = { cat: '🐱', dog: '🐶', rabbit: '🐰' }

const BUBBLE_TEXTS = {
  idle: [
    '今天也要贴贴主人～ ฅ🐾',
    '摸摸头，一切都会好的 💕',
    '有我在，别怕别怕 🛡️',
    '主人最棒啦！继续加油 ✨',
    '要不要休息一下呀？☕'
  ],
  water: [
    '吨吨吨！陪你一起喝水水 🥤',
    '喝水时间到！咕嘟咕嘟 💧',
    '多喝水皮肤才会水灵灵哦 ✨'
  ],
  habit: [
    '打卡成功！主人好自律 🎯',
    '又完成一项！太厉害了 🏆',
    '坚持就是胜利！为你骄傲 💪'
  ],
  fund: [
    '小金库又涨啦？主人是搞钱小能手！💰',
    '财富自由又近了一步 📈',
    '数钱数到手抽筋～ 💎'
  ],
  weight: [
    '体重下降啦！跳舞庆祝 🎉',
    '越来越轻盈了呢 🪶',
    '自律的身材最迷人 💃'
  ],
  sleepy: [
    '主人今天好忙呀，有点想你啦～ 💤',
    '好无聊...快来陪我玩嘛 🥺',
    '等你等得都犯困了... 😴'
  ]
}

const PRAISE_TEXTS = {
  water: [
    '天呐！今天也是被主人的自律彻底惊艳的一天！花花送给你 💐✨',
    '哇～喝水达人就是你！为你骄傲到冒泡泡 🫧✨',
    '今日份的自律满分！小甜守护兽献上最真诚的花花 🌸'
  ],
  fund: [
    '搞钱小能手上线！今天的收益也太棒了吧 💰🎉',
    '财富自由之路又进了一步！花花送给最努力的你 🌷',
    '天呐主人你太厉害了！送你一束发财郁金香 🌹✨'
  ],
  weight: [
    '越来越轻盈了耶！自律的你闪闪发光 ✨🌸',
    '身材管理大师就是你了！花花奖励给最美的你 💐',
    '每一滴汗水都算数！今天的你超美超自律 🌷✨'
  ],
  habit: [
    '打卡完成！坚持的你真的超级无敌酷！🎯💐',
    '又一个目标达成！你是我的骄傲呀～ 🌸✨',
    '自律女王/国王驾到！接受这束专属花花吧 🌹'
  ]
}

const PARTICLE_CONFIGS = {
  bubble: {
    count: 20,
    colors: ['rgba(153,222,159,0.6)', 'rgba(164,227,230,0.5)', 'rgba(255,255,255,0.7)', 'rgba(180,240,255,0.4)', 'rgba(200,255,220,0.5)'],
    sizeRange: [8, 32],
    speedRange: [1.5, 3.5],
    lifeRange: [2500, 5000],
    shape: 'circle'
  },
  petal: {
    count: 28,
    colors: ['rgba(252,228,228,0.9)', 'rgba(255,182,193,0.7)', 'rgba(255,218,233,0.8)', 'rgba(255,160,180,0.6)', 'rgba(255,200,210,0.75)'],
    sizeRange: [12, 28],
    speedRange: [1, 2.5],
    lifeRange: [3000, 6000],
    shape: 'petal'
  },
  star: {
    count: 12,
    colors: ['rgba(255,184,80,0.9)', 'rgba(255,215,0,0.7)', 'rgba(255,230,150,0.6)', 'rgba(255,200,100,0.8)'],
    sizeRange: [6, 18],
    speedRange: [2, 4],
    lifeRange: [1200, 2500],
    shape: 'star'
  },
  heart: {
    count: 10,
    colors: ['rgba(255,105,135,0.9)', 'rgba(255,150,170,0.7)', 'rgba(255,180,190,0.8)'],
    sizeRange: [10, 22],
    speedRange: [1.5, 3],
    lifeRange: [2000, 3500],
    shape: 'heart'
  }
}

const DEFAULT_PET = {
  has_adopted: false,
  pet_type: '',
  pet_name: '',
  level: 1,
  exp: 0,
  max_exp: 100,
  satiety: 80,
  last_interact_time: '',
  unlocked_skins: ['default']
}

const ACTION_CONFIG = {
  idle: { duration: 0, loop: true, next: 'idle' },
  fly: { duration: 0, loop: true, next: 'idle' },
  climb: { duration: 1200, loop: false, next: 'idle' },
  blow: { duration: 900, loop: false, next: 'idle' },
  present: { duration: 1200, loop: false, next: 'idle' },
  love: { duration: 700, loop: false, next: 'idle' },
  bounce: { duration: 600, loop: false, next: 'idle' },
  spin: { duration: 700, loop: false, next: 'idle' },
  sleepy: { duration: 0, loop: true, next: 'sleepy' },
  shake: { duration: 500, loop: false, next: 'idle' }
}

const PET_COLORS = {
  cat: {
    body: '#F8E8D4', bodyDark: '#EDD8C0', belly: '#FFF5EB',
    earInner: '#FFB8B5', nose: '#F76360', blush: 'rgba(255,139,136,0.35)',
    outline: '#000639'
  },
  dog: {
    body: '#F5D49A', bodyDark: '#E8C07E', belly: '#FFF5E0',
    earInner: '#D4A06A', nose: '#000639', blush: 'rgba(255,139,136,0.25)',
    outline: '#000639'
  },
  rabbit: {
    body: '#FCE4E4', bodyDark: '#F2CECE', belly: '#FFF0F0',
    earInner: 'rgba(255,139,136,0.3)', nose: '#F76360', blush: 'rgba(255,139,136,0.4)',
    outline: '#000639'
  }
}

Component({
  properties: {},

  data: {
    petStatus: { ...DEFAULT_PET },
    petEmoji: '🐱',
    showAdoptModal: false,
    selectedPetType: '',
    currentAction: 'idle',
    positionState: 'idle',
    bubbleShow: false,
    bubbleText: '',
    floatText: { text: '', show: false },
    particles: [],
    praiseShow: false,
    praiseText: '',
    _bubbleTimer: null,
    _actionTimer: null,
    _floatTimer: null,
    _particleTimer: null,
    _positionTimer: null,
    _praiseTimer: null
  },

  _canvas: null,
  _ctx: null,
  _canvasWidth: 0,
  _canvasHeight: 0,
  _dpr: 1,
  _animFrameId: null,
  _isRendering: false,
  _actionStartTime: 0,
  _lottieInstance: null,
  _useLottie: false,
  _petX: 0,
  _petY: 0,
  _targetPetX: 0,
  _targetPetY: 0,
  _petScale: 1,
  _particles: [],
  _isParticleActive: false,
  _screenWidth: 375,
  _screenHeight: 667,
  _adoptCanvases: {},
  _adoptAnimId: null,
  _adoptIsRunning: false,
  _adoptPreviewAction: { cat: 'idle', dog: 'idle', rabbit: 'idle' },
  _adoptActionStart: { cat: 0, dog: 0, rabbit: 0 },

  lifetimes: {
    attached() {
      this._loadPetStatus()
      const sys = wx.getSystemInfoSync()
      this._screenWidth = sys.windowWidth
      this._screenHeight = sys.windowHeight
      this._dpr = sys.pixelRatio
    },

    detached() {
      this._clearAllTimers()
      this._stopRenderLoop()
      this._stopAdoptPreviewLoop()
      if (this._lottieInstance) {
        try { this._lottieInstance.destroy() } catch(e) {}
      }
    }
  },

  pageLifetimes: {
    show() {
      this._loadPetStatus()
      this._checkIdleBubble()
      setTimeout(() => { this._initCanvas() }, 100)
    },

    hide() {
      this._clearAllTimers()
      this._stopRenderLoop()
      this._stopAdoptPreviewLoop()
    }
  },

  methods: {
    _loadPetStatus() {
      const pet = wx.getStorageSync('pet_status')
      if (!pet || !pet.has_adopted) {
        this.setData({
          petStatus: { ...DEFAULT_PET },
          showAdoptModal: true,
          petEmoji: '🐱',
          currentAction: 'idle'
        })
        setTimeout(() => { this._initAdoptCanvases() }, 300)
        return
      }
      this._checkSatietyDecay(pet)
      this.setData({
        petStatus: pet,
        petEmoji: PET_EMOJI[pet.pet_type] || '🐱',
        showAdoptModal: false,
        currentAction: 'idle'
      })
    },

    _checkSatietyDecay(pet) {
      const today = this._getToday()
      if (!pet.last_interact_time) {
        pet.last_interact_time = today
        this._savePet(pet)
        return
      }
      const last = new Date(pet.last_interact_time)
      const now = new Date(today)
      const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24))
      if (diffDays >= 2) {
        pet.satiety = Math.max(10, pet.satiety - diffDays * 8)
        this._savePet(pet)
      }
    },

    _checkIdleBubble() {
      const pet = this.data.petStatus
      if (!pet.has_adopted) return
      this._clearTimer('_bubbleTimer')
      const delay = 8000 + Math.random() * 12000
      this.data._bubbleTimer = setTimeout(() => {
        const diffDays = this._getDaysSinceLastInteract()
        let category = 'idle'
        if (diffDays >= 2) category = 'sleepy'
        const texts = BUBBLE_TEXTS[category]
        const text = texts[Math.floor(Math.random() * texts.length)]
        this.showBubble(text)
        if (diffDays >= 2 && pet.satiety < 40) {
          this.triggerAction('sleepy')
        }
      }, delay)
    },

    _getDaysSinceLastInteract() {
      const pet = this.data.petStatus
      if (!pet.last_interact_time) return 0
      const last = new Date(pet.last_interact_time)
      const now = new Date(this._getToday())
      return Math.floor((now - last) / (1000 * 60 * 60 * 24))
    },

    _savePet(pet) {
      wx.setStorageSync('pet_status', pet)
      this.setData({ petStatus: pet })
    },

    _getToday() {
      const d = new Date()
      return d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0')
    },

    _clearTimer(key) {
      if (this.data[key]) {
        clearTimeout(this.data[key])
        this.data[key] = null
      }
    },

    _clearAllTimers() {
      ['_bubbleTimer', '_actionTimer', '_floatTimer', '_particleTimer', '_positionTimer', '_praiseTimer'].forEach(k => this._clearTimer(k))
    },

    _initCanvas() {
      const query = this.createSelectorQuery()
      query.select('#mainCanvas').fields({ node: true, size: true }).exec((res) => {
        if (!res || !res[0] || !res[0].node) return
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = this._dpr

        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)

        this._canvas = canvas
        this._ctx = ctx
        this._canvasWidth = res[0].width
        this._canvasHeight = res[0].height

        this._tryInitLottie(canvas)
        this._updatePetPosition(this.data.positionState, true)
        this._startRenderLoop()
      })
    },

    _tryInitLottie(canvas) {
      try {
        const lottie = require('lottie-miniprogram')
        if (lottie && lottie.loadAnimation) {
          this._lottieLib = lottie
          this._useLottie = false
        }
      } catch(e) {
        this._useLottie = false
      }
    },

    _trySwitchLottie(action) {
      if (!this._lottieLib || !this._canvas) return false
      const petType = this.data.petStatus.pet_type
      const path = '/animations/' + petType + '/' + action + '.json'
      try {
        if (this._lottieInstance) {
          this._lottieInstance.destroy()
          this._lottieInstance = null
        }
        const config = ACTION_CONFIG[action] || ACTION_CONFIG.idle
        this._lottieInstance = this._lottieLib.loadAnimation({
          path: path,
          canvas: this._canvas,
          autoplay: true,
          loop: config.loop
        })
        this._useLottie = true
        return true
      } catch(e) {
        this._useLottie = false
        return false
      }
    },

    _initAdoptCanvases() {
      const types = ['cat', 'dog', 'rabbit']
      const ids = ['adoptCatCanvas', 'adoptDogCanvas', 'adoptRabbitCanvas']
      let loaded = 0

      types.forEach((type, idx) => {
        const query = this.createSelectorQuery()
        query.select('#' + ids[idx]).fields({ node: true, size: true }).exec((res) => {
          if (!res || !res[0] || !res[0].node) return
          const canvas = res[0].node
          const ctx = canvas.getContext('2d')
          const dpr = this._dpr

          canvas.width = res[0].width * dpr
          canvas.height = res[0].height * dpr
          ctx.scale(dpr, dpr)

          this._adoptCanvases[type] = {
            canvas: canvas,
            ctx: ctx,
            width: res[0].width,
            height: res[0].height
          }

          loaded++
          if (loaded === 3) {
            this._adoptPreviewAction = { cat: 'idle', dog: 'idle', rabbit: 'idle' }
            this._adoptActionStart = { cat: Date.now(), dog: Date.now(), rabbit: Date.now() }
            this._startAdoptPreviewLoop()
          }
        })
      })
    },

    _startAdoptPreviewLoop() {
      if (this._adoptIsRunning) return
      this._adoptIsRunning = true
      const loop = () => {
        if (!this._adoptIsRunning) return
        this._renderAdoptPreviews()
        this._adoptAnimId = requestAnimationFrame(loop)
      }
      this._adoptAnimId = requestAnimationFrame(loop)
    },

    _stopAdoptPreviewLoop() {
      this._adoptIsRunning = false
      if (this._adoptAnimId) {
        cancelAnimationFrame(this._adoptAnimId)
        this._adoptAnimId = null
      }
    },

    _renderAdoptPreviews() {
      const now = Date.now()
      const types = ['cat', 'dog', 'rabbit']

      types.forEach(type => {
        const info = this._adoptCanvases[type]
        if (!info) return

        const ctx = info.ctx
        const w = info.width
        const h = info.height

        ctx.clearRect(0, 0, w, h)

        const action = this._adoptPreviewAction[type] || 'idle'
        const startTime = this._adoptActionStart[type] || now
        const elapsed = now - startTime
        const config = ACTION_CONFIG[action] || ACTION_CONFIG.idle
        let progress = config.duration > 0 ? Math.min(elapsed / config.duration, 1) : 0

        ctx.save()
        ctx.translate(w / 2, h / 2 + 8)

        const scale = 0.65
        ctx.scale(scale, scale)

        this._drawPet(ctx, type, 0, 0, action, progress, now)

        if (action !== 'idle' && action === 'love') {
          this._drawAdoptLoveEffect(ctx, progress, now)
        } else if (action !== 'idle' && action === 'fly') {
          this._drawAdoptFlyTrail(ctx, progress, now)
        } else if (action !== 'idle' && action === 'spin') {
          this._drawAdoptSpinSparkle(ctx, progress, now)
        }

        ctx.restore()

        if (progress >= 1 && !config.loop) {
          this._adoptPreviewAction[type] = 'idle'
          this._adoptActionStart[type] = now
        }
      })
    },

    _drawAdoptLoveEffect(ctx, progress, time) {
      const heartCount = 5
      for (let i = 0; i < heartCount; i++) {
        const delay = i * 0.15
        const p = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)))
        if (p <= 0) continue

        const angle = (i / heartCount) * Math.PI * 2 - Math.PI / 2
        const dist = 30 + p * 40
        const x = Math.cos(angle) * dist
        const y = Math.sin(angle) * dist - 20
        const size = (1 - p * 0.5) * 8
        const opacity = 1 - p

        ctx.save()
        ctx.globalAlpha = opacity
        ctx.fillStyle = '#FF6888'
        ctx.strokeStyle = '#000639'
        ctx.lineWidth = 1
        this._drawHeart(ctx, x, y, size)
        ctx.restore()
      }
    },

    _drawAdoptFlyTrail(ctx, progress, time) {
      const trailCount = 8
      for (let i = 0; i < trailCount; i++) {
        const p = i / trailCount
        const angle = progress * Math.PI * 4 + p * Math.PI * 2
        const dist = 20 + p * 25
        const x = Math.cos(angle) * dist
        const y = Math.sin(angle) * dist * 0.5 - 15
        const size = 2 + Math.sin(time * 0.01 + i) * 1

        ctx.save()
        ctx.globalAlpha = 0.6 - p * 0.4
        ctx.fillStyle = 'rgba(255,215,0,0.8)'
        ctx.beginPath()
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    },

    _drawAdoptSpinSparkle(ctx, progress, time) {
      const count = 6
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + progress * Math.PI * 2
        const dist = 25 + Math.sin(time * 0.005 + i) * 5
        const x = Math.cos(angle) * dist
        const y = Math.sin(angle) * dist - 10

        ctx.save()
        ctx.globalAlpha = 0.8
        ctx.fillStyle = '#FFD700'
        this._drawStar(ctx, x, y, 4, 4, 2)
        ctx.restore()
      }
    },

    _startRenderLoop() {
      if (this._isRendering) return
      this._isRendering = true
      this._actionStartTime = Date.now()
      const loop = () => {
        if (!this._isRendering) return
        this._renderFrame()
        this._animFrameId = requestAnimationFrame(loop)
      }
      this._animFrameId = requestAnimationFrame(loop)
    },

    _stopRenderLoop() {
      this._isRendering = false
      if (this._animFrameId) {
        cancelAnimationFrame(this._animFrameId)
        this._animFrameId = null
      }
    },

    _renderFrame() {
      const ctx = this._ctx
      if (!ctx) return

      ctx.clearRect(0, 0, this._canvasWidth, this._canvasHeight)

      if (this._useLottie && this._lottieInstance) return

      const now = Date.now()
      const action = this.data.currentAction
      const config = ACTION_CONFIG[action] || ACTION_CONFIG.idle
      const elapsed = now - this._actionStartTime
      let progress = config.duration > 0 ? Math.min(elapsed / config.duration, 1) : 0

      this._petX += (this._targetPetX - this._petX) * 0.08
      this._petY += (this._targetPetY - this._petY) * 0.08

      this._drawPet(ctx, this.data.petStatus.pet_type, this._petX, this._petY, action, progress, now)
      this._updateAndDrawParticles(ctx, now)

      if (progress >= 1 && !config.loop) {
        this.triggerAction(config.next || 'idle')
      }
    },

    _updatePetPosition(state, instant) {
      const sw = this._screenWidth
      const sh = this._screenHeight
      let x, y
      switch(state) {
        case 'fly':
          x = sw - 70
          y = sh - 220
          break
        case 'climb':
          x = 50
          y = sh - 120
          break
        case 'center':
          x = sw / 2
          y = sh / 2
          break
        default:
          x = sw - 70
          y = sh - 120
      }
      this._targetPetX = x
      this._targetPetY = y
      if (instant) {
        this._petX = x
        this._petY = y
      }
    },

    _drawPet(ctx, type, x, y, action, progress, time) {
      if (!type) return
      ctx.save()
      ctx.translate(x, y)

      const s = this._petScale
      ctx.scale(s, s)

      const breath = Math.sin(time * 0.003) * 2
      const sway = Math.sin(time * 0.002) * 1.5

      let bodyY = breath
      let bodyRot = sway * 0.017
      let headRot = 0
      let eyeState = 'happy'
      let mouthState = 'normal'
      let tailSpeed = 3
      let showBroom = false
      let showFlowers = false
      let scaleX = 1
      let scaleY = 1
      let cheekPuff = 0

      switch(action) {
        case 'fly':
          bodyY = Math.sin(time * 0.002) * 8
          bodyRot = Math.sin(time * 0.0015) * 0.04
          showBroom = true
          tailSpeed = 5
          break
        case 'climb':
          bodyY = -progress * 150
          bodyRot = Math.sin(time * 0.01) * 0.08
          eyeState = 'determined'
          mouthState = 'effort'
          break
        case 'blow':
          scaleX = 1 + Math.sin(time * 0.01) * 0.08
          scaleY = 1 - Math.sin(time * 0.01) * 0.06
          cheekPuff = Math.sin(time * 0.01) * 0.3 + 0.3
          mouthState = 'blow'
          eyeState = 'closed_happy'
          break
        case 'present':
          showFlowers = true
          bodyRot = Math.sin(time * 0.005) * 0.06
          eyeState = 'closed_happy'
          mouthState = 'big_smile'
          break
        case 'love':
          eyeState = 'heart'
          scaleX = 1 + Math.sin(time * 0.005) * 0.05
          scaleY = 1 + Math.sin(time * 0.005) * 0.05
          break
        case 'bounce':
          bodyY = -Math.abs(Math.sin(progress * Math.PI * 2)) * 20
          scaleX = 1 + Math.sin(progress * Math.PI * 2 + Math.PI) * 0.1
          scaleY = 1 - Math.sin(progress * Math.PI * 2 + Math.PI) * 0.1
          break
        case 'spin':
          bodyRot = progress * Math.PI * 2
          break
        case 'sleepy':
          eyeState = 'sleepy'
          bodyRot = Math.sin(time * 0.001) * 0.04
          mouthState = 'yawn'
          break
        case 'shake':
          bodyRot = Math.sin(time * 0.02) * 0.12
          break
      }

      ctx.save()
      ctx.translate(0, bodyY)
      ctx.rotate(bodyRot)
      ctx.scale(scaleX, scaleY)

      if (showBroom) this._drawBroom(ctx, time)
      this._drawPetTail(ctx, type, time, tailSpeed)
      this._drawPetBody(ctx, type, breath)
      this._drawPetHead(ctx, type, headRot, eyeState, mouthState, cheekPuff, time)
      this._drawPetPaws(ctx, type, action, progress, time)
      if (showFlowers) this._drawFlowerBouquet(ctx, progress, time)

      ctx.restore()
      ctx.restore()
    },

    _drawPetBody(ctx, type, breath) {
      const c = PET_COLORS[type]
      if (!c) return

      ctx.save()
      ctx.translate(0, 12 + breath * 0.3)

      const grad = ctx.createLinearGradient(0, -20, 0, 22)
      grad.addColorStop(0, c.body)
      grad.addColorStop(0.6, c.bodyDark)
      grad.addColorStop(1, c.bodyDark)

      ctx.fillStyle = grad
      ctx.strokeStyle = c.outline
      ctx.lineWidth = 2

      if (type === 'cat') {
        this._drawEllipse(ctx, 0, 0, 24, 18)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = c.belly
        ctx.beginPath()
        this._drawEllipse(ctx, 0, 4, 14, 10)
        ctx.fill()
      } else if (type === 'dog') {
        this._drawEllipse(ctx, 0, 0, 22, 17)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = c.belly
        ctx.beginPath()
        this._drawEllipse(ctx, 0, 4, 13, 9)
        ctx.fill()
      } else {
        this._drawEllipse(ctx, 0, 0, 20, 15)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = c.belly
        ctx.beginPath()
        this._drawEllipse(ctx, 0, 4, 12, 8)
        ctx.fill()
      }

      ctx.restore()
    },

    _drawPetHead(ctx, type, headRot, eyeState, mouthState, cheekPuff, time) {
      const c = PET_COLORS[type]
      if (!c) return

      ctx.save()
      ctx.translate(0, -18)
      ctx.rotate(headRot)

      const headR = type === 'cat' ? 22 : type === 'dog' ? 21 : 20
      const grad = ctx.createRadialGradient(-3, -3, 0, 0, 0, headR)
      grad.addColorStop(0, c.body)
      grad.addColorStop(1, c.bodyDark)

      ctx.fillStyle = grad
      ctx.strokeStyle = c.outline
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(0, 0, headR, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      this._drawPetEars(ctx, type, time)
      this._drawPetEyes(ctx, type, eyeState, time)
      this._drawPetNose(ctx, type)
      this._drawPetMouth(ctx, type, mouthState)
      this._drawPetBlush(ctx, type, cheekPuff)
      if (type === 'cat') this._drawCatWhiskers(ctx)

      ctx.restore()
    },

    _drawPetEars(ctx, type, time) {
      const c = PET_COLORS[type]
      ctx.strokeStyle = c.outline
      ctx.lineWidth = 2

      if (type === 'cat') {
        const earWag = Math.sin(time * 0.003) * 0.05
        ctx.save()
        ctx.translate(-14, -18)
        ctx.rotate(-0.3 + earWag)
        ctx.fillStyle = c.body
        ctx.beginPath()
        ctx.moveTo(0, 8)
        ctx.lineTo(-8, -14)
        ctx.lineTo(8, -14)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = c.earInner
        ctx.beginPath()
        ctx.moveTo(0, 4)
        ctx.lineTo(-5, -10)
        ctx.lineTo(5, -10)
        ctx.closePath()
        ctx.fill()
        ctx.restore()

        ctx.save()
        ctx.translate(14, -18)
        ctx.rotate(0.3 - earWag)
        ctx.fillStyle = c.body
        ctx.beginPath()
        ctx.moveTo(0, 8)
        ctx.lineTo(-8, -14)
        ctx.lineTo(8, -14)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = c.earInner
        ctx.beginPath()
        ctx.moveTo(0, 4)
        ctx.lineTo(-5, -10)
        ctx.lineTo(5, -10)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      } else if (type === 'dog') {
        const earFlop = Math.sin(time * 0.004) * 0.08
        ctx.save()
        ctx.translate(-18, -8)
        ctx.rotate(-0.5 + earFlop)
        ctx.fillStyle = c.earInner
        this._drawEllipse(ctx, 0, 6, 8, 14)
        ctx.fill()
        ctx.stroke()
        ctx.restore()

        ctx.save()
        ctx.translate(18, -8)
        ctx.rotate(0.5 - earFlop)
        ctx.fillStyle = c.earInner
        this._drawEllipse(ctx, 0, 6, 8, 14)
        ctx.fill()
        ctx.stroke()
        ctx.restore()
      } else {
        const earWiggle = Math.sin(time * 0.003) * 0.06
        ctx.save()
        ctx.translate(-8, -20)
        ctx.rotate(-0.5 + earWiggle)
        ctx.fillStyle = c.body
        this._drawEllipse(ctx, 0, -12, 7, 18)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = c.earInner
        this._drawEllipse(ctx, 0, -10, 4, 12)
        ctx.fill()
        ctx.restore()

        ctx.save()
        ctx.translate(8, -20)
        ctx.rotate(0.5 - earWiggle)
        ctx.fillStyle = c.body
        this._drawEllipse(ctx, 0, -12, 7, 18)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = c.earInner
        this._drawEllipse(ctx, 0, -10, 4, 12)
        ctx.fill()
        ctx.restore()
      }
    },

    _drawPetEyes(ctx, type, eyeState, time) {
      const c = PET_COLORS[type]
      const eyeSpacing = type === 'cat' ? 9 : type === 'dog' ? 8 : 7

      if (eyeState === 'heart') {
        ctx.fillStyle = '#FF6888'
        ctx.strokeStyle = c.outline
        ctx.lineWidth = 1.5
        this._drawHeart(ctx, -eyeSpacing, -2, 7)
        this._drawHeart(ctx, eyeSpacing, -2, 7)
        return
      }

      if (eyeState === 'happy' || eyeState === 'closed_happy') {
        ctx.strokeStyle = c.outline
        ctx.lineWidth = 2.5
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.arc(-eyeSpacing, -1, 5, Math.PI * 0.15, Math.PI * 0.85)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(eyeSpacing, -1, 5, Math.PI * 0.15, Math.PI * 0.85)
        ctx.stroke()
        return
      }

      if (eyeState === 'sleepy') {
        ctx.strokeStyle = c.outline
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(-eyeSpacing - 4, -1)
        ctx.lineTo(-eyeSpacing + 4, -1)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(eyeSpacing - 4, -1)
        ctx.lineTo(eyeSpacing + 4, -1)
        ctx.stroke()
        return
      }

      if (eyeState === 'determined') {
        ctx.fillStyle = c.outline
        ctx.beginPath()
        ctx.ellipse(-eyeSpacing, -1, 4, 5, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.ellipse(eyeSpacing, -1, 4, 5, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.arc(-eyeSpacing + 1.5, -3, 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(eyeSpacing + 1.5, -3, 2, 0, Math.PI * 2)
        ctx.fill()
        return
      }

      ctx.fillStyle = c.outline
      ctx.beginPath()
      ctx.arc(-eyeSpacing, -1, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(eyeSpacing, -1, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(-eyeSpacing + 1.5, -3, 1.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(eyeSpacing + 1.5, -3, 1.8, 0, Math.PI * 2)
      ctx.fill()
    },

    _drawPetNose(ctx, type) {
      const c = PET_COLORS[type]
      ctx.fillStyle = c.nose
      if (type === 'cat') {
        ctx.beginPath()
        ctx.moveTo(0, 5)
        ctx.lineTo(-3, 2)
        ctx.lineTo(3, 2)
        ctx.closePath()
        ctx.fill()
      } else if (type === 'dog') {
        ctx.beginPath()
        ctx.ellipse(0, 4, 4, 3, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,0.25)'
        ctx.beginPath()
        ctx.ellipse(-1, 3, 1.5, 1, 0, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.beginPath()
        ctx.ellipse(0, 4, 3, 2.5, 0, 0, Math.PI * 2)
        ctx.fill()
      }
    },

    _drawPetMouth(ctx, type, mouthState) {
      const c = PET_COLORS[type]
      ctx.strokeStyle = c.outline
      ctx.lineWidth = 1.5
      ctx.lineCap = 'round'

      if (mouthState === 'blow') {
        ctx.fillStyle = 'rgba(153,222,159,0.4)'
        ctx.beginPath()
        ctx.arc(0, 10, 6, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = c.outline
        ctx.lineWidth = 1.5
        ctx.stroke()
        return
      }

      if (mouthState === 'big_smile') {
        ctx.beginPath()
        ctx.arc(0, 6, 7, 0.1, Math.PI - 0.1)
        ctx.stroke()
        return
      }

      if (mouthState === 'effort') {
        ctx.beginPath()
        ctx.ellipse(0, 8, 4, 3, 0, 0, Math.PI * 2)
        ctx.stroke()
        return
      }

      if (mouthState === 'yawn') {
        ctx.fillStyle = '#FF9B97'
        ctx.beginPath()
        ctx.ellipse(0, 8, 5, 4, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = c.outline
        ctx.stroke()
        return
      }

      if (type === 'cat') {
        ctx.beginPath()
        ctx.moveTo(-4, 8)
        ctx.quadraticCurveTo(-2, 11, 0, 8)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(0, 8)
        ctx.quadraticCurveTo(2, 11, 4, 8)
        ctx.stroke()
      } else if (type === 'dog') {
        ctx.beginPath()
        ctx.arc(0, 7, 4, 0.1, Math.PI - 0.1)
        ctx.stroke()
        ctx.fillStyle = '#FF9B97'
        ctx.beginPath()
        ctx.ellipse(0, 10, 3, 4, 0, 0, Math.PI)
        ctx.fill()
        ctx.strokeStyle = 'rgba(0,6,57,0.2)'
        ctx.stroke()
      } else {
        ctx.beginPath()
        ctx.moveTo(-3, 8)
        ctx.quadraticCurveTo(-1.5, 10, 0, 8)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(0, 8)
        ctx.quadraticCurveTo(1.5, 10, 3, 8)
        ctx.stroke()
      }
    },

    _drawPetBlush(ctx, type, cheekPuff) {
      const c = PET_COLORS[type]
      const blushSize = 5 + cheekPuff * 3
      const spacing = type === 'cat' ? 16 : type === 'dog' ? 15 : 14
      ctx.fillStyle = c.blush
      ctx.beginPath()
      ctx.ellipse(-spacing, 3, blushSize, blushSize * 0.6, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(spacing, 3, blushSize, blushSize * 0.6, 0, 0, Math.PI * 2)
      ctx.fill()
    },

    _drawCatWhiskers(ctx) {
      ctx.strokeStyle = 'rgba(0,6,57,0.25)'
      ctx.lineWidth = 1
      ctx.lineCap = 'round'
      const lines = [
        [-18, 4, -28, 2], [-18, 6, -27, 7], [-17, 8, -26, 11],
        [18, 4, 28, 2], [18, 6, 27, 7], [17, 8, 26, 11]
      ]
      lines.forEach(l => {
        ctx.beginPath()
        ctx.moveTo(l[0], l[1])
        ctx.lineTo(l[2], l[3])
        ctx.stroke()
      })
    },

    _drawPetTail(ctx, type, time, speed) {
      const c = PET_COLORS[type]
      ctx.strokeStyle = c.outline
      ctx.lineWidth = 2

      if (type === 'cat') {
        const wag = Math.sin(time * 0.003 * speed) * 0.4
        ctx.save()
        ctx.translate(22, 8)
        ctx.rotate(wag)
        ctx.fillStyle = c.bodyDark
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(12, -8, 8, -22)
        ctx.quadraticCurveTo(4, -28, 0, -22)
        ctx.quadraticCurveTo(4, -10, -2, 0)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.restore()
      } else if (type === 'dog') {
        const wag = Math.sin(time * 0.003 * speed) * 0.5
        ctx.save()
        ctx.translate(20, 4)
        ctx.rotate(wag - 0.3)
        ctx.fillStyle = c.bodyDark
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(8, -6, 6, -18)
        ctx.quadraticCurveTo(3, -22, 0, -16)
        ctx.quadraticCurveTo(2, -6, -2, 0)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.restore()
      } else {
        ctx.fillStyle = c.body
        ctx.beginPath()
        ctx.arc(18, 16, 6, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = c.outline
        ctx.stroke()
      }
    },

    _drawPetPaws(ctx, type, action, progress, time) {
      const c = PET_COLORS[type]
      ctx.fillStyle = c.bodyDark
      ctx.strokeStyle = c.outline
      ctx.lineWidth = 1.5

      const pawW = type === 'cat' ? 8 : type === 'dog' ? 7 : 7
      const pawH = 5
      const pawSpacing = type === 'cat' ? 12 : type === 'dog' ? 11 : 10
      let pawL_y = 28
      let pawR_y = 28

      if (action === 'climb') {
        const climbPhase = Math.sin(time * 0.01) * 4
        pawL_y = 28 + climbPhase
        pawR_y = 28 - climbPhase
      }

      ctx.beginPath()
      ctx.ellipse(-pawSpacing, pawL_y, pawW, pawH, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(pawSpacing, pawR_y, pawW, pawH, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = 'rgba(255,184,176,0.25)'
      ctx.beginPath()
      ctx.ellipse(-pawSpacing, pawL_y + 1, pawW * 0.6, pawH * 0.5, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(pawSpacing, pawR_y + 1, pawW * 0.6, pawH * 0.5, 0, 0, Math.PI * 2)
      ctx.fill()
    },

    _drawBroom(ctx, time) {
      const floatY = Math.sin(time * 0.003) * 3
      ctx.save()
      ctx.translate(0, 30 + floatY)
      ctx.rotate(-0.15)

      ctx.fillStyle = '#8B6914'
      ctx.strokeStyle = '#000639'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(-3, -40, 6, 45, 2)
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = '#C4A035'
      ctx.beginPath()
      ctx.moveTo(-12, 5)
      ctx.lineTo(12, 5)
      ctx.lineTo(10, 22)
      ctx.quadraticCurveTo(0, 26, -10, 22)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      ctx.strokeStyle = '#8B6914'
      ctx.lineWidth = 1
      for (let i = -8; i <= 8; i += 4) {
        ctx.beginPath()
        ctx.moveTo(i, 5)
        ctx.lineTo(i * 0.8, 20)
        ctx.stroke()
      }

      const sparkTime = time * 0.005
      ctx.fillStyle = 'rgba(255,215,0,0.7)'
      for (let i = 0; i < 3; i++) {
        const sx = Math.sin(sparkTime + i * 2.1) * 15
        const sy = Math.cos(sparkTime + i * 1.7) * 10 + 10
        const ss = 2 + Math.sin(sparkTime + i) * 1
        ctx.beginPath()
        ctx.arc(sx, sy, ss, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.restore()
    },

    _drawFlowerBouquet(ctx, progress, time) {
      const sway = Math.sin(time * 0.004) * 0.1
      ctx.save()
      ctx.translate(20, -5)
      ctx.rotate(sway + 0.3)

      ctx.strokeStyle = '#4A7C3F'
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(0, 10)
      ctx.quadraticCurveTo(-5, 0, -3, -10)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, 10)
      ctx.quadraticCurveTo(5, 0, 3, -10)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, 10)
      ctx.quadraticCurveTo(0, -5, 0, -12)
      ctx.stroke()

      const flowers = [
        { x: -3, y: -14, r: 6, color: '#FF9BB5' },
        { x: 4, y: -12, r: 5, color: '#FFB7C5' },
        { x: 0, y: -16, r: 7, color: '#FF85A2' },
        { x: -6, y: -10, r: 4, color: '#FFC0CB' },
        { x: 6, y: -8, r: 4.5, color: '#FFA0B8' }
      ]

      flowers.forEach(f => {
        ctx.fillStyle = f.color
        ctx.strokeStyle = '#000639'
        ctx.lineWidth = 1.5
        for (let p = 0; p < 5; p++) {
          const angle = (p / 5) * Math.PI * 2 + time * 0.001
          ctx.beginPath()
          ctx.ellipse(
            f.x + Math.cos(angle) * f.r * 0.5,
            f.y + Math.sin(angle) * f.r * 0.5,
            f.r * 0.45, f.r * 0.3,
            angle, 0, Math.PI * 2
          )
          ctx.fill()
          ctx.stroke()
        }
        ctx.fillStyle = '#FFD700'
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r * 0.25, 0, Math.PI * 2)
        ctx.fill()
      })

      ctx.fillStyle = '#5A9C4F'
      ctx.beginPath()
      ctx.ellipse(-8, -2, 5, 3, -0.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(8, 0, 5, 3, 0.4, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    },

    _drawHeart(ctx, x, y, size) {
      ctx.save()
      ctx.translate(x, y)
      ctx.beginPath()
      ctx.moveTo(0, size * 0.3)
      ctx.bezierCurveTo(-size, -size * 0.3, -size * 0.5, -size, 0, -size * 0.4)
      ctx.bezierCurveTo(size * 0.5, -size, size, -size * 0.3, 0, size * 0.3)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    },

    _drawEllipse(ctx, x, y, rx, ry) {
      ctx.beginPath()
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    },

    _emitParticles(type, customCount) {
      const config = PARTICLE_CONFIGS[type]
      if (!config) return
      const count = customCount || config.count
      const cw = this._canvasWidth || this._screenWidth
      const ch = this._canvasHeight || this._screenHeight

      for (let i = 0; i < count; i++) {
        this._particles.push({
          x: Math.random() * cw,
          y: type === 'petal' ? -20 : ch + 20,
          vx: (Math.random() - 0.5) * 1.5 + (type === 'petal' ? (Math.random() - 0.5) * 0.8 : 0),
          vy: -(config.speedRange[0] + Math.random() * (config.speedRange[1] - config.speedRange[0])),
          size: config.sizeRange[0] + Math.random() * (config.sizeRange[1] - config.sizeRange[0]),
          color: config.colors[Math.floor(Math.random() * config.colors.length)],
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 4,
          opacity: 0.85 + Math.random() * 0.15,
          life: config.lifeRange[0] + Math.random() * (config.lifeRange[1] - config.lifeRange[0]),
          born: Date.now(),
          shape: config.shape
        })
      }

      this._isParticleActive = true
      this._clearTimer('_particleTimer')
      this.data._particleTimer = setTimeout(() => {
        this._isParticleActive = false
        this._particles = []
      }, config.lifeRange[1] + 500)
    },

    _updateAndDrawParticles(ctx, now) {
      if (!this._particles.length) return

      const cw = this._canvasWidth
      const ch = this._canvasHeight
      const alive = []

      this._particles.forEach(p => {
        const age = now - p.born
        if (age > p.life) return

        const progress = age / p.life
        let fadeOpacity = p.opacity
        if (progress > 0.65) {
          fadeOpacity = p.opacity * (1 - ((progress - 0.65) / 0.35))
        }

        p.x += p.vx
        p.y += p.vy
        p.rotation += p.rotationSpeed
        p.vx += (Math.random() - 0.5) * 0.08

        if (p.y < -50 || p.x < -50 || p.x > cw + 50) return
        alive.push(p)

        ctx.save()
        ctx.globalAlpha = Math.max(0, fadeOpacity)
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rotation * Math.PI) / 180)

        if (p.shape === 'circle') {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size)
          grad.addColorStop(0, p.color.replace(/[\d.]+\)$/, '0.95)'))
          grad.addColorStop(0.6, p.color)
          grad.addColorStop(1, p.color.replace(/[\d.]+\)$/, '0)'))
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(0, 0, p.size, 0, Math.PI * 2)
          ctx.fill()

          ctx.strokeStyle = 'rgba(255,255,255,0.5)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(-p.size * 0.3, -p.size * 0.3, p.size * 0.25, 0, Math.PI * 2)
          ctx.stroke()

          ctx.strokeStyle = 'rgba(255,255,255,0.25)'
          ctx.lineWidth = 0.5
          ctx.beginPath()
          ctx.arc(p.size * 0.15, p.size * 0.2, p.size * 0.12, 0, Math.PI * 2)
          ctx.stroke()
        } else if (p.shape === 'petal') {
          ctx.fillStyle = p.color
          ctx.beginPath()
          ctx.moveTo(0, -p.size)
          ctx.bezierCurveTo(p.size * 0.8, -p.size * 0.5, p.size * 0.8, p.size * 0.3, 0, p.size)
          ctx.bezierCurveTo(-p.size * 0.8, p.size * 0.3, -p.size * 0.8, -p.size * 0.5, 0, -p.size)
          ctx.fill()
          ctx.strokeStyle = 'rgba(200,140,160,0.3)'
          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.moveTo(0, -p.size * 0.6)
          ctx.quadraticCurveTo(p.size * 0.2, 0, 0, p.size * 0.6)
          ctx.stroke()
        } else if (p.shape === 'star') {
          ctx.fillStyle = p.color
          this._drawStar(ctx, 0, 0, 5, p.size, p.size * 0.45)
        } else if (p.shape === 'heart') {
          ctx.fillStyle = p.color
          this._drawHeart(ctx, 0, 0, p.size * 0.5)
        }

        ctx.restore()
      })

      this._particles = alive
    },

    _drawStar(ctx, cx, cy, spikes, outerR, innerR) {
      let rot = (Math.PI / 2) * 3
      const step = Math.PI / spikes
      ctx.beginPath()
      ctx.moveTo(cx, cy - outerR)
      for (let i = 0; i < spikes; i++) {
        let x = cx + Math.cos(rot) * outerR
        let y = cy + Math.sin(rot) * outerR
        ctx.lineTo(x, y)
        rot += step
        x = cx + Math.cos(rot) * innerR
        y = cy + Math.sin(rot) * innerR
        ctx.lineTo(x, y)
        rot += step
      }
      ctx.closePath()
      ctx.fill()
    },

    triggerAction(action) {
      this._clearTimer('_actionTimer')
      const config = ACTION_CONFIG[action] || ACTION_CONFIG.idle

      this.setData({ currentAction: action })
      this._actionStartTime = Date.now()

      if (!this._trySwitchLottie(action)) {
        this._useLottie = false
      }

      if (!config.loop && config.duration > 0) {
        this.data._actionTimer = setTimeout(() => {
          this.triggerAction(config.next || 'idle')
        }, config.duration)
      }
    },

    setPosition(state, duration) {
      this.setData({ positionState: state })
      this._updatePetPosition(state, false)
      if (duration > 0) {
        this._clearTimer('_positionTimer')
        this.data._positionTimer = setTimeout(() => {
          this.setData({ positionState: 'idle' })
          this._updatePetPosition('idle', false)
        }, duration)
      }
    },

    showBubble(text) {
      this._clearTimer('_bubbleTimer')
      this.setData({ bubbleText: text, bubbleShow: true })
      this.data._bubbleTimer = setTimeout(() => {
        this.setData({ bubbleShow: false })
      }, 4000)
    },

    showFloatText(text) {
      this._clearTimer('_floatTimer')
      this.setData({ floatText: { text, show: true } })
      this.data._floatTimer = setTimeout(() => {
        this.setData({ floatText: { text: '', show: false } })
      }, 1500)
    },

    addExp(amount) {
      const pet = this.data.petStatus
      if (!pet.has_adopted) return
      pet.exp += amount
      pet.last_interact_time = this._getToday()
      while (pet.exp >= pet.max_exp) {
        pet.exp -= pet.max_exp
        pet.level += 1
        pet.max_exp = Math.floor(pet.max_exp * 1.3)
        setTimeout(() => {
          this.showBubble('升级啦！现在是 Lv.' + pet.level + ' 🎉')
          this.triggerAction('bounce')
          this._emitParticles('star', 20)
        }, 500)
      }
      this._savePet(pet)
    },

    addSatiety(amount) {
      const pet = this.data.petStatus
      if (!pet.has_adopted) return
      pet.satiety = Math.min(100, pet.satiety + amount)
      pet.last_interact_time = this._getToday()
      this._savePet(pet)
    },

    onPetTap() {
      const pet = this.data.petStatus
      if (!pet.has_adopted) return
      wx.vibrateShort({ type: 'light' })
      const diffDays = this._getDaysSinceLastInteract()
      let category = 'idle'
      if (diffDays >= 2) category = 'sleepy'
      const texts = BUBBLE_TEXTS[category]
      const text = texts[Math.floor(Math.random() * texts.length)]
      this.showBubble(text)
      this.triggerAction('love')
      this._emitParticles('heart', 6)
      this.addExp(2)
      this.addSatiety(3)
    },

    onBubbleTap() {
      this.setData({ bubbleShow: false })
    },

    onWaterAction() {
      const pet = this.data.petStatus
      if (!pet.has_adopted) return
      const texts = BUBBLE_TEXTS.water
      const text = texts[Math.floor(Math.random() * texts.length)]
      this.showBubble(text)
      this.showFloatText('爱心 +5 💕')
      this.setPosition('center', 2800)
      this.triggerAction('blow')
      this._emitParticles('bubble', 20)
      setTimeout(() => {
        const praises = PRAISE_TEXTS.water
        const praise = praises[Math.floor(Math.random() * praises.length)]
        this._showPraise(praise)
        this.triggerAction('present')
        this._emitParticles('petal', 28)
      }, 900)
      this.addExp(5)
      this.addSatiety(5)
    },

    onHabitAction() {
      const pet = this.data.petStatus
      if (!pet.has_adopted) return
      const texts = BUBBLE_TEXTS.habit
      const text = texts[Math.floor(Math.random() * texts.length)]
      this.showBubble(text)
      this.showFloatText('经验 +10 ⭐')
      this.setPosition('center', 2500)
      this.triggerAction('present')
      this._emitParticles('petal', 24)
      setTimeout(() => {
        const praises = PRAISE_TEXTS.habit
        const praise = praises[Math.floor(Math.random() * praises.length)]
        this._showPraise(praise)
      }, 500)
      this.addExp(10)
      this.addSatiety(6)
    },

    onFundAction() {
      const pet = this.data.petStatus
      if (!pet.has_adopted) return
      const texts = BUBBLE_TEXTS.fund
      const text = texts[Math.floor(Math.random() * texts.length)]
      this.showBubble(text)
      this.showFloatText('金币 +💰')
      this.setPosition('center', 2800)
      this.triggerAction('present')
      this._emitParticles('petal', 26)
      setTimeout(() => {
        const praises = PRAISE_TEXTS.fund
        const praise = praises[Math.floor(Math.random() * praises.length)]
        this._showPraise(praise)
        this._emitParticles('star', 16)
      }, 700)
      this.addExp(8)
      this.addSatiety(4)
    },

    onWeightAction() {
      const pet = this.data.petStatus
      if (!pet.has_adopted) return
      const texts = BUBBLE_TEXTS.weight
      const text = texts[Math.floor(Math.random() * texts.length)]
      this.showBubble(text)
      this.showFloatText('经验 +8 🎉')
      this.setPosition('center', 2500)
      this.triggerAction('present')
      this._emitParticles('petal', 20)
      setTimeout(() => {
        const praises = PRAISE_TEXTS.weight
        const praise = praises[Math.floor(Math.random() * praises.length)]
        this._showPraise(praise)
      }, 500)
      this.addExp(8)
      this.addSatiety(5)
    },

    onPageSwitch() {
      const pet = this.data.petStatus
      if (!pet.has_adopted) return
      this.triggerAction('climb')
      this.setPosition('climb', 1200)
    },

    selectPetType(e) {
      const type = e.currentTarget.dataset.type
      this.setData({ selectedPetType: type })
      this._triggerAdoptPreview(type)
    },

    _triggerAdoptPreview(type) {
      const now = Date.now()
      const ultimateActions = {
        cat: 'love',
        dog: 'fly',
        rabbit: 'spin'
      }
      const action = ultimateActions[type] || 'bounce'
      this._adoptPreviewAction[type] = action
      this._adoptActionStart[type] = now

      const particleTypes = { cat: 'heart', dog: 'star', rabbit: 'petal' }
      this._emitParticles(particleTypes[type] || 'star', 10)
    },

    confirmAdopt() {
      const type = this.data.selectedPetType
      if (!type) return
      const names = { cat: '棉花糖', dog: '小吐司', rabbit: '蜜桃酱' }
      const pet = {
        has_adopted: true,
        pet_type: type,
        pet_name: names[type],
        level: 1,
        exp: 0,
        max_exp: 100,
        satiety: 80,
        last_interact_time: this._getToday(),
        unlocked_skins: ['default']
      }
      this._savePet(pet)
      this._stopAdoptPreviewLoop()
      this._adoptCanvases = {}
      this._emitParticles('star', 18)
      this.setData({
        showAdoptModal: false,
        petEmoji: PET_EMOJI[type],
        currentAction: 'idle'
      })
      wx.vibrateShort({ type: 'medium' })
      setTimeout(() => {
        this.showBubble('你好呀！我是' + names[type] + '，以后请多关照啦 💕')
        this.triggerAction('bounce')
        this._initCanvas()
      }, 300)
    },

    onModalBgTap() {},

    _showPraise(text) {
      this._clearTimer('_praiseTimer')
      this.setData({ praiseText: text, praiseShow: true })
      this.data._praiseTimer = setTimeout(() => {
        this.setData({ praiseShow: false })
      }, 3500)
    },

    onPraiseClose() {
      this.setData({ praiseShow: false })
    }
  }
})
