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
  var backdropInfoCache = {}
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

  function truncateSentence(str, max) {
    var s = String(str || '').replace(/\s+/g, ' ').trim()
    if (!s) return ''
    if (s.length <= max) return s.replace(/:\s*$/, '').trim()
    var slice = s.slice(0, max)
    var minCut = Math.floor(max * 0.55)
    var lastEnd = -1
    var re = /[.!?](?=\s|$)/g
    var m
    while ((m = re.exec(slice)) !== null) {
      if (m.index >= minCut) lastEnd = m.index
    }
    if (lastEnd >= minCut) return slice.slice(0, lastEnd + 1).trim()
    var cut = s.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[:;,—–-]\s*$/, '').trim()
    return (cut || slice.trim()) + '…'
  }

  function analyzeImageBackdrop(img) {
    var fallback = { isLightStudio: false, isTransparent: false, trimBox: null }
    if (!img) return fallback
    var key = img.currentSrc || img.src || ''
    if (key && backdropInfoCache[key]) return backdropInfoCache[key]
    var info = fallback
    try {
      var S = 64
      var probe = document.createElement('canvas')
      probe.width = S
      probe.height = S
      var pctx = probe.getContext('2d')
      pctx.clearRect(0, 0, S, S)
      pctx.drawImage(img, 0, 0, S, S)
      var data = pctx.getImageData(0, 0, S, S).data
      var points = [
        [2, 2], [S - 3, 2], [2, S - 3], [S - 3, S - 3],
        [Math.floor(S / 2), 2], [Math.floor(S / 2), S - 3],
        [2, Math.floor(S / 2)], [S - 3, Math.floor(S / 2)]
      ]
      var transparentCount = 0
      var lightCount = 0
      for (var i = 0; i < points.length; i++) {
        var idx = (points[i][1] * S + points[i][0]) * 4
        var r = data[idx]
        var g = data[idx + 1]
        var b = data[idx + 2]
        var a = data[idx + 3]
        if (a < 20) transparentCount += 1
        else if (a > 240 && r > 232 && g > 232 && b > 232) lightCount += 1
      }
      var isTransparent = transparentCount >= 6
      var isLightStudio = !isTransparent && lightCount >= 6
      var trimBox = null

      if (isLightStudio) {
        var colCounts = new Array(S)
        var rowCounts = new Array(S)
        for (var k = 0; k < S; k++) { colCounts[k] = 0; rowCounts[k] = 0 }
        for (var y = 0; y < S; y++) {
          for (var x = 0; x < S; x++) {
            var p = (y * S + x) * 4
            if (data[p + 3] > 20 && (data[p] < 235 || data[p + 1] < 235 || data[p + 2] < 235)) {
              colCounts[x] += 1
              rowCounts[y] += 1
            }
          }
        }
        var minX = S, maxX = -1, minY = S, maxY = -1
        for (var cx = 0; cx < S; cx++) {
          var minReqX = (cx <= 2 || cx >= S - 3) ? 3 : 2
          if (colCounts[cx] >= minReqX) {
            if (cx < minX) minX = cx
            if (cx > maxX) maxX = cx
          }
        }
        for (var ry = 0; ry < S; ry++) {
          var minReqY = (ry <= 2 || ry >= S - 3) ? 3 : 2
          if (rowCounts[ry] >= minReqY) {
            if (ry < minY) minY = ry
            if (ry > maxY) maxY = ry
          }
        }
        if (maxX > minX && maxY > minY) {
          var pad = 0.03
          var nx0 = Math.max(0, (minX / S) - pad)
          var ny0 = Math.max(0, (minY / S) - pad)
          var nx1 = Math.min(1, ((maxX + 1) / S) + pad)
          var ny1 = Math.min(1, ((maxY + 1) / S) + pad)
          var nw = nx1 - nx0
          var nh = ny1 - ny0
          if (nw < 0.88 || nh < 0.88) {
            trimBox = { x: nx0, y: ny0, w: nw, h: nh }
          }
        }
      }

      info = {
        isTransparent: isTransparent,
        isLightStudio: isLightStudio,
        trimBox: trimBox
      }
    } catch (e) {
      info = fallback
    }
    if (key) backdropInfoCache[key] = info
    return info
  }

  function drawCarbonBackdrop(ctx, w, h) {
    var bg = ctx.createLinearGradient(0, 0, 0, h)
    bg.addColorStop(0, '#141418')
    bg.addColorStop(1, '#08080a')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    ctx.save()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (var gx = 0; gx <= w; gx += 48) {
      ctx.moveTo(gx + 0.5, 0)
      ctx.lineTo(gx + 0.5, h)
    }
    for (var gy = 0; gy <= h; gy += 48) {
      ctx.moveTo(0, gy + 0.5)
      ctx.lineTo(w, gy + 0.5)
    }
    ctx.stroke()
    ctx.restore()

    var g1 = ctx.createRadialGradient(w * 0.86, h * 0.14, 16, w * 0.86, h * 0.14, w * 0.68)
    g1.addColorStop(0, 'rgba(200, 0, 0, 0.24)')
    g1.addColorStop(1, 'rgba(200, 0, 0, 0)')
    ctx.fillStyle = g1
    ctx.fillRect(0, 0, w, h)

    var g2 = ctx.createRadialGradient(w * 0.14, h * 0.86, 16, w * 0.14, h * 0.86, w * 0.58)
    g2.addColorStop(0, 'rgba(200, 0, 0, 0.14)')
    g2.addColorStop(1, 'rgba(200, 0, 0, 0)')
    ctx.fillStyle = g2
    ctx.fillRect(0, 0, w, h)
  }

  function formatShortPrice(raw) {
    return String(raw || '').replace(/\s+/g, ' ').trim().replace(/,00$/, '')
  }

  function tokenizeProductName(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .split(/[^a-z0-9]+/)
      .filter(function (t) {
        if (!t) return false
        if (/^(em|de|da|do|das|dos|para|com|thebiker|shop|foto|fotografia|oficial|preto|preta|branco|branca|cor|unidade|unidades)$/.test(t)) return false
        return t.length >= 3 || /^\d+$/.test(t)
      })
  }

  function extractContentProducts() {
    var root = document.querySelector('.post-content')
    if (!root) return []

    // Map table rows for quick price & technical spec lookup
    var tableRows = []
    Array.prototype.slice.call(root.querySelectorAll('table tbody tr')).forEach(function (tr) {
      var cells = Array.prototype.slice.call(tr.querySelectorAll('td')).map(function (td) {
        return (td.textContent || '').replace(/\s+/g, ' ').trim()
      }).filter(Boolean)
      if (!cells.length) return
      var name = cells[0]
      var price = ''
      var note = ''
      cells.forEach(function (cell, ci) {
        if (!price) {
          var pm = cell.match(/R\$\s*[\d\.]+(?:,\d{2})?/)
          if (pm) price = formatShortPrice(pm[0])
        }
        if (ci > 0 && !/^R\$/.test(cell) && !/^(ver ficha|ficha|ver na loja|comprar)$/i.test(cell)) {
          if (cell.length > note.length) note = cell
        }
      })
      tableRows.push({
        name: name,
        tokens: tokenizeProductName(name),
        price: price,
        note: note
      })
    })

    var seenSrc = {}
    var products = []
    var imgs = Array.prototype.slice.call(root.querySelectorAll('img'))
    imgs.forEach(function (img) {
      if (products.length >= 8) return
      var src = (img.getAttribute('src') || '').trim()
      if (!src || /\.svg(\?|$)/i.test(src) || seenSrc[src]) return
      if (img.complete && img.naturalWidth > 0 && img.naturalWidth < 120) return
      seenSrc[src] = true

      var rawAlt = (img.getAttribute('alt') || '')
        .replace(/\s+em fotografia oficial (?:de|da)\s+TheBiker\s+Shop.*$/i, '')
        .replace(/\s*\|\s*TheBiker.*$/i, '')
        .replace(/\s+/g, ' ')
        .trim()
      var label = rawAlt
      if (label.length > 44) {
        label = label.replace(/^(?:Bicicleta|Ciclocomputador GPS|Sinalizador Traseiro|Sensor Cardíaco|Combo \d+ unidades de|Pneu)\s+/i, '').trim()
      }
      if (!label) {
        var fileBase = src.split('/').pop().replace(/\.[a-z0-9]+(\?.*)?$/i, '').replace(/[-_]+/g, ' ')
        label = fileBase
      }

      var container = img.closest ? (img.closest('p, figure') || img) : img
      var afterTexts = []
      var beforeTexts = []
      var cur = container.nextElementSibling
      for (var ai = 0; ai < 2 && cur && cur.tagName !== 'H2'; ai++) {
        if (cur.tagName === 'P' || cur.tagName === 'FIGCAPTION') {
          var t = (cur.textContent || '').replace(/\s+/g, ' ').trim()
          if (t) afterTexts.push(t)
        }
        cur = cur.nextElementSibling
      }
      var prev = container.previousElementSibling
      if (prev && prev.tagName !== 'H2' && (prev.tagName === 'P' || prev.tagName === 'H3')) {
        var pt = (prev.textContent || '').replace(/\s+/g, ' ').trim()
        if (pt) beforeTexts.push(pt)
      }

      var price = ''
      var contextJoin = afterTexts.concat(beforeTexts).join(' ')
      var nearMatch = contextJoin.match(/R\$\s*[\d\.]+(?:,\d{2})?/)
      if (nearMatch) price = formatShortPrice(nearMatch[0])

      // Token-match against table rows
      var imgTokens = tokenizeProductName(label)
      var bestRow = null
      var bestScore = 0
      tableRows.forEach(function (row) {
        if (!row.tokens.length || !imgTokens.length) return
        var overlap = 0
        imgTokens.forEach(function (tk) {
          if (row.tokens.indexOf(tk) >= 0) overlap += (/^\d+$/.test(tk) ? 2 : 1)
        })
        if (overlap > bestScore && overlap >= 2) {
          bestScore = overlap
          bestRow = row
        }
      })
      if (!price && bestRow && bestRow.price) price = bestRow.price

      var desc = ''
      if (bestRow && bestRow.note && bestRow.note.length >= 18) {
        desc = truncateSentence(bestRow.note, 115)
      } else if (afterTexts.length) {
        desc = truncateSentence(afterTexts[0], 115)
      } else if (beforeTexts.length) {
        desc = truncateSentence(beforeTexts[0], 115)
      } else {
        desc = 'Confira ficha técnica e preço atualizado no guia.'
      }

      products.push({
        tag: price || pad2(products.length + 1),
        label: truncate(label, 52),
        desc: desc,
        image: src
      })
    })

    return products
  }

  function buildAnswerCards(answerText) {
    var s = String(answerText || '').replace(/\s+/g, ' ').trim()
    if (!s) return []
    var parts = s.split(/(?<=[.!?])\s+|\s*;\s*/).map(function (p) { return p.trim().replace(/[.;]+$/, '') }).filter(function (p) { return p.length >= 16 })
    if (parts.length < 2 && /:\s/.test(s)) {
      var afterColon = s.slice(s.indexOf(':') + 1).trim()
      var listSplit = afterColon.split(/,\s+(?![^()]*\))|\s+e\s+(?=[a-zà-ú0-9])/i)
        .map(function (p) { return p.trim().replace(/\.$/, '') })
        .filter(function (p) { return p.length >= 14 })
      if (listSplit.length >= 2) parts = listSplit
    }
    if (parts.length < 2) return []

    var defaultLabels = ['NA PRÁTICA', 'DESTAQUE', 'ATENÇÃO']
    return parts.slice(0, 3).map(function (part, idx) {
      var colonIdx = part.indexOf(':')
      var label = ''
      var desc = part
      if (colonIdx > 2 && colonIdx < 40) {
        label = part.slice(0, colonIdx).trim()
        desc = part.slice(colonIdx + 1).trim()
      } else {
        label = defaultLabels[idx] || ('PONTO ' + pad2(idx + 1))
      }
      desc = desc.replace(/^(?:e|mas|ou|pois)\s+/i, '').trim()
      if (desc) desc = desc.charAt(0).toUpperCase() + desc.slice(1)
      return {
        tag: pad2(idx + 1),
        label: truncate(label, 48),
        desc: truncateSentence(desc, 165)
      }
    })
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

    // Structured answer cards (never a raw paragraph wall)
    var answerCards = buildAnswerCards(config.directAnswer)
    if (answerCards.length >= 2) {
      list.push({
        type: 'list',
        eyebrow: 'RESUMO DO GUIA',
        title: 'O ESSENCIAL EM PONTOS-CHAVE',
        items: answerCards,
        footer: 'DESLIZE →'
      })
    }

    // Automatically surface product photos from the article body
    var products = extractContentProducts()
    if (products.length > 0 && products.length <= 4) {
      list.push({
        type: 'list',
        eyebrow: 'PRODUTOS DO ARTIGO',
        title: 'EQUIPAMENTOS EM DESTAQUE',
        item_bg: 'auto',
        items: products,
        footer: 'NO GUIA →'
      })
    } else if (products.length > 4) {
      var splitAt = Math.ceil(products.length / 2)
      list.push({
        type: 'list',
        eyebrow: 'EQUIPAMENTOS EM DESTAQUE • 1/2',
        title: 'PRODUTOS CITADOS NO ARTIGO',
        item_bg: 'auto',
        items: products.slice(0, splitAt),
        footer: 'MAIS PRODUTOS →'
      })
      list.push({
        type: 'list',
        eyebrow: 'EQUIPAMENTOS EM DESTAQUE • 2/2',
        title: 'PRODUTOS CITADOS NO ARTIGO',
        item_bg: 'auto',
        items: products.slice(splitAt),
        footer: 'NO GUIA →'
      })
    }

    var headings = Array.prototype.slice.call(
      document.querySelectorAll('.post-content h2')
    ).filter(function (h) {
      var txt = (h.textContent || '').trim()
      return txt && !/ferramentas e próximos|fontes|referências|perguntas frequentes|faq/i.test(txt)
    }).slice(0, 4)

    if (headings.length) {
      var items = headings.map(function (h, idx) {
        var rawTitle = (h.textContent || '').replace(/\s+/g, ' ').trim()
        var cleanTitle = rawTitle.replace(/^\d+[\.\)\-–:]\s*/, '').trim()
        var next = h.nextElementSibling
        var desc = ''
        var subHeadings = []
        while (next && next.tagName !== 'H2') {
          if (next.tagName === 'H3') {
            var h3Text = (next.textContent || '').replace(/\s+/g, ' ').replace(/^\d+[\.\)\-–:]\s*/, '').trim()
            if (h3Text) subHeadings.push(h3Text)
            next = next.nextElementSibling
            continue
          }
          if (subHeadings.length > 0) {
            next = next.nextElementSibling
            continue
          }
          if (next.tagName === 'P') {
            var pText = (next.textContent || '').replace(/\s+/g, ' ').trim()
            if (pText && !/:\s*$/.test(pText)) {
              desc = truncateSentence(pText, 128)
              break
            }
          } else if (next.tagName === 'UL' || next.tagName === 'OL') {
            var liTexts = Array.prototype.slice.call(next.querySelectorAll('li'))
              .slice(0, 2)
              .map(function (li) { return (li.textContent || '').replace(/\s+/g, ' ').trim() })
              .filter(Boolean)
            if (liTexts.length) {
              desc = truncateSentence(liTexts.join(' • '), 128)
              break
            }
          } else if (next.tagName === 'TABLE') {
            var rowTexts = Array.prototype.slice.call(next.querySelectorAll('tbody tr'))
              .slice(0, 2)
              .map(function (tr) {
                var cells = Array.prototype.slice.call(tr.querySelectorAll('td'))
                  .slice(0, 2)
                  .map(function (td) { return (td.textContent || '').replace(/\s+/g, ' ').trim() })
                  .filter(Boolean)
                return cells.join(' — ')
              })
              .filter(Boolean)
            if (rowTexts.length) {
              desc = truncateSentence(rowTexts.join(' • '), 128)
              break
            }
          }
          next = next.nextElementSibling
        }
        if (!desc && subHeadings.length) {
          desc = truncateSentence(subHeadings.slice(0, 3).join(' • '), 128)
        }
        return {
          tag: '0' + (idx + 1),
          label: truncate(cleanTitle || rawTitle, 68),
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
      cta: 'BLOG.THEBIKER.COM.BR • LINK NA BIO',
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
      'Leia o conteúdo completo no link da bio → thebikershop.com.br',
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
    if (!img || analyzeImageBackdrop(img).isLightStudio) {
      drawCarbonBackdrop(octx, w, h)
      return off
    }
    octx.fillStyle = '#080808'
    octx.fillRect(0, 0, w, h)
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
      var sx = 0, sy = 0, sw = iw, sh = ih
      if (!dark) {
        var tb = analyzeImageBackdrop(img).trimBox
        if (tb) {
          sx = tb.x * iw
          sy = tb.y * ih
          sw = Math.max(1, tb.w * iw)
          sh = Math.max(1, tb.h * ih)
        }
      }
      var scale = Math.min((w - pad * 2) / sw, (h - pad * 2) / sh)
      var dw = sw * scale
      var dh = sh * scale
      ctx.drawImage(img, sx, sy, sw, sh, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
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

    var coverFallback = (config.carousel && config.carousel.backdrop) ||
      (slides[0] && slides[0].image) ||
      config.image || ''
    var heroSrc = (slide && slide.image) || coverFallback
    var fallbackHero = coverFallback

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
        // Measure title & meta before drawing backdrop so packshot covers frame the product cleanly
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

        var isLightProductCover = Boolean(baseImg && analyzeImageBackdrop(baseImg).isLightStudio && slide.full_bleed !== true)

        if (isLightProductCover) {
          drawCarbonBackdrop(ctx, w, h)
          if (isNatal) drawNatalAtmosphere(ctx, w, h)

          // Top bar
          drawLogo(ctx, logoImg, pad, isStory ? 250 : 62, isStory ? 62 : 56)
          if (!isStory) {
            drawPill(ctx, pad2(index + 1) + ' / ' + pad2(total), w - pad, 66, {
              alignRight: true,
              fontSize: 22,
              height: 46,
              bg: 'rgba(255, 255, 255, 0.08)',
              border: 'rgba(255, 255, 255, 0.22)'
            })
          } else {
            drawPill(ctx, 'THEBIKER BLOG', w - pad, 256, {
              alignRight: true,
              fontSize: 20,
              height: 44,
              bg: 'rgba(255, 255, 255, 0.08)',
              border: 'rgba(255, 255, 255, 0.22)'
            })
          }

          // Showcase frame keeps studio packshot crisp and uncropped above the card
          var topLimit = isStory ? 350 : 154
          var bottomLimit = cardY - 38
          var stageW = Math.min(w - pad * 2, 780)
          var stageH = Math.min(bottomLimit - topLimit, isStory ? 620 : 520)
          var stageX = Math.round((w - stageW) / 2)
          var stageY = topLimit + Math.round((bottomLimit - topLimit - stageH) / 2)
          if (stageH >= 180) {
            drawProductInset(ctx, baseImg, stageX, stageY, stageW, stageH, 32, 28, false)
          }
        } else {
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

          // Seamless top scrim so the white logo stays readable over bright skies
          var topVigH = isStory ? 520 : 340
          var topVig = ctx.createLinearGradient(0, 0, 0, topVigH)
          topVig.addColorStop(0, 'rgba(8, 8, 8, 0.68)')
          topVig.addColorStop(0.55, 'rgba(8, 8, 8, 0.22)')
          topVig.addColorStop(1, 'rgba(8, 8, 8, 0)')
          ctx.fillStyle = topVig
          ctx.fillRect(0, 0, w, topVigH)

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
        }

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

      // Internal slides (text / list / cta): blurred dark atmospheric hero backdrop (or Carbon Dark for packshots)
      var internalUsesCarbon = !baseImg || analyzeImageBackdrop(baseImg).isLightStudio
      var blurred = makeBlurredCanvas(baseImg, w, h, 36, 0.34)
      ctx.drawImage(blurred, 0, 0)

      // Ambient radial crimson accent (skipped when drawCarbonBackdrop already painted glows)
      if (!internalUsesCarbon) {
        var rad = ctx.createRadialGradient(w * 0.85, h * 0.14, 20, w * 0.85, h * 0.14, w * 0.65)
        rad.addColorStop(0, 'rgba(200, 0, 0, 0.24)')
        rad.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = rad
        ctx.fillRect(0, 0, w, h)
      }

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
      var maxPanelY = 166
      var maxPanelH = h - maxPanelY - 124
      var panelY = maxPanelY
      var panelH = maxPanelH
      var px = panelX + 54
      var pw = panelW - 108

      // Pre-measure text slide height so short text cards stay balanced instead of leaving a tall empty void
      var preText = null
      if (type !== 'list') {
        ctx.font = '700 58px ' + BRAND.fontHeading
        var tHeadLines = wrapLines(ctx, String(slide.title || '').toUpperCase(), pw, 3)
        ctx.font = '400 34px ' + BRAND.fontBody
        var tBodyLines = wrapLines(ctx, slide.body || '', pw - 28, 9)
        var tBodyLineH = 52
        var tCalloutLines = []
        var tCalloutH = 0
        var tCalloutGap = 36
        if (slide.callout) {
          ctx.font = '600 25px ' + BRAND.fontBody
          tCalloutLines = wrapLines(ctx, String(slide.callout), pw - 60, 4)
          tCalloutH = 40 + tCalloutLines.length * 36
        }
        var tHeaderBlockH = 46 + tHeadLines.length * 64 + 34
        var tContentH = tBodyLines.length * tBodyLineH + (tCalloutLines.length ? tCalloutGap + tCalloutH : 0)
        var desiredH = Math.max(600, Math.min(maxPanelH, 54 + tHeaderBlockH + tContentH + 74))
        panelH = desiredH
        panelY = maxPanelY + Math.round((maxPanelH - panelH) / 2)
        preText = {
          bodyLines: tBodyLines,
          bodyLineH: tBodyLineH,
          calloutLines: tCalloutLines,
          calloutH: tCalloutH,
          calloutGap: tCalloutGap,
          contentH: tContentH
        }
      }

      drawGlassCard(ctx, blurred, panelX, panelY, panelW, panelH, 36, { isNatal: isNatal })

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
        var maxRow = hasItemImages ? (itemCount <= 2 ? 290 : 235) : (itemCount <= 3 ? 236 : 198)
        var rowH = Math.min(maxRow, Math.floor((availH - gap * (itemCount - 1)) / Math.max(1, itemCount)))

        var totalListH = itemCount * rowH + Math.max(0, itemCount - 1) * gap
        var listOffsetY = hasItemImages ? 0 : Math.max(0, Math.round((availH - totalListH) * 0.35))

        var uniformTagW = 78
        var tagFontSize = 26
        if (!hasItemImages) {
          var maxTagLen = 0
          slide.items.forEach(function (it) {
            var t = String((it && it.tag) || '').trim()
            if (t.length > maxTagLen) maxTagLen = t.length
          })
          tagFontSize = maxTagLen > 7 ? 20 : (maxTagLen > 4 ? 22 : 26)
          ctx.font = '700 ' + tagFontSize + 'px ' + BRAND.fontMono
          var maxMeasuredW = 0
          slide.items.forEach(function (it, i) {
            var t = String((it && it.tag) || pad2(i + 1))
            var mw = ctx.measureText(t).width
            if (mw > maxMeasuredW) maxMeasuredW = mw
          })
          uniformTagW = Math.max(78, Math.min(224, Math.ceil(maxMeasuredW) + 30))
        }

        slide.items.forEach(function (item, idx) {
          var ry = py + listOffsetY + idx * (rowH + gap)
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
            var itemBackdrop = analyzeImageBackdrop(itemImgs[idx])
            var useDarkInset = slide.item_bg === 'dark'
              ? true
              : (slide.item_bg === 'light' ? false : (carouselTheme === 'carbon' && itemBackdrop.isTransparent))
            drawProductInset(ctx, itemImgs[idx], thumbX, thumbY, thumbSize, thumbSize, 20, 14, useDarkInset)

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
            // Classic row without per-item image (auto-aligned tag width + up to 2 title lines)
            var tagTxt2 = String(item.tag || pad2(idx + 1))
            var rowTagFont = tagFontSize
            ctx.font = '700 ' + rowTagFont + 'px ' + BRAND.fontMono
            while (ctx.measureText(tagTxt2).width > uniformTagW - 20 && rowTagFont > 14) {
              rowTagFont -= 1
              ctx.font = '700 ' + rowTagFont + 'px ' + BRAND.fontMono
            }
            drawRoundedRect(ctx, px + 22, ry + (rowH - 58) / 2, uniformTagW, 58, 14)
            ctx.fillStyle = isNatal ? 'rgba(200, 0, 0, 0.88)' : BRAND.accent
            ctx.fill()

            ctx.font = '700 ' + rowTagFont + 'px ' + BRAND.fontMono
            ctx.fillStyle = '#ffffff'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(tagTxt2, px + 22 + uniformTagW / 2, ry + rowH / 2 + 1)
            ctx.textAlign = 'left'

            var tx2 = px + 22 + uniformTagW + 26
            var tw2 = pw - (22 + uniformTagW + 26 + 24)
            ctx.textBaseline = 'top'
            ctx.font = '700 30px ' + BRAND.fontHeading
            var titleLines = wrapLines(ctx, String(item.label || '').toUpperCase(), tw2, 2)
            var titleLineH = 35
            ctx.font = '400 23px ' + BRAND.fontBody
            var maxDescLines = rowH >= 190 ? 3 : 2
            var descLines = wrapLines(ctx, item.desc || '', tw2, maxDescLines)
            var descLineH = 30

            var blockH = titleLines.length * titleLineH + (descLines.length ? 6 + descLines.length * descLineH : 0)
            var ty = ry + Math.round((rowH - blockH) / 2)

            ctx.font = '700 30px ' + BRAND.fontHeading
            ctx.fillStyle = '#ffffff'
            titleLines.forEach(function (tl, ti) {
              ctx.fillText(tl, tx2, ty + ti * titleLineH)
            })

            if (descLines.length) {
              ctx.font = '400 23px ' + BRAND.fontBody
              ctx.fillStyle = 'rgba(255, 255, 255, 0.80)'
              var descStartY = ty + titleLines.length * titleLineH + 6
              descLines.forEach(function (dl, di) {
                ctx.fillText(dl, tx2, descStartY + di * descLineH)
              })
            }
          }
        })
      } else {
        // Editorial quote-style text body (+ crimson side bar + optional callout)
        var availTextH = (panelY + panelH - 54) - py
        var bodyLines2 = preText ? preText.bodyLines : wrapLines(ctx, slide.body || '', pw - 36, 9)
        var bodyLineH2 = preText ? preText.bodyLineH : 52
        var bodyBlockH = bodyLines2.length * bodyLineH2
        var calloutLines = preText ? preText.calloutLines : []
        var calloutH = preText ? preText.calloutH : 0
        var calloutGap = preText ? preText.calloutGap : 36
        var totalTextH = bodyBlockH + (calloutLines.length ? calloutGap + calloutH : 0)
        var textOffsetY = Math.max(0, Math.round((availTextH - totalTextH) * 0.35))
        var bodyStartY = py + textOffsetY

        // Subtle divider below header
        ctx.fillStyle = 'rgba(255, 255, 255, 0.10)'
        ctx.fillRect(px, py - 10, pw, 1.5)

        // Crimson editorial bar alongside body text
        ctx.fillStyle = BRAND.accent
        drawRoundedRect(ctx, px, bodyStartY + 6, 5, Math.max(24, bodyBlockH - 12), 3)
        ctx.fill()

        ctx.font = '400 34px ' + BRAND.fontBody
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
        ctx.textBaseline = 'top'
        bodyLines2.forEach(function (ln, i) {
          ctx.fillText(ln, px + 28, bodyStartY + i * bodyLineH2)
        })

        if (calloutLines.length) {
          var boxY = bodyStartY + bodyBlockH + calloutGap
          drawRoundedRect(ctx, px, boxY, pw, calloutH, 16)
          ctx.fillStyle = 'rgba(200, 0, 0, 0.14)'
          ctx.fill()
          ctx.save()
          drawRoundedRect(ctx, px, boxY, pw, calloutH, 16)
          ctx.clip()
          ctx.fillStyle = BRAND.accent
          ctx.fillRect(px, boxY, 6, calloutH)
          ctx.restore()
          ctx.font = '600 25px ' + BRAND.fontBody
          ctx.fillStyle = '#ffffff'
          calloutLines.forEach(function (cl, ci) {
            ctx.fillText(cl, px + 30, boxY + 20 + ci * 36)
          })
        }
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
    renderSlideToCanvas: renderSlideToCanvas,
    _testHelpers: {
      buildFallbackSlides: buildFallbackSlides,
      extractContentProducts: extractContentProducts,
      buildAnswerCards: buildAnswerCards,
      truncateSentence: truncateSentence
    }
  }
})()
