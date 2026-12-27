;(function () {
  'use strict'

  if (window.TheBikerShare && window.TheBikerShare._initialized) return

  var dataEl = document.getElementById('thebiker-share-data')
  var config = {}
  if (dataEl) {
    try {
      config = JSON.parse(dataEl.textContent || '{}')
    } catch (e) {
      config = {}
    }
  }

  var BRAND = {
    bg: '#080808',
    surface: '#111111',
    accent: '#c80000',
    accentLight: '#ff4d4d',
    accentDark: '#990000',
    white: '#ffffff',
    fontHeading: "'Oswald', 'Bahnschrift Condensed', 'Arial Narrow', sans-serif",
    fontBody: "'Inter', 'Segoe UI', system-ui, sans-serif",
    fontMono: "'JetBrains Mono', 'Cascadia Mono', 'Consolas', monospace"
  }

  var imageCache = {}
  var modalEl = null
  var storyCanvas = null
  var carouselCanvas = null
  var activeTab = 'share'
  var currentSlideIdx = 0
  var slides = []
  var carouselTheme = ''
  var carouselCaption = ''
  var isRendering = false
  var toastTimer = null
  var keydownBound = false

  function resolveUrl(path) {
    if (!path) return ''
    if (/^(https?:|data:|blob:)/.test(path)) return path
    var base = String(config.baseUrl || '').replace(/\/$/, '')
    if (base && path.indexOf(base + '/') === 0) return path
    return base + (path.charAt(0) === '/' ? path : '/' + path)
  }

  function withUtm(source, medium) {
    var raw = config.url || window.location.href
    try {
      var u = new URL(raw, window.location.origin)
      u.searchParams.set('utm_source', source)
      u.searchParams.set('utm_medium', medium)
      u.searchParams.set('utm_campaign', config.slug || 'post')
      return u.toString()
    } catch (e) {
      return raw
    }
  }

  function trackShare(channel, format, count) {
    try {
      if (window.TheBikerBlog && typeof window.TheBikerBlog.track === 'function') {
        window.TheBikerBlog.track('share', 'share_post', channel, count || 1, {
          share_channel: channel,
          share_format: format || 'link',
          share_theme: carouselTheme || 'carbon'
        })
      }
    } catch (e) {}
  }

  function loadImage(src) {
    if (!src) return Promise.resolve(null)
    var resolved = resolveUrl(src)
    if (imageCache[resolved]) return imageCache[resolved]
    imageCache[resolved] = new Promise(function (resolve) {
      var img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = function () { resolve(img) }
      img.onerror = function () { resolve(null) }
      img.src = resolved
    })
    return imageCache[resolved]
  }

  function truncate(str, max) {
    var s = String(str || '').replace(/\s+/g, ' ').trim()
    if (s.length <= max) return s
    return s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'
  }

  function buildFallbackSlides() {
    var list = []
    var hero = config.image || ''
    var cat = String(config.categoryLabel || 'ARTIGO').toUpperCase()
    var readMin = config.readingTime ? config.readingTime + ' MIN DE LEITURA' : 'GUIA THEBIKER'

    list.push({
      type: 'cover',
      eyebrow: cat,
      title: String(config.title || '').toUpperCase(),
      meta: readMin,
      footer: 'DESLIZE →',
      image: hero
    })

    if (config.directAnswer) {
      list.push({
        type: 'text',
        eyebrow: 'RESPOSTA DIRETA',
        title: 'O ESSENCIAL EM 10 SEGUNDOS',
        body: truncate(config.directAnswer, 260),
        footer: 'DESLIZE →'
      })
    }

    var headings = Array.prototype.slice.call(
      document.querySelectorAll('.post-content h2')
    ).filter(function (h) {
      var txt = (h.textContent || '').trim()
      return txt && !/ferramentas e próximos|fontes e referências|perguntas frequentes/i.test(txt)
    }).slice(0, 3)

    if (headings.length) {
      var items = headings.map(function (h, idx) {
        var next = h.nextElementSibling
        var desc = ''
        while (next && next.tagName !== 'H2') {
          if (next.tagName === 'P') {
            desc = truncate(next.textContent || '', 96)
            break
          }
          next = next.nextElementSibling
        }
        return {
          tag: '0' + (idx + 1),
          label: truncate((h.textContent || '').trim(), 54),
          desc: desc || 'Confira os detalhes técnicos completos no artigo.'
        }
      })
      list.push({
        type: 'list',
        eyebrow: 'PONTOS PRINCIPAIS',
        title: 'O QUE VOCÊ VAI VER NO GUIA',
        items: items,
        footer: 'PRÓXIMO PASSO →'
      })
    }

    list.push({
      type: 'cta',
      eyebrow: 'THEBIKER BLOG',
      title: 'QUER LER A ANÁLISE COMPLETA?',
      body: 'Acesse o artigo completo no blog e compare fichas verificadas na TheBiker Shop.',
      cta: 'THEBIKERSHOP.COM.BR • LINK NA BIO',
      sub: 'Salve este post ou mande no grupo do pedal.'
    })

    return list
  }

  function buildFallbackCaption() {
    var summary = truncate(config.directAnswer || '', 240)
    return [
      config.title || '',
      '',
      summary,
      '',
      'Leia o conteúdo completo no link da bio → blog.thebiker.com.br',
      '',
      '#ciclismo #thebiker #mtb #ciclismodeestrada #bike'
    ].join('\n').trim()
  }

  function initSlideState() {
    var c = config.carousel
    if (c && Array.isArray(c.slides) && c.slides.length > 0) {
      carouselTheme = c.theme || 'carbon'
      carouselCaption = String(c.caption || '').trim() || buildFallbackCaption()
      slides = c.slides.map(function (s) {
        return JSON.parse(JSON.stringify(s))
      })
    } else {
      carouselTheme = 'carbon'
      carouselCaption = buildFallbackCaption()
      slides = buildFallbackSlides()
    }
    currentSlideIdx = 0
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n)
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    var radius = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.arcTo(x + w, y, x + w, y + h, radius)
    ctx.arcTo(x + w, y + h, x, y + h, radius)
    ctx.arcTo(x, y + h, x, y, radius)
    ctx.arcTo(x, y, x + w, y, radius)
    ctx.closePath()
  }

  function drawCoverImage(ctx, img, x, y, w, h, alignY, alignX) {
    if (!img) {
      var grad = ctx.createLinearGradient(x, y, x, y + h)
      grad.addColorStop(0, '#1a1a1d')
      grad.addColorStop(1, '#080808')
      ctx.fillStyle = grad
      ctx.fillRect(x, y, w, h)
      return
    }
    var iw = img.naturalWidth || img.width || 1
    var ih = img.naturalHeight || img.height || 1
    var scale = Math.max(w / iw, h / ih)
    var sw = w / scale
    var sh = h / scale
    var sx = (iw - sw) * (typeof alignX === 'number' ? alignX : 0.5)
    var sy = (ih - sh) * (typeof alignY === 'number' ? alignY : 0.5)
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h)
  }

  function makeBlurredCanvas(img, w, h, blurPx, brightness) {
    var off = document.createElement('canvas')
    off.width = w
    off.height = h
    var octx = off.getContext('2d')
    octx.fillStyle = '#080808'
    octx.fillRect(0, 0, w, h)
    if (img) {
      octx.save()
      try {
        octx.filter = 'blur(' + blurPx + 'px) brightness(' + brightness + ') saturate(1.22)'
      } catch (e) {}
      var pad = blurPx * 2.2
      drawCoverImage(octx, img, -pad, -pad, w + pad * 2, h + pad * 2, 0.5)
      octx.restore()
      if (octx.filter === 'none' || typeof octx.filter === 'undefined') {
        octx.fillStyle = 'rgba(8,8,8,' + (1 - brightness * 0.85).toFixed(2) + ')'
        octx.fillRect(0, 0, w, h)
      }
    }
    return off
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' ')
    if (!words.length || (words.length === 1 && !words[0])) return []
    var lines = []
    var current = ''
    for (var i = 0; i < words.length; i++) {
      var test = current ? current + ' ' + words[i] : words[i]
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current)
        current = words[i]
        if (maxLines && lines.length === maxLines - 1) {
          var rest = words.slice(i).join(' ')
          if (ctx.measureText(rest).width > maxWidth) {
            while (rest.length > 3 && ctx.measureText(rest + '…').width > maxWidth) {
              rest = rest.slice(0, -1).replace(/\s+$/, '')
            }
            lines.push(rest + '…')
          } else {
            lines.push(rest)
          }
          return lines
        }
      } else {
        current = test
      }
    }
    if (current) lines.push(current)
    return lines
  }

  function drawGlassCard(ctx, bgSource, x, y, w, h, r, opts) {
    opts = opts || {}
    var isNatal = opts.isNatal

    ctx.save()
    drawRoundedRect(ctx, x, y, w, h, r)
    ctx.shadowColor = 'rgba(0, 0, 0, 0.52)'
    ctx.shadowBlur = 44
    ctx.shadowOffsetY = 18
    ctx.fillStyle = 'rgba(10, 10, 12, 0.55)'
    ctx.fill()
    ctx.restore()

    ctx.save()
    drawRoundedRect(ctx, x, y, w, h, r)
    ctx.clip()

    if (bgSource) {
      ctx.save()
      try {
        ctx.filter = 'blur(22px) saturate(1.35) brightness(0.62)'
      } catch (e) {}
      ctx.drawImage(bgSource, 0, 0, ctx.canvas.width, ctx.canvas.height)
      ctx.restore()
    }

    var fill = ctx.createLinearGradient(x, y, x, y + h)
    fill.addColorStop(0, 'rgba(22, 22, 26, 0.72)')
    fill.addColorStop(1, 'rgba(10, 10, 12, 0.80)')
    ctx.fillStyle = fill
    ctx.fillRect(x, y, w, h)

    // Subtle specular top sheen inside glass
    var sheen = ctx.createLinearGradient(x, y, x, y + Math.min(180, h * 0.35))
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.09)')
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = sheen
    ctx.fillRect(x, y, w, Math.min(180, h * 0.35))


    ctx.restore()

    // Glass border stroke
    ctx.save()
    drawRoundedRect(ctx, x, y, w, h, r)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
  }

  function drawSnowflake(ctx, cx, cy, r, alpha) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.strokeStyle = 'rgba(255, 255, 255, ' + alpha + ')'
    ctx.lineWidth = Math.max(1.4, r * 0.14)
    ctx.lineCap = 'round'
    for (var i = 0; i < 6; i++) {
      ctx.save()
      ctx.rotate((Math.PI / 3) * i)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, -r)
      ctx.moveTo(0, -r * 0.56)
      ctx.lineTo(-r * 0.24, -r * 0.78)
      ctx.moveTo(0, -r * 0.56)
      ctx.lineTo(r * 0.24, -r * 0.78)
      ctx.stroke()
      ctx.restore()
    }
    ctx.restore()
  }

  function drawNatalAtmosphere(ctx, w, h) {
    // Warm golden ambient glow corners
    var g1 = ctx.createRadialGradient(w * 0.88, h * 0.10, 10, w * 0.88, h * 0.10, w * 0.45)
    g1.addColorStop(0, 'rgba(255, 255, 255, 0.07)')
    g1.addColorStop(0.5, 'rgba(200, 0, 0, 0.10)')
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = g1
    ctx.fillRect(0, 0, w, h)

    var g2 = ctx.createRadialGradient(w * 0.12, h * 0.88, 10, w * 0.12, h * 0.88, w * 0.42)
    g2.addColorStop(0, 'rgba(200, 0, 0, 0.24)')
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = g2
    ctx.fillRect(0, 0, w, h)

    // Soft bokeh orbs
    var bokeh = [
      { x: 0.10, y: 0.12, r: 44, c: 'rgba(255, 255, 255, 0.10)' },
      { x: 0.86, y: 0.18, r: 62, c: 'rgba(255, 255, 255, 0.12)' },
      { x: 0.92, y: 0.34, r: 28, c: 'rgba(255, 255, 255, 0.08)' },
      { x: 0.07, y: 0.44, r: 34, c: 'rgba(255, 255, 255, 0.06)' },
      { x: 0.78, y: 0.84, r: 52, c: 'rgba(255, 255, 255, 0.09)' },
      { x: 0.18, y: 0.92, r: 40, c: 'rgba(255, 255, 255, 0.06)' }
    ]
    bokeh.forEach(function (b) {
      var bg = ctx.createRadialGradient(w * b.x, h * b.y, 1, w * b.x, h * b.y, b.r)
      bg.addColorStop(0, b.c)
      bg.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = bg
      ctx.beginPath()
      ctx.arc(w * b.x, h * b.y, b.r, 0, Math.PI * 2)
      ctx.fill()
    })

    // Micro snowflakes placed neatly around edges
    var flakes = [
      { x: 0.09, y: 0.16, r: 14, a: 0.34 },
      { x: 0.90, y: 0.14, r: 18, a: 0.40 },
      { x: 0.93, y: 0.56, r: 12, a: 0.28 },
      { x: 0.06, y: 0.72, r: 15, a: 0.30 },
      { x: 0.84, y: 0.91, r: 13, a: 0.26 },
      { x: 0.22, y: 0.08, r: 9, a: 0.24 }
    ]
    flakes.forEach(function (f) {
      drawSnowflake(ctx, w * f.x, h * f.y, f.r, f.a)
    })

    // Subtle drifting snow dots
    var dots = [
      [0.16, 0.22, 3.2], [0.74, 0.11, 2.8], [0.82, 0.27, 2.2],
      [0.05, 0.31, 2.6], [0.95, 0.42, 3.0], [0.11, 0.62, 2.0],
      [0.88, 0.74, 2.8], [0.28, 0.94, 2.4], [0.64, 0.95, 2.2],
      [0.44, 0.07, 2.0], [0.58, 0.13, 2.4]
    ]
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)'
    dots.forEach(function (d) {
      ctx.beginPath()
      ctx.arc(w * d[0], h * d[1], d[2], 0, Math.PI * 2)
      ctx.fill()
    })
  }

  function drawSantaHat(ctx, x, y, scale) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    ctx.rotate(0.24)

    // Soft cast shadow onto glass corner
    ctx.save()
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)'
    ctx.beginPath()
    ctx.ellipse(-4, 14, 72, 20, -0.02, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // Crimson hat cone body
    var coneGrad = ctx.createLinearGradient(-58, -6, 62, -96)
    coneGrad.addColorStop(0, '#a80000')
    coneGrad.addColorStop(0.45, '#d60b0b')
    coneGrad.addColorStop(1, '#8c0000')
    ctx.fillStyle = coneGrad
    ctx.beginPath()
    ctx.moveTo(-64, 4)
    ctx.bezierCurveTo(-48, -68, 6, -112, 48, -86)
    ctx.bezierCurveTo(72, -72, 92, -36, 98, -10)
    ctx.bezierCurveTo(80, -18, 62, -24, 52, -16)
    ctx.bezierCurveTo(50, -6, 48, 2, 50, 6)
    ctx.closePath()
    ctx.fill()

    // Subtle fabric highlight on cone
    ctx.strokeStyle = 'rgba(255, 190, 190, 0.32)'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-36, -12)
    ctx.bezierCurveTo(-20, -56, 12, -82, 42, -72)
    ctx.stroke()

    // Fluffy scalloped white cuff
    var cuffGrad = ctx.createLinearGradient(0, -14, 0, 24)
    cuffGrad.addColorStop(0, '#ffffff')
    cuffGrad.addColorStop(1, '#dde1e8')
    ctx.fillStyle = cuffGrad
    drawRoundedRect(ctx, -76, -10, 140, 30, 16)
    ctx.fill()

    // Soft cuff puffs along edge
    var puffs = [
      [-60, 5, 15], [-34, 2, 16], [-6, 4, 17], [22, 2, 16], [48, 5, 15]
    ]
    puffs.forEach(function (p) {
      ctx.beginPath()
      ctx.arc(p[0], p[1], p[2], 0, Math.PI * 2)
      ctx.fill()
    })

    // Subtle cuff outline depth
    ctx.strokeStyle = 'rgba(17, 17, 17, 0.08)'
    ctx.lineWidth = 1.5
    drawRoundedRect(ctx, -76, -10, 140, 30, 16)
    ctx.stroke()

    // Pom-pom at drooping tip
    var pomGrad = ctx.createRadialGradient(96, -14, 3, 100, -8, 21)
    pomGrad.addColorStop(0, '#ffffff')
    pomGrad.addColorStop(0.75, '#eef1f6')
    pomGrad.addColorStop(1, '#d3d9e2')
    ctx.fillStyle = pomGrad
    ctx.beginPath()
    ctx.arc(100, -8, 20, 0, Math.PI * 2)
    ctx.fill()

    ctx.restore()
  }

  function drawRealisticSantaHat(ctx, hatImg, cardX, cardY, cardW, cardH, cardR, targetW, angleDeg) {
    var iw = hatImg.naturalWidth || 480
    var ih = hatImg.naturalHeight || 379
    var drawW = targetW || 225
    var drawH = drawW * (ih / iw)
    // Cuff center inside PNG is around (0.38, 0.78); natural cuff slope is ~12°.
    // Extra +34° clockwise (~46° total) hugs the 45° top-right corner diagonal snugly.
    var cuffU = drawW * 0.38
    var cuffV = drawH * 0.78
    var anchorX = cardX + cardW - 64
    var anchorY = cardY + 38
    var rad = ((typeof angleDeg === 'number' ? angleDeg : 34) * Math.PI) / 180

    // Soft contact shadow cast by the white cuff onto the frosted glass card (clipped to card)
    ctx.save()
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardR)
    ctx.clip()
    ctx.translate(anchorX - 8, anchorY + 14)
    ctx.rotate((42 * Math.PI) / 180)
    ctx.scale(1, 0.28)
    var sg = ctx.createRadialGradient(0, 0, 8, 0, 0, drawW * 0.46)
    sg.addColorStop(0, 'rgba(0, 0, 0, 0.68)')
    sg.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)')
    sg.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = sg
    ctx.beginPath()
    ctx.arc(0, 0, drawW * 0.46, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // Hat drawn ON TOP of the glass corner so the cuff physically wraps over the card edge
    ctx.save()
    ctx.translate(anchorX, anchorY)
    ctx.rotate(rad)
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)'
    ctx.shadowBlur = 18
    ctx.shadowOffsetX = -3
    ctx.shadowOffsetY = 9
    ctx.drawImage(hatImg, -cuffU, -cuffV, drawW, drawH)
    ctx.restore()
  }

  function drawLogo(ctx, logoImg, x, y, targetH) {
    if (logoImg) {
      var iw = logoImg.naturalWidth || 575
      var ih = logoImg.naturalHeight || 170
      var w = (iw / ih) * targetH
      ctx.save()
      ctx.shadowColor = 'rgba(0,0,0,0.45)'
      ctx.shadowBlur = 12
      ctx.drawImage(logoImg, x, y, w, targetH)
      ctx.restore()
      return w
    }
    ctx.save()
    ctx.font = '700 ' + Math.round(targetH * 0.78) + 'px ' + BRAND.fontHeading
    ctx.fillStyle = '#ffffff'
    ctx.textBaseline = 'top'
    ctx.fillText('THEBIKER', x, y)
    var tw = ctx.measureText('THEBIKER').width
    ctx.restore()
    return tw
  }

  function drawPill(ctx, text, x, y, opts) {
    opts = opts || {}
    var fontSize = opts.fontSize || 22
    var padX = opts.padX || 22
    var h = opts.height || 46
    ctx.save()
    ctx.font = '700 ' + fontSize + 'px ' + BRAND.fontMono
    var tw = ctx.measureText(text).width
    var pw = tw + padX * 2
    var drawX = opts.alignRight ? x - pw : x
    drawRoundedRect(ctx, drawX, y, pw, h, opts.radius || h / 2)
    ctx.fillStyle = opts.bg || 'rgba(12, 12, 14, 0.65)'
    ctx.fill()
    if (opts.border !== false) {
      ctx.strokeStyle = opts.border || 'rgba(255, 255, 255, 0.22)'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    ctx.fillStyle = opts.color || '#ffffff'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.fillText(text, drawX + padX, y + h / 2 + 1)
    ctx.restore()
    return pw
  }

  function drawProductInset(ctx, img, x, y, w, h, radius, padPx, dark) {
    var rad = radius || 24
    ctx.save()
    drawRoundedRect(ctx, x, y, w, h, rad)
    ctx.shadowColor = 'rgba(0,0,0,0.34)'
    ctx.shadowBlur = 18
    ctx.shadowOffsetY = 6
    if (dark) {
      var bg = ctx.createLinearGradient(x, y, x, y + h)
      bg.addColorStop(0, '#22222a')
      bg.addColorStop(1, '#101014')
      ctx.fillStyle = bg
    } else {
      ctx.fillStyle = '#ffffff'
    }
    ctx.fill()
    if (dark) {
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    ctx.restore()

    ctx.save()
    drawRoundedRect(ctx, x, y, w, h, rad)
    ctx.clip()
    var pad = typeof padPx === 'number' ? padPx : 18
    if (img) {
      var iw = img.naturalWidth || img.width || 1
      var ih = img.naturalHeight || img.height || 1
      var scale = Math.min((w - pad * 2) / iw, (h - pad * 2) / ih)
      var dw = iw * scale
      var dh = ih * scale
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
    }
    ctx.restore()

    ctx.save()
    drawRoundedRect(ctx, x, y, w, h, rad)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'
    ctx.lineWidth = 2.5
    ctx.stroke()
    ctx.restore()
  }

  function renderSlideToCanvas(canvas, slide, index, total, opts) {
    opts = opts || {}
    var w = opts.width || 1080
    var h = opts.height || 1350
    var isStory = h > 1600
    var isNatal = carouselTheme === 'natal'

    canvas.width = w
    canvas.height = h
    var ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = BRAND.bg
    ctx.fillRect(0, 0, w, h)

    var heroSrc = (slide && slide.image) || config.image || ''
    var fallbackHero = config.image || ''

    var itemImageUrls = (slide && slide.type === 'list' && Array.isArray(slide.items))
      ? slide.items.map(function (it) { return it && it.image ? it.image : '' })
      : []

    return Promise.all([
      loadImage(config.logoLight),
      loadImage(fallbackHero),
      heroSrc && heroSrc !== fallbackHero ? loadImage(heroSrc) : Promise.resolve(null),
      isNatal && config.santaHat ? loadImage(config.santaHat) : Promise.resolve(null),
      Promise.all(itemImageUrls.map(function (u) { return u ? loadImage(u) : Promise.resolve(null) })),
      document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()
    ]).then(function (assets) {
      var logoImg = assets[0]
      var heroImg = assets[1]
      var slideImg = assets[2] || heroImg
      var santaHatImg = assets[3]
      var itemImgs = assets[4] || []

      var type = isStory ? 'story' : (slide.type || 'text')
      var pad = 64
      var baseImg = slideImg || heroImg

      if (type === 'cover' || type === 'story') {
        // Full-bleed hero image
        drawCoverImage(ctx, baseImg, 0, 0, w, h, 0.48, slide.focus_x)

        // Dark editorial vignette
        var vig = ctx.createLinearGradient(0, 0, 0, h)
        vig.addColorStop(0, 'rgba(8, 8, 8, 0.72)')
        vig.addColorStop(0.28, 'rgba(8, 8, 8, 0.14)')
        vig.addColorStop(0.56, 'rgba(8, 8, 8, 0.40)')
        vig.addColorStop(1, 'rgba(8, 8, 8, 0.94)')
        ctx.fillStyle = vig
        ctx.fillRect(0, 0, w, h)

        if (isNatal) drawNatalAtmosphere(ctx, w, h)

        // Subtle top-left scrim so the white logo stays readable over bright skies
        var topVig = ctx.createLinearGradient(0, 0, w * 0.65, isStory ? 460 : 280)
        topVig.addColorStop(0, 'rgba(8, 8, 8, 0.72)')
        topVig.addColorStop(0.55, 'rgba(8, 8, 8, 0.28)')
        topVig.addColorStop(1, 'rgba(8, 8, 8, 0)')
        ctx.fillStyle = topVig
        ctx.fillRect(0, 0, w, isStory ? 460 : 280)

        // Top bar
        drawLogo(ctx, logoImg, pad, isStory ? 250 : 62, isStory ? 62 : 56)
        if (!isStory) {
          drawPill(ctx, pad2(index + 1) + ' / ' + pad2(total), w - pad, 66, {
            alignRight: true,
            fontSize: 22,
            height: 46,
            bg: 'rgba(12, 12, 14, 0.62)',
            border: 'rgba(255, 255, 255, 0.24)'
          })
        } else {
          drawPill(ctx, 'THEBIKER BLOG', w - pad, 256, {
            alignRight: true,
            fontSize: 20,
            height: 44,
            bg: 'rgba(12, 12, 14, 0.62)',
            border: 'rgba(255, 255, 255, 0.24)'
          })
        }

        // Measure title & meta before sizing card so there is no blank void
        var cardX = pad
        var cardW = w - pad * 2
        var innerPadX = 52
        var cw = cardW - innerPadX * 2
        var titleStr = String(slide.title || config.title || '').toUpperCase()
        var tFontSize = isStory ? 62 : 56
        var tLineH = isStory ? 68 : 62
        ctx.font = '700 ' + tFontSize + 'px ' + BRAND.fontHeading
        var tLines = wrapLines(ctx, titleStr, cw, 3)
        var metaTxt = String(slide.meta || (config.readingTime ? config.readingTime + ' MIN DE LEITURA' : '')).toUpperCase()
        var cardH = 52 + 72 + tLines.length * tLineH + (metaTxt ? 54 : 24) + 36 + 86
        var cardY = h - cardH - (isStory ? 400 : 68)

        // Offscreen snapshot of cover backdrop so glass card blurs cleanly without self-draw
        var coverSnap = document.createElement('canvas')
        coverSnap.width = w
        coverSnap.height = h
        coverSnap.getContext('2d').drawImage(canvas, 0, 0)

        drawGlassCard(ctx, coverSnap, cardX, cardY, cardW, cardH, 34, { isNatal: isNatal })

        // Realistic Santa hat worn snugly over the top-right corner of the glass card
        if (isNatal && santaHatImg) {
          drawRealisticSantaHat(ctx, santaHatImg, cardX, cardY, cardW, cardH, 34, isStory ? 236 : 225, 34)
        }

        var cx = cardX + innerPadX
        var cy = cardY + 52

        // Category badge
        var badgeTxt = String(slide.eyebrow || config.categoryLabel || 'ARTIGO').toUpperCase()
        drawPill(ctx, badgeTxt, cx, cy, {
          fontSize: 21,
          height: 44,
          radius: 8,
          padX: 20,
          bg: BRAND.accent,
          border: false
        })
        cy += 72

        // Title in Oswald
        ctx.fillStyle = '#ffffff'
        ctx.textBaseline = 'top'
        ctx.font = '700 ' + tFontSize + 'px ' + BRAND.fontHeading
        tLines.forEach(function (line, i) {
          ctx.fillText(line, cx, cy + i * tLineH)
        })
        cy += tLines.length * tLineH + 22

        // Meta line
        if (metaTxt) {
          ctx.font = '600 22px ' + BRAND.fontMono
          ctx.fillStyle = 'rgba(255, 255, 255, 0.78)'
          ctx.fillText(metaTxt, cx, cy)
        }

        // Bottom card divider
        var divY = cardY + cardH - 86
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(cx, divY)
        ctx.lineTo(cx + cw, divY)
        ctx.stroke()

        ctx.font = '500 22px ' + BRAND.fontBody
        ctx.fillStyle = 'rgba(255, 255, 255, 0.80)'
        ctx.textBaseline = 'middle'
        ctx.fillText('blog.thebiker.com.br', cx, divY + 42)

        ctx.font = '700 23px ' + BRAND.fontMono
        ctx.fillStyle = BRAND.accentLight
        ctx.textAlign = 'right'
        ctx.fillText(isStory ? 'CONFIRA NO BLOG ↑' : String(slide.footer || 'DESLIZE →'), cx + cw, divY + 42)
        ctx.textAlign = 'left'

        if (isStory) {
          // Guide zone for Instagram link sticker
          ctx.save()
          var stW = 540
          var stH = 88
          var stX = (w - stW) / 2
          var stY = cardY + cardH + 44
          drawRoundedRect(ctx, stX, stY, stW, stH, 22)
          ctx.setLineDash([12, 10])
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)'
          ctx.lineWidth = 2.5
          ctx.stroke()
          ctx.setLineDash([])
          ctx.font = '600 22px ' + BRAND.fontMono
          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('COLE O STICKER DE LINK AQUI', w / 2, stY + stH / 2)
          ctx.restore()
        }
        return canvas
      }

      // Internal slides (text / list / cta): blurred dark atmospheric hero backdrop
      var blurred = makeBlurredCanvas(baseImg, w, h, 36, 0.34)
      ctx.drawImage(blurred, 0, 0)

      // Ambient radial crimson/gold accents
      var rad = ctx.createRadialGradient(w * 0.85, h * 0.14, 20, w * 0.85, h * 0.14, w * 0.65)
      rad.addColorStop(0, 'rgba(200, 0, 0, 0.24)')
      rad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = rad
      ctx.fillRect(0, 0, w, h)

      if (isNatal) drawNatalAtmosphere(ctx, w, h)

      // Top bar
      if (type !== 'cta') {
        drawLogo(ctx, logoImg, pad, 62, 54)
      }
      drawPill(ctx, pad2(index + 1) + ' / ' + pad2(total), w - pad, 66, {
        alignRight: true,
        fontSize: 22,
        height: 46,
        bg: 'rgba(255, 255, 255, 0.08)',
        border: 'rgba(255, 255, 255, 0.18)'
      })

      if (type === 'cta') {
        var cW = w - pad * 2
        var cH = 760
        var cX = pad
        var cY = Math.round((h - cH) / 2) + 12

        drawGlassCard(ctx, blurred, cX, cY, cW, cH, 36, { isNatal: isNatal })
        if (isNatal && santaHatImg) {
          drawRealisticSantaHat(ctx, santaHatImg, cX, cY, cW, cH, 36, 225, 34)
        }

        // Centered logo inside CTA glass card
        var lH = 78
        if (logoImg) {
          var lW = (logoImg.naturalWidth / logoImg.naturalHeight) * lH
          ctx.drawImage(logoImg, w / 2 - lW / 2, cY + 78, lW, lH)
        }

        // Accent bar
        ctx.fillStyle = BRAND.accent
        drawRoundedRect(ctx, w / 2 - 48, cY + 190, 96, 7, 4)
        ctx.fill()

        ctx.textAlign = 'center'
        ctx.textBaseline = 'top'

        ctx.font = '700 22px ' + BRAND.fontMono
        ctx.fillStyle = BRAND.accentLight
        ctx.fillText(String(slide.eyebrow || 'PRÓXIMO PASSO').toUpperCase(), w / 2, cY + 224)

        ctx.font = '700 58px ' + BRAND.fontHeading
        ctx.fillStyle = '#ffffff'
        var ctaTitleLines = wrapLines(ctx, String(slide.title || '').toUpperCase(), cW - 120, 3)
        ctaTitleLines.forEach(function (ln, i) {
          ctx.fillText(ln, w / 2, cY + 276 + i * 64)
        })

        var bodyY = cY + 276 + ctaTitleLines.length * 64 + 28
        ctx.font = '400 29px ' + BRAND.fontBody
        ctx.fillStyle = 'rgba(255, 255, 255, 0.84)'
        var bodyLines = wrapLines(ctx, slide.body || '', cW - 140, 3)
        bodyLines.forEach(function (ln, i) {
          ctx.fillText(ln, w / 2, bodyY + i * 42)
        })

        // Red CTA bar button
        var btnW = cW - 128
        var btnH = 88
        var btnX = w / 2 - btnW / 2
        var btnY = cY + cH - 148
        ctx.save()
        drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 20)
        ctx.fillStyle = BRAND.accent
        ctx.shadowColor = 'rgba(200, 0, 0, 0.45)'
        ctx.shadowBlur = 24
        ctx.shadowOffsetY = 8
        ctx.fill()
        ctx.restore()

        ctx.font = '700 26px ' + BRAND.fontMono
        ctx.fillStyle = '#ffffff'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(slide.cta || 'THEBIKERSHOP.COM.BR • LINK NA BIO').toUpperCase(), w / 2, btnY + btnH / 2 + 1)

        // Footer sub line
        ctx.font = '500 24px ' + BRAND.fontBody
        ctx.fillStyle = 'rgba(255, 255, 255, 0.80)'
        ctx.fillText(slide.sub || 'Salve este post ou mande no grupo do pedal.', w / 2, h - 76)
        ctx.textAlign = 'left'
        return canvas
      }

      // Text or List slide glass card
      var panelX = pad
      var panelW = w - pad * 2
      var panelY = 166
      var panelH = h - panelY - 124

      drawGlassCard(ctx, blurred, panelX, panelY, panelW, panelH, 36, { isNatal: isNatal })

      var px = panelX + 54
      var pw = panelW - 108
      var py = panelY + 54

      // Header row inside panel (per-item photos take priority over single header inset)
      var hasItemImages = Boolean(type === 'list' && Array.isArray(slide.items) && itemImgs.some(Boolean))
      var hasInset = Boolean(type === 'list' && !hasItemImages && slide.image && slideImg)
      var textColW = hasInset ? pw - 236 : pw

      // Accent stripe + eyebrow
      ctx.fillStyle = BRAND.accent
      drawRoundedRect(ctx, px, py + 10, 48, 5, 3)
      ctx.fill()

      ctx.font = '700 22px ' + BRAND.fontMono
      ctx.fillStyle = BRAND.accentLight
      ctx.textBaseline = 'top'
      ctx.fillText(String(slide.eyebrow || '').toUpperCase(), px + 62, py)
      py += 46

      // Slide Title
      ctx.font = '700 ' + (hasInset ? 50 : (hasItemImages ? 52 : 58)) + 'px ' + BRAND.fontHeading
      ctx.fillStyle = '#ffffff'
      var hLines = wrapLines(ctx, String(slide.title || '').toUpperCase(), textColW, hasItemImages ? 2 : 3)
      var hStep = hasInset ? 56 : (hasItemImages ? 58 : 64)
      hLines.forEach(function (ln, i) {
        ctx.fillText(ln, px, py + i * hStep)
      })

      if (hasInset) {
        drawProductInset(ctx, slideImg, px + pw - 208, panelY + 46, 208, 208)
        if (slide.image_label) {
          ctx.font = '500 17px ' + BRAND.fontMono
          ctx.fillStyle = 'rgba(255, 255, 255, 0.58)'
          ctx.textAlign = 'center'
          ctx.fillText(truncate(slide.image_label, 24), px + pw - 104, panelY + 266)
          ctx.textAlign = 'left'
        }
        py = Math.max(py + hLines.length * hStep + 34, panelY + 318)
      } else {
        py += hLines.length * hStep + (hasItemImages ? 30 : 34)
      }

      if (type === 'list' && Array.isArray(slide.items)) {
        var availH = (panelY + panelH - 46) - py
        var itemCount = slide.items.length
        var gap = hasItemImages ? 22 : 20
        var maxRow = hasItemImages ? (itemCount <= 2 ? 290 : 235) : 182
        var rowH = Math.min(maxRow, Math.floor((availH - gap * (itemCount - 1)) / Math.max(1, itemCount)))

        slide.items.forEach(function (item, idx) {
          var ry = py + idx * (rowH + gap)
          drawRoundedRect(ctx, px, ry, pw, rowH, 24)
          ctx.fillStyle = 'rgba(255, 255, 255, 0.065)'
          ctx.fill()
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
          ctx.lineWidth = 1.5
          ctx.stroke()

          if (hasItemImages) {
            var thumbSize = Math.min(rowH - 28, 210)
            var thumbX = px + 18
            var thumbY = ry + Math.round((rowH - thumbSize) / 2)
            drawProductInset(ctx, itemImgs[idx], thumbX, thumbY, thumbSize, thumbSize, 20, 12, carouselTheme === 'carbon')

            var tx = thumbX + thumbSize + 28
            var tw = pw - (thumbSize + 18 + 28 + 24)
            var tagTxt = String(item.tag || pad2(idx + 1))

            ctx.font = '700 22px ' + BRAND.fontMono
            var pillW = Math.max(118, ctx.measureText(tagTxt).width + 32)
            var pillH = 40

            ctx.font = '700 32px ' + BRAND.fontHeading
            var tLines = wrapLines(ctx, String(item.label || '').toUpperCase(), tw, 2)
            ctx.font = '400 23px ' + BRAND.fontBody
            var dLines = wrapLines(ctx, item.desc || '', tw, 2)

            var tLineH = 36
            var dLineH = 30
            var totalStackH = pillH + 10 + tLines.length * tLineH + (dLines.length ? 8 + dLines.length * dLineH : 0)
            var sy = ry + Math.round((rowH - totalStackH) / 2)

            // Compact red price/tag pill
            drawRoundedRect(ctx, tx, sy, pillW, pillH, 10)
            ctx.fillStyle = isNatal ? 'rgba(200, 0, 0, 0.90)' : BRAND.accent
            ctx.fill()
            ctx.font = '700 22px ' + BRAND.fontMono
            ctx.fillStyle = '#ffffff'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(tagTxt, tx + pillW / 2, sy + pillH / 2 + 1)
            ctx.textAlign = 'left'

            // Product title
            ctx.textBaseline = 'top'
            ctx.font = '700 32px ' + BRAND.fontHeading
            ctx.fillStyle = '#ffffff'
            var labelY = sy + pillH + 10
            tLines.forEach(function (tl, ti) {
              ctx.fillText(tl, tx, labelY + ti * tLineH)
            })

            // Description
            if (dLines.length) {
              ctx.font = '400 23px ' + BRAND.fontBody
              ctx.fillStyle = 'rgba(255, 255, 255, 0.80)'
              var descY = labelY + tLines.length * tLineH + 8
              dLines.forEach(function (dl, di) {
                ctx.fillText(dl, tx, descY + di * dLineH)
              })
            }
          } else {
            // Classic row without per-item image (auto-extracted fallback slides)
            var tagTxt2 = String(item.tag || pad2(idx + 1))
            var isPrice = /R\$/.test(tagTxt2)
            var tagBoxW = isPrice ? 168 : 74
            drawRoundedRect(ctx, px + 22, ry + (rowH - 58) / 2, tagBoxW, 58, 14)
            ctx.fillStyle = isNatal ? 'rgba(200, 0, 0, 0.88)' : BRAND.accent
            ctx.fill()

            ctx.font = '700 ' + (isPrice ? 24 : 26) + 'px ' + BRAND.fontMono
            ctx.fillStyle = '#ffffff'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(tagTxt2, px + 22 + tagBoxW / 2, ry + rowH / 2 + 1)
            ctx.textAlign = 'left'

            var tx2 = px + 22 + tagBoxW + 26
            var tw2 = pw - (22 + tagBoxW + 26 + 24)
            ctx.textBaseline = 'top'
            ctx.font = '700 31px ' + BRAND.fontHeading
            var titleLines = wrapLines(ctx, String(item.label || '').toUpperCase(), tw2, 1)
            ctx.font = '400 24px ' + BRAND.fontBody
            var descLines = wrapLines(ctx, item.desc || '', tw2, 2)

            var blockH = 38 + (descLines.length ? descLines.length * 31 + 4 : 0)
            var ty = ry + (rowH - blockH) / 2

            ctx.font = '700 31px ' + BRAND.fontHeading
            ctx.fillStyle = '#ffffff'
            ctx.fillText(titleLines[0] || '', tx2, ty)

            ctx.font = '400 24px ' + BRAND.fontBody
            ctx.fillStyle = 'rgba(255, 255, 255, 0.80)'
            descLines.forEach(function (dl, di) {
              ctx.fillText(dl, tx2, ty + 40 + di * 31)
            })
          }
        })
      } else {
        // Text body
        ctx.font = '400 33px ' + BRAND.fontBody
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)'
        var bodyLines2 = wrapLines(ctx, slide.body || '', pw, 8)
        bodyLines2.forEach(function (ln, i) {
          ctx.fillText(ln, px, py + i * 50)
        })
      }

      // Bottom footer outside card
      var fy = h - 72
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(pad, fy - 24)
      ctx.lineTo(w - pad, fy - 24)
      ctx.stroke()

      ctx.font = '500 22px ' + BRAND.fontBody
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)'
      ctx.textBaseline = 'middle'
      var footerBrand = isNatal
        ? 'Especial de Natal • TheBiker Blog'
        : ((config.carousel && config.carousel.footer_label) || 'Guia Técnico TheBiker')
      ctx.fillText(footerBrand, pad, fy + 8)

      ctx.font = '700 23px ' + BRAND.fontMono
      ctx.fillStyle = 'rgba(255, 255, 255, 0.90)'
      ctx.textAlign = 'right'
      ctx.fillText(String(slide.footer || 'DESLIZE →').toUpperCase(), w - pad, fy + 8)
      ctx.textAlign = 'left'

      return canvas
    })
  }

  function canvasToBlob(canvas) {
    return new Promise(function (resolve) {
      if (canvas.toBlob) {
        canvas.toBlob(function (b) { resolve(b) }, 'image/png', 1.0)
      } else {
        resolve(null)
      }
    })
  }

  function downloadCanvas(canvas, filename) {
    return canvasToBlob(canvas).then(function (blob) {
      if (!blob) return false
      var url = URL.createObjectURL(blob)
      var a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(function () { URL.revokeObjectURL(url) }, 1500)
      return true
    })
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true }).catch(function () { return fallbackCopy(text) })
    }
    return Promise.resolve(fallbackCopy(text))
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.left = '-9999px'
      document.body.appendChild(ta)
      ta.select()
      var ok = document.execCommand('copy')
      document.body.removeChild(ta)
      return ok
    } catch (e) {
      return false
    }
  }

  function showToast(msg) {
    if (!modalEl) return
    var toast = modalEl.querySelector('#tb-share-toast')
    if (!toast) return
    toast.textContent = msg
    toast.classList.add('is-visible')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible')
    }, 3000)
  }

  function renderActiveStory() {
    if (!storyCanvas) return Promise.resolve()
    var box = storyCanvas.parentNode
    if (box) box.classList.add('is-rendering')
    var cover = slides[0] || {
      type: 'cover',
      eyebrow: config.categoryLabel,
      title: config.title,
      meta: config.readingTime + ' MIN DE LEITURA',
      image: config.image
    }
    return renderSlideToCanvas(storyCanvas, cover, 0, slides.length, {
      width: 1080,
      height: 1920
    }).finally(function () {
      if (box) box.classList.remove('is-rendering')
    })
  }

  function renderActiveCarouselSlide() {
    if (!carouselCanvas || !slides.length) return Promise.resolve()
    if (isRendering) return Promise.resolve()
    isRendering = true
    var box = carouselCanvas.parentNode
    if (box) box.classList.add('is-rendering')
    var slide = slides[currentSlideIdx]
    return renderSlideToCanvas(carouselCanvas, slide, currentSlideIdx, slides.length, {
      width: 1080,
      height: 1350
    }).finally(function () {
      isRendering = false
      if (box) box.classList.remove('is-rendering')
    })
  }

  function syncCarouselUi() {
    if (!modalEl) return
    var counter = modalEl.querySelector('#tb-carousel-counter')
    if (counter) counter.textContent = pad2(currentSlideIdx + 1) + ' / ' + pad2(slides.length)

    var dots = modalEl.querySelector('#tb-carousel-dots')
    if (dots) {
      dots.innerHTML = slides.map(function (_, i) {
        return '<button type="button" class="tb-share-dot' + (i === currentSlideIdx ? ' is-active' : '') + '" data-slide-dot="' + i + '" aria-label="Slide ' + (i + 1) + '"></button>'
      }).join('')
    }

    var prevBtn = modalEl.querySelector('#tb-slide-prev')
    var nextBtn = modalEl.querySelector('#tb-slide-next')
    var atStart = currentSlideIdx <= 0
    var atEnd = currentSlideIdx >= slides.length - 1
    if (prevBtn) {
      prevBtn.disabled = atStart
      prevBtn.setAttribute('aria-disabled', String(atStart))
    }
    if (nextBtn) {
      nextBtn.disabled = atEnd
      nextBtn.setAttribute('aria-disabled', String(atEnd))
    }

    var slide = slides[currentSlideIdx] || {}
    var titleInput = modalEl.querySelector('#tb-edit-title')
    var bodyInput = modalEl.querySelector('#tb-edit-body')
    var bodyWrap = modalEl.querySelector('#tb-edit-body-wrap')
    if (titleInput) titleInput.value = slide.title || ''
    if (bodyInput && bodyWrap) {
      if (slide.type === 'list') {
        bodyWrap.style.display = 'none'
      } else {
        bodyWrap.style.display = ''
        bodyInput.value = slide.body || slide.meta || ''
        bodyInput.style.height = 'auto'
        bodyInput.style.height = Math.min(Math.max(bodyInput.scrollHeight, 64), 180) + 'px'
      }
    }
  }

  function setTab(tab) {
    activeTab = tab
    if (!modalEl) return
    modalEl.querySelectorAll('[data-tb-tab]').forEach(function (btn) {
      var active = btn.getAttribute('data-tb-tab') === tab
      btn.classList.toggle('is-active', active)
      btn.setAttribute('aria-selected', active ? 'true' : 'false')
    })
    modalEl.querySelectorAll('[data-tb-panel]').forEach(function (panel) {
      panel.classList.toggle('is-active', panel.getAttribute('data-tb-panel') === tab)
    })
    if (tab === 'share') {
      renderActiveStory()
    } else {
      syncCarouselUi()
      renderActiveCarouselSlide()
    }
  }

  function buildModal() {
    if (modalEl) return modalEl
    initSlideState()

    var natalBadge = carouselTheme === 'natal'
      ? '<span class="tb-share-badge-natal">Edição Especial de Natal</span>'
      : ''
    var isComparison = config.shareVariant === 'comparison'
    var shareHint = isComparison
      ? 'Pronto para mandar em grupos de pedal ou postar nos Stories com a comparação.'
      : 'Pronto para mandar em grupos de pedal ou postar direto nos Stories da loja.'
    var copyLinkLabel = isComparison ? 'Copiar link da comparação' : 'Copiar link do artigo'
    var copyLinkSub = isComparison ? 'Link com UTM para abrir esta comparação' : 'Com UTM para rastrear no Analytics'
    var captionSub = isComparison ? 'Resumo das diferenças + link + hashtags' : 'Resumo + CTA TheBiker Shop + hashtags'

    modalEl = document.createElement('div')
    modalEl.id = 'tb-share-modal'
    modalEl.className = 'tb-share-modal'
    modalEl.setAttribute('role', 'dialog')
    modalEl.setAttribute('aria-modal', 'true')
    modalEl.setAttribute('aria-labelledby', 'tb-share-modal-title')
    modalEl.innerHTML = [
      '<div class="tb-share-backdrop" data-tb-close></div>',
      '<div class="tb-share-sheet">',
      '  <div class="tb-share-header">',
      '    <div>',
      '      <div class="tb-share-eyebrow">THEBIKER • CARBON GLASS ' + natalBadge + '</div>',
      '      <h2 id="tb-share-modal-title" class="tb-share-title">Compartilhar &amp; Carrossel IG</h2>',
      '    </div>',
      '    <button type="button" class="tb-share-close" data-tb-close aria-label="Fechar">×</button>',
      '  </div>',
      '  <div class="tb-share-tabs" role="tablist">',
      '    <button type="button" role="tab" class="tb-share-tab is-active" data-tb-tab="share" aria-selected="true">Compartilhar &amp; Story</button>',
      '    <button type="button" role="tab" class="tb-share-tab" data-tb-tab="carousel" aria-selected="false">Carrossel IG (' + slides.length + ' slides)</button>',
      '  </div>',
      '  <div class="tb-share-body">',
      '    <section class="tb-share-panel is-active" data-tb-panel="share">',
      '      <div class="tb-share-grid">',
      '        <div class="tb-share-preview-box tb-share-preview-box--story">',
      '          <canvas id="tb-story-canvas" width="1080" height="1920"></canvas>',
      '        </div>',
      '        <div class="tb-share-actions">',
      '          <p class="tb-share-hint">' + shareHint + '</p>',
      '          <button type="button" class="tb-share-action tb-share-action--wa" id="tb-btn-whatsapp">',
      '            <span><strong>WhatsApp Inteligente</strong><small>Mensagem pronta + resumo + link medido</small></span>',
      '          </button>',
      '          <button type="button" class="tb-share-action tb-share-action--ig" id="tb-btn-story">',
      '            <span><strong>Stories do Instagram (9:16)</strong><small>Copia o link com UTM e gera a arte PNG</small></span>',
      '          </button>',
      '          <button type="button" class="tb-share-action" id="tb-btn-copy">',
      '            <span><strong>' + copyLinkLabel + '</strong><small>' + copyLinkSub + '</small></span>',
      '          </button>',
      '          <button type="button" class="tb-share-action" id="tb-btn-native">',
      '            <span><strong>Mais aplicativos</strong><small>Abrir menu nativo do dispositivo</small></span>',
      '          </button>',
      '        </div>',
      '      </div>',
      '    </section>',
      '    <section class="tb-share-panel" data-tb-panel="carousel">',
      '      <div class="tb-share-grid tb-share-grid--carousel">',
      '        <div class="tb-share-carousel-col">',
      '          <div class="tb-share-preview-box tb-share-preview-box--carousel">',
      '            <canvas id="tb-carousel-canvas" width="1080" height="1350"></canvas>',
      '          </div>',
      '          <div class="tb-share-carousel-nav">',
      '            <button type="button" class="tb-share-nav-btn" id="tb-slide-prev">← Anterior</button>',
      '            <div class="tb-share-dots-wrap">',
      '              <span id="tb-carousel-counter" class="tb-share-counter">01 / ' + pad2(slides.length) + '</span>',
      '              <div id="tb-carousel-dots" class="tb-share-dots"></div>',
      '            </div>',
      '            <button type="button" class="tb-share-nav-btn" id="tb-slide-next">Próximo →</button>',
      '          </div>',
      '        </div>',
      '        <div class="tb-share-actions">',
      '          <div class="tb-share-edit-card">',
      '            <label class="tb-share-label" for="tb-edit-title">Editar título do slide atual</label>',
      '            <input id="tb-edit-title" class="tb-share-input" type="text">',
      '            <div id="tb-edit-body-wrap">',
      '              <label class="tb-share-label" for="tb-edit-body">Texto / meta</label>',
      '              <textarea id="tb-edit-body" class="tb-share-textarea" rows="3"></textarea>',
      '            </div>',
      '          </div>',
      '          <button type="button" class="tb-share-action tb-share-action--primary" id="tb-btn-download-all">',
      '            <span><strong>Baixar todos os ' + slides.length + ' slides (PNG)</strong><small>Pronto em 1080×1350 (4:5) para o feed</small></span>',
      '          </button>',
      '          <button type="button" class="tb-share-action" id="tb-btn-download-one">',
      '            <span><strong>Baixar apenas este slide</strong><small>Salva o PNG exibido acima</small></span>',
      '          </button>',
      '          <button type="button" class="tb-share-action" id="tb-btn-copy-caption">',
      '            <span><strong>Copiar legenda pronta</strong><small>' + captionSub + '</small></span>',
      '          </button>',
      '        </div>',
      '      </div>',
      '    </section>',
      '  </div>',
      '  <div id="tb-share-toast" class="tb-share-toast" role="status" aria-live="polite"></div>',
      '</div>'
    ].join('\n')

    document.body.appendChild(modalEl)
    storyCanvas = modalEl.querySelector('#tb-story-canvas')
    carouselCanvas = modalEl.querySelector('#tb-carousel-canvas')

    // Hide native share button if unsupported
    if (!navigator.share) {
      var nb = modalEl.querySelector('#tb-btn-native')
      if (nb) nb.style.display = 'none'
    }

    // Close handlers
    modalEl.querySelectorAll('[data-tb-close]').forEach(function (el) {
      el.addEventListener('click', closeModal)
    })
    if (!keydownBound) {
      keydownBound = true
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && modalEl && modalEl.classList.contains('is-open')) closeModal()
      })
    }

    // Tabs
    modalEl.querySelectorAll('[data-tb-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setTab(btn.getAttribute('data-tb-tab'))
      })
    })

    // Carousel navigation (clamped at ends)
    modalEl.querySelector('#tb-slide-prev').addEventListener('click', function () {
      if (currentSlideIdx <= 0) return
      currentSlideIdx -= 1
      syncCarouselUi()
      renderActiveCarouselSlide()
    })
    modalEl.querySelector('#tb-slide-next').addEventListener('click', function () {
      if (currentSlideIdx >= slides.length - 1) return
      currentSlideIdx += 1
      syncCarouselUi()
      renderActiveCarouselSlide()
    })
    modalEl.querySelector('#tb-carousel-dots').addEventListener('click', function (ev) {
      var btn = ev.target.closest && ev.target.closest('[data-slide-dot]')
      if (!btn) return
      currentSlideIdx = Number(btn.getAttribute('data-slide-dot')) || 0
      syncCarouselUi()
      renderActiveCarouselSlide()
    })

    // Inline edit bindings
    var editTimer = null
    function handleEdit() {
      var s = slides[currentSlideIdx]
      if (!s) return
      s.title = modalEl.querySelector('#tb-edit-title').value
      if (s.type !== 'list') {
        var val = modalEl.querySelector('#tb-edit-body').value
        if (s.type === 'cover') s.meta = val
        else s.body = val
      }
      clearTimeout(editTimer)
      editTimer = setTimeout(renderActiveCarouselSlide, 140)
    }
    modalEl.querySelector('#tb-edit-title').addEventListener('input', handleEdit)
    modalEl.querySelector('#tb-edit-body').addEventListener('input', function () {
      this.style.height = 'auto'
      this.style.height = Math.min(Math.max(this.scrollHeight, 64), 180) + 'px'
      handleEdit()
    })

    // Share actions
    modalEl.querySelector('#tb-btn-whatsapp').addEventListener('click', function () {
      var url = withUtm('whatsapp', 'share')
      var summary = truncate(config.directAnswer || '', 170)
      var msg = 'Olha esse guia da TheBiker: *' + (config.title || '') + '*\n\n' +
        (summary ? summary + '\n\n' : '') +
        'Confira aqui: ' + url
      trackShare('whatsapp', 'link', 1)
      window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener')
    })

    modalEl.querySelector('#tb-btn-story').addEventListener('click', function () {
      var url = withUtm('instagram', 'stories')
      copyText(url)
      renderActiveStory().then(function () {
        return canvasToBlob(storyCanvas)
      }).then(function (blob) {
        trackShare('instagram_story', 'story_9x16', 1)
        if (!blob) {
          showToast('Não foi possível gerar a imagem.')
          return
        }
        var fname = (config.slug || 'thebiker') + '-story.png'
        var file = null
        try { file = new File([blob], fname, { type: 'image/png' }) } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: config.title || 'TheBiker Blog' })
            .then(function () { showToast('Link copiado! Cole no sticker do Stories.') })
            .catch(function (err) {
              if (err && err.name === 'AbortError') {
                showToast('Link com UTM copiado!')
              } else {
                downloadCanvas(storyCanvas, fname)
                showToast('Story baixado + link com UTM copiado!')
              }
            })
        } else {
          downloadCanvas(storyCanvas, fname)
          showToast('Story baixado + link com UTM copiado!')
        }
      })
    })

    modalEl.querySelector('#tb-btn-copy').addEventListener('click', function () {
      var url = withUtm('copy', 'share')
      copyText(url).then(function (ok) {
        trackShare('copy_link', 'link', 1)
        showToast(ok ? 'Link copiado com UTM!' : 'Copie manualmente: ' + url)
      })
    })

    modalEl.querySelector('#tb-btn-native').addEventListener('click', function () {
      if (!navigator.share) return
      trackShare('native_share', 'link', 1)
      navigator.share({
        title: config.title || 'TheBiker Blog',
        text: truncate(config.directAnswer || '', 160),
        url: withUtm('native', 'share')
      }).catch(function () {})
    })

    // Carousel downloads & caption
    modalEl.querySelector('#tb-btn-download-one').addEventListener('click', function () {
      var fname = (config.slug || 'thebiker') + '-slide-' + pad2(currentSlideIdx + 1) + '.png'
      renderActiveCarouselSlide().then(function () {
        return downloadCanvas(carouselCanvas, fname)
      }).then(function () {
        trackShare('instagram_carousel', 'carousel_single', 1)
        showToast('Slide ' + pad2(currentSlideIdx + 1) + ' baixado!')
      })
    })

    modalEl.querySelector('#tb-btn-download-all').addEventListener('click', function () {
      var btn = modalEl.querySelector('#tb-btn-download-all')
      btn.disabled = true
      var off = document.createElement('canvas')
      var slug = config.slug || 'thebiker'
      var chain = Promise.resolve()
      slides.forEach(function (s, idx) {
        chain = chain.then(function () {
          showToast('Gerando slide ' + (idx + 1) + ' de ' + slides.length + '…')
          return renderSlideToCanvas(off, s, idx, slides.length, { width: 1080, height: 1350 })
            .then(function () {
              return downloadCanvas(off, slug + '-slide-' + pad2(idx + 1) + '.png')
            })
            .then(function () {
              return new Promise(function (r) { setTimeout(r, 260) })
            })
        })
      })
      chain.then(function () {
        btn.disabled = false
        trackShare('instagram_carousel', 'carousel_batch', slides.length)
        showToast('Todos os ' + slides.length + ' slides baixados!')
      }).catch(function () {
        btn.disabled = false
        showToast('Erro ao gerar alguns slides.')
      })
    })

    modalEl.querySelector('#tb-btn-copy-caption').addEventListener('click', function () {
      copyText(carouselCaption).then(function (ok) {
        trackShare('instagram_caption', 'caption', 1)
        showToast(ok ? 'Legenda copiada! Pronta para colar no IG.' : 'Não foi possível copiar a legenda.')
      })
    })

    return modalEl
  }

  function applyConfig(nextConfig) {
    if (!nextConfig || typeof nextConfig !== 'object') return
    config = nextConfig
    if (modalEl && modalEl.parentNode) modalEl.parentNode.removeChild(modalEl)
    modalEl = null
    storyCanvas = null
    carouselCanvas = null
    activeTab = 'share'
    currentSlideIdx = 0
    slides = []
    carouselTheme = ''
    carouselCaption = ''
    isRendering = false
  }

  function openModalWithConfig(nextConfig, initialTab) {
    applyConfig(nextConfig)
    activeTab = initialTab || 'share'
    openModal(activeTab)
  }

  function openModal(initialTab) {
    buildModal()
    modalEl.classList.add('is-open')
    document.body.classList.add('tb-share-lock')
    setTab(initialTab || activeTab || 'share')
  }

  function closeModal() {
    if (!modalEl) return
    modalEl.classList.remove('is-open')
    document.body.classList.remove('tb-share-lock')
  }

  window.TheBikerShare = {
    _initialized: true,
    open: openModal,
    openWith: openModalWithConfig,
    close: closeModal,
    renderSlideToCanvas: renderSlideToCanvas
  }
})()
