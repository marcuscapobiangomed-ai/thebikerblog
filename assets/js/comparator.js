;(function() {
  'use strict'

  const BASE = window.location.pathname.includes('/thebikerblog') ? '/thebikerblog' : ''
  const SHARE_SCRIPT_URL = `${BASE}/assets/js/post-share.js?v=11`
  const CATEGORY_LABELS = {
    'road-endurance': 'Estrada endurance',
    'road-race': 'Estrada performance',
    'road-aero': 'Estrada aero',
    'mtb-cross-country': 'MTB cross-country',
    'mtb-trail': 'MTB trail',
    'mtb-infantil': 'MTB infantil',
    'e-mtb': 'E-MTB',
    gravel: 'Gravel',
    triathlon: 'Triathlon'
  }
  const GROUP_META = {
    quadro: {
      index: '01',
      label: 'Quadro & Rodagem',
      hint: 'Categoria, material, tecnologia, garfo/suspensão, rodas e pneus'
    },
    transmissao: {
      index: '02',
      label: 'Transmissão & Freios',
      hint: 'Grupo (nível 1–5), velocidades, relação e sistema de frenagem'
    },
    numeros: {
      index: '03',
      label: 'Números',
      hint: 'Peso declarado e preço observado no Brasil'
    }
  }
  const TIER_LABELS = {
    1: 'Entrada',
    2: 'Esportivo',
    3: 'Performance',
    4: 'Competição',
    5: 'WorldTour / WC'
  }

  document.addEventListener('DOMContentLoaded', async function() {
    const container = document.querySelector('.comparator-section')
    if (!container) return

    const slotsEl = document.getElementById('comparison-slots')
    const catalogEl = document.getElementById('comparison-catalog')
    const searchEl = document.getElementById('catalog-search')
    const brandEl = document.getElementById('brand-filter')
    const categoryEl = document.getElementById('category-filter')
    const yearEl = document.getElementById('year-filter')
    const countEl = document.getElementById('catalog-result-count')
    const clearEl = document.getElementById('clear-comparison')
    const compareEl = document.getElementById('compare-button')
    const statusEl = document.getElementById('selection-status')
    const resultsEl = document.getElementById('comparator-results')
    const headerEl = document.getElementById('comparison-header')
    const bodyEl = document.getElementById('comparison-body')
    const takeawaysEl = document.getElementById('comparison-takeaways')
    const staleNoteEl = document.getElementById('comparison-stale-note')
    const conclusionEl = document.getElementById('comparison-veredict')
    const errorEl = document.getElementById('comparator-error')
    const filterToggleEl = document.getElementById('filter-toggle')
    const filtersEl = document.getElementById('catalog-filters')
    const activeFilterCountEl = document.getElementById('active-filter-count')
    const showMoreEl = document.getElementById('show-more-bikes')
    const mobileBarEl = document.getElementById('mobile-comparison-bar')
    const mobileSelectedEl = document.getElementById('mobile-selected-bikes')
    const mobileCountEl = document.getElementById('mobile-selection-count')
    const mobileStatusEl = document.getElementById('mobile-selection-status')
    const mobileCompareEl = document.getElementById('mobile-compare-button')
    const mobileResultsEl = document.getElementById('comparison-mobile-cards')
    const commandEl = document.getElementById('compare-command')
    const commandCountEl = document.getElementById('command-count')
    const commandLeds = commandEl ? Array.prototype.slice.call(commandEl.querySelectorAll('.command-led')) : []
    const shareBtnEl = document.getElementById('share-comparison-button')
    const xrayBtnEl = document.getElementById('open-xray-button')
    const diffToggleEl = document.getElementById('toggle-diff-only')
    const stickyBarEl = document.getElementById('comparison-sticky-bar')
    const intentBarEl = document.getElementById('comparison-intent-bar')
    const zoomDialogEl = document.getElementById('bike-zoom-dialog')
    const tireDialogEl = document.getElementById('tire-quick-dialog')
    let lastRiderKg = 75
    const tableEl = document.querySelector('.comparison-table')
    const SHARE_COVER_IMAGE = '/assets/img/brand/story-aero-bike-1200x675.webp'

    const SPEC_GLOSSARY = [
      { test: /dura-ace di2/i, title: 'Shimano Dura-Ace Di2', text: 'Topo de linha de estrada da Shimano em peso e rigidez, padrão das equipes profissionais no WorldTour.', href: '/2026/07/shimano-105-vs-ultegra/', linkLabel: 'Hierarquia Shimano' },
      { test: /ultegra di2/i, title: 'Shimano Ultegra Di2', text: 'Mais leve que o 105 Di2, com resposta mais rápida e ergonomia voltada a performance e provas longas.', href: '/2026/07/shimano-105-vs-ultegra/', linkLabel: '105 vs Ultegra' },
      { test: /105 di2/i, title: 'Shimano 105 Di2', text: 'Grupo eletrônico de 12v com trocas precisas e sem cabo mecânico; referência de entrada no eletrônico.', href: '/2026/12/shimano-105-di2-vs-105-mecanico-12v/', linkLabel: '105 Di2 vs 105 Mecânico' },
      { test: /xt di2/i, title: 'Shimano XT Di2', text: 'Transmissão eletrônica de MTB da Shimano voltada à precisão sob carga em trilhas técnicas e provas XC.', href: '/categorias/', linkLabel: 'Ver guias técnicos' },
      { test: /slx/i, title: 'Shimano SLX', text: 'Linha intermediária de MTB que entrega durabilidade e ergonomia próxima do XT com custo menor.', href: '/categorias/', linkLabel: 'Ver guias técnicos' },
      { test: /deore/i, title: 'Shimano Deore', text: 'Referência de confiabilidade e custo-benefício no MTB moderno, com ampla oferta de peças de reposição.', href: '/categorias/', linkLabel: 'Ver guias técnicos' },
      { test: /grx/i, title: 'Shimano GRX', text: 'Grupo dedicado a gravel, com relações mais leves para subidas soltas e ergonomia pensada para controle fora do asfalto.', href: '/2026/12/scott-addict-30-vs-addict-50-vs-gravel-30-2026/', linkLabel: 'Addict vs Addict Gravel' },
      { test: /t-type|transmission/i, title: 'SRAM T-Type Transmission', text: 'Arquitetura sem gancheira tradicional (montagem direta UDH) que permite trocas precisas sob força máxima de pedalada.', href: '/categorias/', linkLabel: 'Ver guias técnicos' },
      { test: /\baxs\b/i, title: 'SRAM AXS', text: 'Ecossistema eletrônico sem fio da SRAM para MTB e estrada, com configuração e diagnóstico via aplicativo.', href: '/categorias/', linkLabel: 'Ver guias técnicos' },
      { test: /\budh\b/i, title: 'Padrão UDH', text: 'Gancheira universal de câmbio (Universal Derailleur Hanger) que facilita reposição e habilita grupos direct-mount T-Type.', href: '/categorias/', linkLabel: 'Ver guias técnicos' },
      { test: /tubeless/i, title: 'Tubeless Ready', text: 'Aro e pneu preparados para rodar sem câmara com selante, reduzindo furos por beliscão e permitindo menor pressão.', href: '/calculadoras/pressao-pneus/', linkLabel: 'Calcular pressão ideal' },
      { test: /\bhmx\b/i, title: 'Carbono HMX', text: 'Fibra de módulo mais alto usada nas linhas de topo da Scott, reduzindo peso e elevando rigidez frente ao HMF.', href: '/2026/08/hmf-hmx-carbono-scott/', linkLabel: 'Carbono HMF vs HMX' },
      { test: /\bhmf\b/i, title: 'Carbono HMF', text: 'Camada de carbono da Scott com equilíbrio entre leveza, rigidez e absorção de vibração para uso amplo.', href: '/2026/08/hmf-hmx-carbono-scott/', linkLabel: 'Carbono HMF vs HMX' },
      { test: /avinox/i, title: 'Sistema Avinox', text: 'Conjunto motor/bateria de alta entrega de torque para E-MTB, focado em subidas técnicas e autonomia em trilha.', href: '/categorias/', linkLabel: 'Ver guias técnicos' },
      { test: /^carbono$/i, title: 'Quadro de carbono', text: 'Menor peso estrutural e melhor absorção de vibrações; a construção das camadas define rigidez e massa.', href: '/2026/07/quadro-de-carbono-vs-aluminio-em-bikes-de-estrada/', linkLabel: 'Carbono vs Alumínio' },
      { test: /^alumínio$/i, title: 'Quadro de alumínio', text: 'Custo acessível, manutenção simples e maior tolerância a impactos pontuais no uso diário ou trilhas.', href: '/2026/07/quadro-de-carbono-vs-aluminio-em-bikes-de-estrada/', linkLabel: 'Carbono vs Alumínio' },
      { test: /disco hidráulico/i, title: 'Freio a disco hidráulico', text: 'Frenagem consistente em chuva e descidas longas, com modulação superior e menor esforço nos dedos.', href: '/2026/08/alinhamento-pinca-rotores/', linkLabel: 'Alinhamento de pinça e rotores' },
      { test: /mtb cross-country/i, title: 'MTB Cross-Country (XC)', text: 'Geometria voltada à eficiência de subida e velocidade em trilhas rápidas; pode ser hardtail (Scale) ou full (Spark/Cattura).', href: '/2026/12/scott-scale-910-vs-spark-rc-expert-2027-hardtail-ou-full/', linkLabel: 'Hardtail ou full?' }
    ]

    let catalog
    const selectedIds = [null, null, null]
    let activeSlot = 0
    let visibleLimit = 12
    let lastComparedIds = null
    let shareScriptPromise = null
    let diffOnly = false
    let activeIntent = null
    let resultsInView = true
    let theadOutOfView = false
    let tableInView = false
    let stickyObservers = []
    let tipCounter = 0
    let activeZoomCleanup = null

    try {
      catalog = await TheBikerBlog.utils.loadCatalog()
      if (!catalog || !Array.isArray(catalog.bikes)) throw new Error('Catálogo inválido')
    } catch (error) {
      console.error(error)
      errorEl.hidden = false
      errorEl.textContent = 'Não foi possível carregar os dados do comparador. Tente novamente mais tarde.'
      return
    }

    const bikes = catalog.bikes.slice().sort((a, b) => `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`, 'pt-BR'))

    function prefersReducedMotion() {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    }

    function withViewTransition(fn) {
      if (typeof document.startViewTransition === 'function' && !prefersReducedMotion()) {
        try {
          const transition = document.startViewTransition(fn)
          if (transition && transition.ready && typeof transition.ready.catch === 'function') transition.ready.catch(() => {})
          if (transition && transition.finished && typeof transition.finished.catch === 'function') transition.finished.catch(() => {})
          return
        } catch (error) {}
      }
      fn()
    }

    function escapeHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char])
    }

    function imageUrl(bike) {
      if (!bike || !bike.image) return ''
      return bike.image.startsWith('http') ? bike.image : `${BASE}${bike.image}`
    }

    function hdImageUrl(bike) {
      const raw = bike && bike.image ? String(bike.image) : ''
      if (raw.startsWith('/assets/img/products/comparator/')) {
        return `${BASE}${raw.replace('/assets/img/products/comparator/', '/assets/img/products/comparator-hd/')}`
      }
      return imageUrl(bike)
    }

    function displayModel(bike) {
      const model = String(bike && bike.model || '').trim()
      const year = bike && bike.year ? String(bike.year) : ''
      if (year && model.endsWith(` ${year}`)) return model.slice(0, -(year.length + 1)).trim()
      return model
    }

    function safeHttpUrl(value) {
      if (!value) return ''
      try {
        const parsed = new URL(String(value))
        return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : ''
      } catch (error) {
        return ''
      }
    }

    function buildStoreUrl(bike) {
      const safe = safeHttpUrl(bike && bike.storeProductUrl)
      if (!safe) return ''
      try {
        const url = new URL(safe)
        url.searchParams.set('utm_source', 'thebikerblog')
        url.searchParams.set('utm_medium', 'blog')
        url.searchParams.set('utm_campaign', 'comparar')
        url.searchParams.set('utm_content', `compare_${slugify(bike.id || bike.model)}`)
        return url.toString()
      } catch (error) {
        return safe
      }
    }

    function bikePageUrl(bike) {
      if (!bike || !bike.slug) return ''
      return `${BASE}/bikes/${bike.slug}/`
    }

    function terrainForCategory(category) {
      const cat = String(category || '').toLowerCase()
      if (cat === 'gravel') return 'gravel'
      if (cat.includes('mtb')) return 'trail'
      return 'road-smooth'
    }

    function buildGearCalcUrl(bike) {
      const rings = Array.isArray(bike && bike.chainrings) ? bike.chainrings.filter(n => Number.isFinite(Number(n)) && Number(n) > 0) : []
      const cas = bike && bike.cassette
      const small = cas && Number(cas.smallest)
      const large = cas && Number(cas.largest)
      if (!rings.length || !small || !large) return ''
      const params = new URLSearchParams()
      params.set('coroas', rings.join(','))
      params.set('cassete', `${small}-${large}`)
      if (numericValue(bike.tireWidthMm)) params.set('pneu', String(Math.round(bike.tireWidthMm)))
      params.set('bike', `${bike.brand} ${displayModel(bike)}`)
      return `${BASE}/calculadoras/relacao-marchas/?${params.toString()}`
    }

    function defaultBikeWeight(bike) {
      const w = numericValue(bike && bike.weightKg)
      if (w != null) return Math.max(5, Math.min(35, w))
      const cat = String((bike && bike.category) || '').toLowerCase()
      if (cat === 'e-mtb') return 20
      if (cat.includes('mtb')) return 11.5
      if (cat === 'gravel') return 9.5
      return 8.5
    }

    function defaultTireWidth(bike) {
      const w = numericValue(bike && bike.tireWidthMm)
      if (w != null) return Math.max(23, Math.min(70, Math.round(w)))
      const cat = String((bike && bike.category) || '').toLowerCase()
      if (cat.includes('mtb') || cat === 'e-mtb') return 57
      if (cat === 'gravel') return 40
      return 28
    }

    function buildTireCalcUrl(bike, overrides) {
      const opts = overrides || {}
      const params = new URLSearchParams()
      const width = opts.tireWidth != null ? Number(opts.tireWidth) : numericValue(bike && bike.tireWidthMm)
      if (width != null && Number.isFinite(width)) params.set('largura', String(Math.max(23, Math.min(70, Math.round(width)))))
      const terrain = opts.terrain || terrainForCategory(bike && bike.category)
      params.set('terreno', terrain)
      const setup = opts.setup || (bike && bike.tubelessReady === true ? 'tubeless' : '')
      if (setup) params.set('montagem', setup)
      const bikeKg = opts.bikeKg != null ? Number(opts.bikeKg) : numericValue(bike && bike.weightKg)
      if (bikeKg != null && Number.isFinite(bikeKg)) params.set('pesoBike', String(Math.max(5, Math.min(35, bikeKg))))
      const riderKg = opts.riderKg != null ? Number(opts.riderKg) : null
      if (riderKg != null && Number.isFinite(riderKg)) params.set('pesoCiclista', String(Math.max(35, Math.min(160, riderKg))))
      if (opts.wet) params.set('molhado', '1')
      params.set('bike', `${bike.brand} ${displayModel(bike)}`)
      return `${BASE}/calculadoras/pressao-pneus/?${params.toString()}`
    }

    function openTireQuickDialog(bike) {
      if (!tireDialogEl || !bike) return
      if (!window.TheBikerBlogCalculators || typeof window.TheBikerBlogCalculators.calculateTirePressure !== 'function') {
        window.location.href = buildTireCalcUrl(bike)
        return
      }
      const initWidth = defaultTireWidth(bike)
      const initBikeKg = defaultBikeWeight(bike)
      const initTerrain = terrainForCategory(bike.category)
      const initSetup = bike.tubelessReady === true ? 'tubeless' : 'tube'
      const initialUrl = buildTireCalcUrl(bike, {
        riderKg: lastRiderKg,
        bikeKg: initBikeKg,
        tireWidth: initWidth,
        terrain: initTerrain,
        setup: initSetup,
        wet: false
      })

      tireDialogEl.innerHTML = `<div class="tire-quick-inner">
        <div class="tire-quick-head">
          <div>
            <span class="tire-quick-kicker">Pressão rápida</span>
            <h2 id="tire-quick-title">${escapeHtml(bike.brand)} ${escapeHtml(displayModel(bike))}</h2>
            <p class="tire-quick-sub">${escapeHtml(formatTires(bike))}</p>
          </div>
          <button type="button" class="tire-quick-close" data-tire-close aria-label="Fechar cálculo de pressão"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
        </div>

        <div class="tire-quick-result" aria-live="polite">
          <div class="tire-quick-output" data-tire-output>
            <div class="tire-quick-wheel">
              <span>Dianteira</span>
              <strong data-tire-front-psi>—</strong>
              <small data-tire-front-bar>— bar</small>
            </div>
            <div class="tire-quick-wheel">
              <span>Traseira</span>
              <strong data-tire-rear-psi>—</strong>
              <small data-tire-rear-bar>— bar</small>
            </div>
          </div>
          <p class="tire-quick-meta" data-tire-meta></p>
          <p class="tire-quick-error" data-tire-error role="alert" hidden></p>
        </div>

        <div class="tire-quick-grid">
          <label class="tire-quick-field">
            <span>Seu peso (kg)</span>
            <input id="quick-tire-rider" type="number" min="35" max="160" step="1" value="${escapeHtml(lastRiderKg)}" inputmode="decimal">
          </label>
          <label class="tire-quick-field">
            <span>Peso da bike (kg)</span>
            <input id="quick-tire-bike" type="number" min="5" max="35" step="0.1" value="${escapeHtml(initBikeKg)}" inputmode="decimal">
          </label>
          <label class="tire-quick-field">
            <span>Largura do pneu (mm)</span>
            <input id="quick-tire-width" type="number" min="23" max="70" step="1" value="${escapeHtml(initWidth)}" inputmode="numeric">
          </label>
          <label class="tire-quick-field">
            <span>Terreno</span>
            <select id="quick-tire-terrain">
              <option value="road-smooth"${initTerrain === 'road-smooth' ? ' selected' : ''}>Asfalto liso</option>
              <option value="road-rough"${initTerrain === 'road-rough' ? ' selected' : ''}>Asfalto irregular</option>
              <option value="gravel"${initTerrain === 'gravel' ? ' selected' : ''}>Cascalho / terra</option>
              <option value="trail"${initTerrain === 'trail' ? ' selected' : ''}>Trilha e MTB</option>
            </select>
          </label>
          <label class="tire-quick-field tire-quick-field--full">
            <span>Montagem</span>
            <select id="quick-tire-setup">
              <option value="tubeless"${initSetup === 'tubeless' ? ' selected' : ''}>Tubeless (sem câmara)</option>
              <option value="tpu"${initSetup === 'tpu' ? ' selected' : ''}>Câmara de TPU</option>
              <option value="tube"${initSetup === 'tube' ? ' selected' : ''}>Câmara de butil</option>
            </select>
          </label>
          <label class="tire-quick-check tire-quick-field--full">
            <input id="quick-tire-wet" type="checkbox">
            <span>Piso molhado / chuva (−5%)</span>
          </label>
        </div>

        <div class="tire-quick-footer">
          <a class="tire-quick-more" data-tire-more-link href="${escapeHtml(initialUrl)}">
            <span>Mais informações na calculadora completa</span>
            <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </a>
        </div>
      </div>`

      const riderInput = tireDialogEl.querySelector('#quick-tire-rider')
      const bikeInput = tireDialogEl.querySelector('#quick-tire-bike')
      const widthInput = tireDialogEl.querySelector('#quick-tire-width')
      const terrainInput = tireDialogEl.querySelector('#quick-tire-terrain')
      const setupInput = tireDialogEl.querySelector('#quick-tire-setup')
      const wetInput = tireDialogEl.querySelector('#quick-tire-wet')
      const frontPsiEl = tireDialogEl.querySelector('[data-tire-front-psi]')
      const frontBarEl = tireDialogEl.querySelector('[data-tire-front-bar]')
      const rearPsiEl = tireDialogEl.querySelector('[data-tire-rear-psi]')
      const rearBarEl = tireDialogEl.querySelector('[data-tire-rear-bar]')
      const metaEl = tireDialogEl.querySelector('[data-tire-meta]')
      const errorEl = tireDialogEl.querySelector('[data-tire-error]')
      const outputEl = tireDialogEl.querySelector('[data-tire-output]')
      const moreLinkEl = tireDialogEl.querySelector('[data-tire-more-link]')
      const closeBtn = tireDialogEl.querySelector('[data-tire-close]')

      function recalc() {
        const payload = {
          riderKg: riderInput.value,
          bikeKg: bikeInput.value,
          tireWidth: widthInput.value,
          terrain: terrainInput.value,
          setup: setupInput.value,
          wet: wetInput.checked
        }
        try {
          const res = window.TheBikerBlogCalculators.calculateTirePressure(payload)
          const parsedRider = Number(payload.riderKg)
          if (Number.isFinite(parsedRider) && parsedRider >= 35 && parsedRider <= 160) {
            lastRiderKg = parsedRider
          }
          errorEl.hidden = true
          outputEl.classList.remove('is-invalid')
          frontPsiEl.textContent = `${res.front.psi} PSI`
          frontBarEl.textContent = `${res.front.bar.toFixed(1).replace('.', ',')} bar`
          rearPsiEl.textContent = `${res.rear.psi} PSI`
          rearBarEl.textContent = `${res.rear.bar.toFixed(1).replace('.', ',')} bar`
          metaEl.textContent = `Peso total: ${res.systemKg.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg · Respeite o limite impresso no pneu e no aro.`
          moreLinkEl.href = buildTireCalcUrl(bike, {
            riderKg: payload.riderKg,
            bikeKg: payload.bikeKg,
            tireWidth: payload.tireWidth,
            terrain: payload.terrain,
            setup: payload.setup,
            wet: payload.wet
          })
        } catch (err) {
          outputEl.classList.add('is-invalid')
          frontPsiEl.textContent = '—'
          frontBarEl.textContent = '— bar'
          rearPsiEl.textContent = '—'
          rearBarEl.textContent = '— bar'
          metaEl.textContent = ''
          errorEl.textContent = err && err.message ? err.message : 'Confira os valores informados.'
          errorEl.hidden = false
          moreLinkEl.href = buildTireCalcUrl(bike)
        }
      }

      ;[riderInput, bikeInput, widthInput, terrainInput, setupInput, wetInput].forEach(el => {
        el.addEventListener('input', recalc)
        el.addEventListener('change', recalc)
      })
      if (closeBtn) closeBtn.addEventListener('click', () => tireDialogEl.close())

      recalc()
      if (window.TheBikerBlog && typeof window.TheBikerBlog.track === 'function') {
        window.TheBikerBlog.track('tool', 'tire_quick_overlay', bike.id)
      }
      if (!tireDialogEl.open) {
        if (typeof tireDialogEl.showModal === 'function') tireDialogEl.showModal()
        else tireDialogEl.setAttribute('open', '')
      }
      if (riderInput && typeof riderInput.focus === 'function') riderInput.focus({ preventScroll: true })
    }

    function bikeAlt(bike) {
      return `Bicicleta ${bike.brand} ${displayModel(bike)} ${bike.year} — ${categoryLabel(bike.category)}, vista lateral`
    }

    function findGlossary(value) {
      const text = String(value || '').trim()
      if (!text || isMissingValue(text)) return null
      return SPEC_GLOSSARY.find(entry => entry.test.test(text)) || null
    }

    function categoryLabel(category) {
      return CATEGORY_LABELS[category] || String(category || 'Categoria não informada').replace(/-/g, ' ')
    }

    function numericValue(value) {
      if (value == null || value === '') return null
      const number = Number(value)
      return Number.isFinite(number) ? number : null
    }

    function formatPrice(price) {
      const value = numericValue(price)
      return value == null ? 'Preço não informado' : `R$ ${value.toLocaleString('pt-BR')}`
    }

    function formatWeight(kg, approximate = false) {
      const value = numericValue(kg)
      if (value == null) return 'Não informado'
      const formatted = `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}\u00a0kg`
      return approximate ? `~${formatted} (aprox.)` : formatted
    }

    function formatDateNumeric(date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return 'data não informada'
      const parts = date.split('-')
      return `${parts[2]}/${parts[1]}/${parts[0]}`
    }

    function formatDate(date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return 'Data de verificação não informada'
      return `Dados conferidos em ${new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))}`
    }

    function confirmedText(value) {
      if (!value) return 'Não informado'
      const normalized = String(value).toLowerCase()
      return normalized.includes('não confirmado') || normalized.includes('não informado') || normalized.includes('pendente')
        ? 'Não informado'
        : String(value)
    }

    function translateValue(value, translations) {
      const confirmed = confirmedText(value)
      if (confirmed === 'Não informado') return confirmed
      return translations[String(confirmed).toLowerCase()] || confirmed
    }

    function frameLabel(value) {
      return translateValue(value, { carbon: 'Carbono', aluminum: 'Alumínio', aluminium: 'Alumínio', alloy: 'Alumínio' })
    }

    function wheelMaterialLabel(value) {
      const raw = String(value || '').toLowerCase()
      if (!raw) return ''
      if (raw.includes('carbon')) return 'Carbono'
      if (raw.includes('alloy') || raw.includes('alum')) return 'Alumínio'
      return ''
    }

    function shiftingLabel(value) {
      return translateValue(value, { mechanical: 'Mecânica', electronic: 'Eletrônica', wireless: 'Eletrônica sem fio' })
    }

    function formatGroupset(bike) {
      const grp = confirmedText(bike && bike.groupset)
      if (grp === 'Não informado') return grp
      const brand = confirmedText(bike && bike.drivetrainBrand)
      if (brand !== 'Não informado' && !grp.toLowerCase().includes(brand.toLowerCase())) {
        return `${brand} ${grp}`
      }
      return grp
    }

    function groupsetTier(groupset) {
      const text = String(groupset || '').toLowerCase()
      if (!text || isMissingValue(text)) return null
      if (/dura-ace|\bxx\s*sl\b|\bxx1?\b/i.test(text)) return 5
      if (/ultegra di2|105 di2|\bxt di2\b|\bx0\b|\bgx.*axs\b|s1000\s*axs|\bforce axs\b|\bred axs\b/i.test(text)) return 4
      if (/\b105\b|\bgrx\b|\bslx\b|eagle\s*90|rival/i.test(text)) return 3
      if (/deore|\bnx\b|eagle\s*70|tiagra|sora|claris|cues/i.test(text)) return 2
      if (/tourney|altus|acera|alivio/i.test(text)) return 1
      return null
    }

    function formatGearing(bike) {
      const rings = Array.isArray(bike && bike.chainrings) ? bike.chainrings.filter(n => Number.isFinite(Number(n)) && Number(n) > 0) : []
      const cas = bike && bike.cassette
      const small = cas && Number(cas.smallest)
      const large = cas && Number(cas.largest)
      if (!rings.length || !small || !large) return 'Não informado'
      const minRing = Math.min.apply(null, rings)
      const easiest = (minRing / large).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      return `${rings.join('/')} × ${small}-${large} (mín. ${easiest})`
    }

    function formatTires(bike) {
      const model = confirmedText(bike && bike.tiresModel)
      if (model === 'Não informado') return model
      const parts = [model]
      if (numericValue(bike.tireWidthMm)) parts.push(`${bike.tireWidthMm} mm`)
      if (bike.tubelessReady === true) parts.push('Tubeless Ready')
      return parts.join(' · ')
    }

    function isMissingValue(value) {
      return /não informado|preço não informado/i.test(String(value == null ? '' : value))
    }

    function normalizeValue(value) {
      return isMissingValue(value) ? 'Não informado' : String(value)
    }

    function truncateText(value, max) {
      const text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim()
      if (text.length <= max) return text
      return text.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'
    }

    function slugify(value) {
      return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    }

    function bikeById(id) {
      return bikes.find(bike => bike.id === id)
    }

    function sameSelection(a, b) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false
      return a.every((id, index) => id === b[index])
    }

    function hasComparison() {
      return Array.isArray(lastComparedIds) && lastComparedIds.length >= 2
    }

    function isStale() {
      if (!hasComparison()) return false
      return !sameSelection(selectedIds.filter(Boolean), lastComparedIds)
    }

    function populateFilter(select, values, prefix) {
      values.forEach(value => {
        const option = document.createElement('option')
        option.value = value
        option.textContent = `${prefix}: ${value}`
        select.appendChild(option)
      })
    }

    function renderSlots() {
      slotsEl.innerHTML = selectedIds.map((id, index) => {
        const bike = bikeById(id)
        const optional = index === 2
        const active = activeSlot === index ? ' is-active' : ''
        if (!bike) {
          return `<button class="comparison-slot comparison-slot-empty${active}" type="button" data-slot="${index}" aria-label="Selecionar bicicleta ${index + 1}${optional ? ', opcional' : ''}">
            <span class="slot-label">Bicicleta ${index + 1} <b>${optional ? 'Opcional' : 'Obrigatória'}</b></span>
            <span class="slot-empty-content"><i class="bi bi-plus-lg" aria-hidden="true"></i><strong>Selecionar bicicleta</strong><small>${optional ? 'Adicione se quiser comparar três modelos' : 'Escolha um modelo no catálogo abaixo'}</small></span>
          </button>`
        }
        return `<article class="comparison-slot comparison-slot-selected${active}" data-slot="${index}">
          <span class="slot-label">Bicicleta ${index + 1} <b>${optional ? 'Opcional' : 'Selecionada'}</b></span>
          <button class="slot-remove" type="button" data-remove-slot="${index}" aria-label="Remover ${escapeHtml(bike.brand)} ${escapeHtml(displayModel(bike))}"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
          <img src="${escapeHtml(imageUrl(bike))}" alt="${escapeHtml(bike.brand)} ${escapeHtml(displayModel(bike))}" width="320" height="200">
          <span class="product-brand">${escapeHtml(bike.brand)}</span>
          <strong>${escapeHtml(displayModel(bike))}</strong>
          <small>${escapeHtml(bike.year)} · ${escapeHtml(categoryLabel(bike.category))}</small>
        </article>`
      }).join('')

      slotsEl.querySelectorAll('[data-slot]').forEach(slot => {
        slot.addEventListener('click', event => {
          if (event.target.closest('[data-remove-slot]')) return
          activeSlot = Number(slot.dataset.slot)
          renderSlots()
        })
      })
      slotsEl.querySelectorAll('[data-remove-slot]').forEach(button => {
        button.addEventListener('click', () => {
          const index = Number(button.dataset.removeSlot)
          selectedIds[index] = null
          activeSlot = index
          renderAll()
        })
      })
    }

    function filteredBikes() {
      const term = searchEl.value.trim().toLocaleLowerCase('pt-BR')
      return bikes.filter(bike => {
        const matchesTerm = !term || `${bike.brand} ${bike.model} ${bike.groupset || ''}`.toLocaleLowerCase('pt-BR').includes(term)
        return matchesTerm && (!brandEl.value || bike.brand === brandEl.value) && (!categoryEl.value || bike.category === categoryEl.value) && (!yearEl.value || String(bike.year) === yearEl.value)
      })
    }

    function renderCatalog() {
      const visible = filteredBikes()
      countEl.textContent = `(${visible.length})`
      const effectiveLimit = (visible.length - visibleLimit <= 2) ? visible.length : visibleLimit
      const rendered = visible.slice(0, effectiveLimit)
      showMoreEl.hidden = visible.length <= rendered.length
      showMoreEl.textContent = `Mostrar mais modelos (${visible.length - rendered.length})`
      if (!visible.length) {
        const searchLabel = searchEl.value.trim()
        const quickCats = [...new Set(bikes.map(bike => bike.category))].slice(0, 4)
        catalogEl.innerHTML = `<div class="catalog-empty-state" role="status" aria-live="polite">
          <p class="catalog-no-results">Nenhum modelo encontrado${searchLabel ? ` para <strong>"${escapeHtml(searchLabel)}"</strong>` : ' com os filtros escolhidos'}.</p>
          <div class="empty-state-actions">
            <button type="button" class="empty-reset-btn" data-clear-filters>Limpar busca e filtros</button>
            <a class="empty-duels-link" href="#duels-hub-title">Ver duelos prontos ↓</a>
          </div>
          <div class="empty-quick-cats" aria-label="Atalhos por categoria">
            <span>Explorar por categoria:</span>
            ${quickCats.map(cat => `<button type="button" class="empty-cat-pill" data-empty-category="${escapeHtml(cat)}">${escapeHtml(categoryLabel(cat))}</button>`).join('')}
          </div>
        </div>`
        return
      }
      catalogEl.innerHTML = rendered.map(bike => {
        const selectedIndex = selectedIds.indexOf(bike.id)
        const selected = selectedIndex >= 0
        const modelName = displayModel(bike)
        return `<article class="catalog-bike-card${selected ? ' is-selected' : ''}">
          <button type="button" data-bike-id="${escapeHtml(bike.id)}" aria-pressed="${selected}" aria-label="${selected ? 'Remover' : 'Selecionar'} ${escapeHtml(bike.brand)} ${escapeHtml(modelName)}">
            <span class="catalog-card-check"><i class="bi ${selected ? 'bi-check-lg' : 'bi-plus-lg'}" aria-hidden="true"></i></span>
            <span class="catalog-image"><img src="${escapeHtml(imageUrl(bike))}" alt="" width="360" height="220" loading="lazy"></span>
            <span class="product-brand">${escapeHtml(bike.brand)}</span>
            <strong>${escapeHtml(modelName)}</strong>
            <span class="catalog-meta">${escapeHtml(bike.year)} · ${escapeHtml(categoryLabel(bike.category))}</span>
            <span class="verified-label"><i class="bi bi-check-circle" aria-hidden="true"></i> Dados verificados</span>
            <span class="catalog-price">${escapeHtml(formatPrice(bike.priceLowest))}<small>Preço observado</small></span>
          </button>
        </article>`
      }).join('')
      catalogEl.querySelectorAll('[data-bike-id]').forEach(button => {
        button.addEventListener('click', () => toggleBike(button.dataset.bikeId))
      })
    }

    function toggleBike(id) {
      const existing = selectedIds.indexOf(id)
      if (existing >= 0) {
        selectedIds[existing] = null
        activeSlot = existing
      } else {
        let target = selectedIds[activeSlot] ? selectedIds.indexOf(null) : activeSlot
        if (target < 0) target = activeSlot
        selectedIds[target] = id
        activeSlot = Math.min(selectedIds.indexOf(null) >= 0 ? selectedIds.indexOf(null) : target, 2)
        const bike = bikeById(id)
        if (bike && typeof TheBikerBlog.trackCompareAdd === 'function') TheBikerBlog.trackCompareAdd(bike.id, bike.brand, bike.model)
      }
      renderAll()
    }

    function syncUrl(ids) {
      if (!window.history || typeof window.history.replaceState !== 'function') return
      try {
        const url = new URL(window.location.href)
        if (Array.isArray(ids) && ids.length >= 2) url.searchParams.set('bikes', ids.join(','))
        else url.searchParams.delete('bikes')
        window.history.replaceState(null, '', url.pathname + url.search + url.hash)
      } catch (error) {}
    }

    function readSharedSelection() {
      try {
        const raw = new URLSearchParams(window.location.search).get('bikes')
        if (!raw) return []
        const ids = []
        raw.split(',').forEach(part => {
          const id = part.trim()
          if (id && bikeById(id) && ids.indexOf(id) < 0 && ids.length < 3) ids.push(id)
        })
        return ids
      } catch (error) {
        return []
      }
    }

    function updateAction() {
      const count = selectedIds.filter(Boolean).length
      const selected = selectedIds.map(bikeById).filter(Boolean)
      const stale = isStale()
      const freshResults = hasComparison() && !resultsEl.hidden && !stale

      clearEl.hidden = count === 0
      if (commandEl) {
        commandEl.classList.toggle('is-ready', count >= 2)
        commandEl.classList.toggle('is-stale', stale)
      }
      if (commandCountEl) commandCountEl.textContent = `${count}/3`
      commandLeds.forEach((led, index) => {
        led.classList.toggle('is-on', index < count)
        led.classList.toggle('is-next', index === count && count < 3)
      })

      compareEl.disabled = count < 2
      compareEl.textContent = count < 2
        ? (count === 1 ? 'Selecione mais uma bike' : 'Selecione duas bicicletas')
        : stale ? 'Atualizar comparação →' : `Comparar ${count} bikes →`
      statusEl.textContent = count === 0
        ? 'Nenhuma bicicleta selecionada.'
        : count === 1
          ? 'Selecione mais uma bicicleta para comparar.'
          : stale
            ? 'Seleção alterada: atualize a comparação.'
            : `${count} bicicletas prontas para comparação.`

      mobileBarEl.hidden = count === 0 || (freshResults && resultsInView)
      mobileCountEl.textContent = `${count} de 3 selecionadas`
      mobileStatusEl.textContent = count < 2
        ? 'Escolha mais uma bike'
        : stale
          ? 'Seleção alterada'
          : (freshResults && !resultsInView)
            ? 'Comparação pronta abaixo'
            : 'Pronto para comparar'
      mobileCompareEl.disabled = count < 2
      mobileCompareEl.textContent = count < 2
        ? 'Comparar'
        : stale
          ? 'Atualizar'
          : (freshResults && !resultsInView)
            ? 'Ver tabela ↓'
            : `Comparar ${count}`
      mobileSelectedEl.innerHTML = selected.map(bike => `<img src="${escapeHtml(imageUrl(bike))}" alt="" width="42" height="42" loading="lazy">`).join('')

      if (staleNoteEl) staleNoteEl.hidden = !stale || resultsEl.hidden
      if (xrayBtnEl) xrayBtnEl.hidden = !freshResults
      if (shareBtnEl) {
        shareBtnEl.disabled = !freshResults
        shareBtnEl.title = freshResults
          ? 'Gerar link e carrossel do Instagram com esta comparação'
          : stale
            ? 'Atualize a comparação para compartilhar'
            : 'Gere uma comparação para compartilhar'
      }
    }

    const LABELS = {
      category: { group: 'quadro', icon: 'bi-signpost-split', label: 'Categoria', fn: bike => categoryLabel(bike.category) },
      frameMaterial: { group: 'quadro', icon: 'bi-hexagon', label: 'Material do quadro', fn: bike => frameLabel(bike.frameMaterial) },
      frameTechnology: { group: 'quadro', icon: 'bi-layers', label: 'Tecnologia do quadro', fn: bike => confirmedText(bike.frameTechnology) },
      forkModel: { group: 'quadro', icon: 'bi-diagram-2', label: 'Garfo / Suspensão', fn: bike => confirmedText(bike.forkModel) },
      wheelsModel: { group: 'quadro', icon: 'bi-vinyl', label: 'Rodas', fn: bike => confirmedText(bike.wheelsModel) },
      tiresModel: { group: 'quadro', icon: 'bi-circle', label: 'Pneus', fn: bike => formatTires(bike), calcLink: { href: '/calculadoras/pressao-pneus/', label: 'Calcular pressão →' } },
      groupset: { group: 'transmissao', icon: 'bi-gear-wide-connected', label: 'Grupo', fn: bike => formatGroupset(bike) },
      speeds: { group: 'transmissao', icon: 'bi-sliders', label: 'Velocidades', fn: bike => bike.speeds ? `${bike.speeds}v` : 'Não informado' },
      shifting: { group: 'transmissao', icon: 'bi-lightning-charge', label: 'Transmissão', fn: bike => shiftingLabel(bike.shifting) },
      gearing: { group: 'transmissao', icon: 'bi-speedometer', label: 'Relação', fn: bike => formatGearing(bike), calcLink: { href: '/calculadoras/relacao-marchas/', label: 'Simular marchas →' } },
      brakeType: { group: 'transmissao', icon: 'bi-record-circle', label: 'Tipo de freio', fn: bike => translateValue(bike.brakeType, { 'hydraulic-disc': 'Disco hidráulico', 'mechanical-disc': 'Disco mecânico', rim: 'Aro' }) },
      brakeModel: { group: 'transmissao', icon: 'bi-disc', label: 'Modelo de freio', fn: bike => confirmedText(bike.brakeModel) },
      weightKg: { group: 'numeros', icon: 'bi-speedometer2', label: 'Peso declarado', fn: bike => formatWeight(bike.weightKg, bike.weightApproximate), numeric: bike => numericValue(bike.weightKg), kind: 'weight' },
      price: { group: 'numeros', icon: 'bi-tag', label: 'Preço observado', fn: bike => formatPrice(bike.priceLowest), numeric: bike => numericValue(bike.priceLowest), kind: 'price' }
    }
    const CRITERIA = Object.keys(LABELS).map(key => Object.assign({ key }, LABELS[key]))

    function computeRows(selected) {
      return CRITERIA.map(spec => {
        const values = selected.map(bike => normalizeValue(spec.fn(bike)))
        const different = new Set(values).size > 1
        let deltas = null
        if (typeof spec.numeric === 'function') {
          const numeric = selected.map(spec.numeric)
          const present = numeric.filter(value => value != null)
          if (present.length >= 2 && new Set(present).size > 1) {
            const min = Math.min.apply(null, present)
            deltas = numeric.map(value => value == null ? null : value - min)
          }
        }
        return { spec, values, different, deltas }
      })
    }

    function deltaTextFor(row, index) {
      if (!row.deltas) return ''
      const delta = row.deltas[index]
      if (delta == null) return ''
      if (delta === 0) return row.spec.kind === 'weight' ? 'mais leve' : 'menor preço'
      if (row.spec.kind === 'weight') return `+${delta.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`
      return `+R$ ${delta.toLocaleString('pt-BR')}`
    }

    function priceStats(selected) {
      const entries = selected
        .map(bike => ({ bike, price: numericValue(bike.priceLowest) }))
        .filter(entry => entry.price != null)
        .sort((a, b) => a.price - b.price)
      if (!entries.length) return { entries, min: null, max: null, delta: null }
      const min = entries[0]
      const max = entries[entries.length - 1]
      return { entries, min, max, delta: max.price - min.price }
    }

    function shiftingStats(selected) {
      const counts = new Map()
      selected.forEach(bike => {
        const label = shiftingLabel(bike.shifting)
        const current = counts.get(label) || { label, count: 0 }
        current.count += 1
        counts.set(label, current)
      })
      return Array.from(counts.values())
    }

    function weightStats(selected) {
      const entries = selected
        .map(bike => ({ bike, weight: numericValue(bike.weightKg) }))
        .filter(entry => entry.weight != null)
        .sort((a, b) => a.weight - b.weight)
      if (!entries.length) return { entries, min: null }
      return { entries, min: entries[0] }
    }

    function renderSpecTier(groupset) {
      const tier = groupsetTier(groupset)
      if (!tier) return ''
      const segs = [1, 2, 3, 4, 5].map(level => `<i class="spec-tier-seg${level <= tier ? ' is-filled' : ''}" aria-hidden="true"></i>`).join('')
      return `<span class="spec-tier spec-tier--${tier}" aria-label="Nível do grupo ${tier} de 5 (${TIER_LABELS[tier]})"><span class="spec-tier-bar">${segs}</span><span class="spec-tier-label">${tier}/5 · ${TIER_LABELS[tier]}</span></span>`
    }

    function buildTakeaways(selected) {
      const prices = selected.map(b => numericValue(b.priceLowest))
      const validPrices = prices.filter(v => v != null)
      const minPrice = validPrices.length >= 2 ? Math.min.apply(null, validPrices) : null
      const maxPrice = validPrices.length >= 2 ? Math.max.apply(null, validPrices) : null

      const weights = selected.map(b => numericValue(b.weightKg))
      const validWeights = weights.filter(v => v != null)
      const minWeight = validWeights.length >= 2 ? Math.min.apply(null, validWeights) : null

      const tiers = selected.map(b => groupsetTier(b.groupset))
      const validTiers = tiers.filter(v => v != null)
      const maxTier = validTiers.length >= 2 ? Math.max.apply(null, validTiers) : null
      const minTier = validTiers.length >= 2 ? Math.min.apply(null, validTiers) : null

      const cats = [...new Set(selected.map(b => b.category))]
      const diffCats = cats.length > 1
      const anyCarbonFrame = selected.some(b => String(b.frameMaterial || '').toLowerCase() === 'carbon')
      const anyAlloyFrame = selected.some(b => /alum|alloy/i.test(String(b.frameMaterial || '')))
      const anyCarbonWheel = selected.some(b => wheelMaterialLabel(b.wheelsMaterial) === 'Carbono')
      const anyAlloyWheel = selected.some(b => wheelMaterialLabel(b.wheelsMaterial) !== 'Carbono')
      const anyElec = selected.some(b => b.shifting === 'electronic' || b.shifting === 'wireless')
      const anyMech = selected.some(b => b.shifting === 'mechanical')

      const cards = selected.map((bike, idx) => {
        const bullets = []
        const price = prices[idx]
        if (minPrice != null && maxPrice != null && minPrice !== maxPrice && price === minPrice) {
          bullets.push(`Menor preço observado: R$ ${(maxPrice - minPrice).toLocaleString('pt-BR')} abaixo da mais cara da seleção.`)
        }
        const tier = tiers[idx]
        if (maxTier != null && minTier != null && maxTier !== minTier && tier === maxTier) {
          bullets.push(`Conjunto de transmissão mais alto (${formatGroupset(bike)}, nível ${tier}/5).`)
        }
        if (anyElec && anyMech && (bike.shifting === 'electronic' || bike.shifting === 'wireless')) {
          bullets.push(bike.shifting === 'wireless' ? 'Transmissão eletrônica sem fio.' : 'Transmissão eletrônica.')
        }
        if (anyElec && anyMech && bike.shifting === 'mechanical') {
          bullets.push('Transmissão mecânica: manutenção sem recarga de bateria.')
        }
        if (anyCarbonWheel && anyAlloyWheel && wheelMaterialLabel(bike.wheelsMaterial) === 'Carbono') {
          bullets.push(`Rodas de carbono de fábrica (${confirmedText(bike.wheelsModel)}).`)
        }
        if (anyCarbonFrame && anyAlloyFrame && String(bike.frameMaterial || '').toLowerCase() === 'carbon') {
          bullets.push(`Quadro de carbono (${confirmedText(bike.frameTechnology)}).`)
        }
        if (anyCarbonFrame && anyAlloyFrame && /alum|alloy/i.test(String(bike.frameMaterial || ''))) {
          bullets.push(`Quadro em alumínio (${confirmedText(bike.frameTechnology)}), foco em custo-benefício e robustez diária.`)
        }
        if (minWeight != null && weights[idx] === minWeight && new Set(validWeights).size > 1) {
          bullets.push(`Menor peso declarado da comparação: ${formatWeight(minWeight)}.`)
        }
        if (diffCats) {
          bullets.push(`Proposta específica de ${categoryLabel(bike.category)}.`)
        }
        if (!bullets.length) {
          bullets.push(`Configuração verificada: ${formatGroupset(bike)} e quadro em ${frameLabel(bike.frameMaterial).toLowerCase()}.`)
        }
        return `<article class="takeaway-card">
          <div class="takeaway-head">
            <span>${escapeHtml(bike.brand)}</span>
            <h3>${escapeHtml(displayModel(bike))}</h3>
          </div>
          <ul>${bullets.slice(0, 4).map(item => `<li><i class="bi bi-check2" aria-hidden="true"></i><span>${escapeHtml(item)}</span></li>`).join('')}</ul>
        </article>`
      }).join('')

      const catNotice = diffCats
        ? `<p class="takeaways-notice"><i class="bi bi-info-circle" aria-hidden="true"></i> Esta seleção cruza categorias distintas (${cats.map(categoryLabel).join(' × ')}). Avalie preço e grupo junto com a proposta de uso de cada bike.</p>`
        : ''

      return `<div class="takeaways-header">
        <div>
          <span class="comparator-kicker">Síntese objetiva</span>
          <h3>Quando escolher cada modelo</h3>
        </div>
      </div>
      ${catNotice}
      <div class="takeaways-grid takeaway-cols-${selected.length}">${cards}</div>`
    }

    function computeIntents(selected) {
      const intents = []
      const priced = selected.map((bike, index) => ({ bike, index, price: numericValue(bike.priceLowest) })).filter(e => e.price != null)
      if (priced.length >= 2) {
        const min = Math.min.apply(null, priced.map(e => e.price))
        const max = Math.max.apply(null, priced.map(e => e.price))
        if (max > min) {
          const winners = priced.filter(e => e.price === min).map(e => e.index)
          const diff = max - min
          intents.push({
            id: 'budget',
            icon: 'bi-piggy-bank',
            label: 'Menor investimento',
            indexes: winners,
            reason: `${displayModel(selected[winners[0]])} tem o menor preço observado (${formatPrice(min)}, até R$ ${diff.toLocaleString('pt-BR')} abaixo).`
          })
        }
      }
      const elec = selected.map((bike, index) => (bike.shifting === 'electronic' || bike.shifting === 'wireless') ? index : -1).filter(i => i >= 0)
      if (elec.length > 0 && elec.length < selected.length) {
        intents.push({
          id: 'electronic',
          icon: 'bi-lightning-charge',
          label: 'Troca eletrônica',
          indexes: elec,
          reason: `Destaque para ${elec.map(i => displayModel(selected[i])).join(' e ')} — únicas da seleção com transmissão eletrônica confirmada.`
        })
      }
      const carbonWheels = selected.map((bike, index) => wheelMaterialLabel(bike.wheelsMaterial) === 'Carbono' ? index : -1).filter(i => i >= 0)
      if (carbonWheels.length > 0 && carbonWheels.length < selected.length) {
        intents.push({
          id: 'wheels',
          icon: 'bi-vinyl',
          label: 'Rodas de carbono',
          indexes: carbonWheels,
          reason: `${carbonWheels.map(i => displayModel(selected[i])).join(' e ')} já saem de fábrica com rodas de carbono.`
        })
      }
      const raceScore = selected.map((bike, index) => {
        const catRace = bike.category === 'road-race' || bike.category === 'road-aero' || bike.category === 'triathlon'
        const elecFlag = bike.shifting === 'electronic' || bike.shifting === 'wireless'
        const carbonFlag = String(bike.frameMaterial || '').toLowerCase() === 'carbon'
        const tierScore = groupsetTier(bike.groupset) || 0
        const score = (catRace ? 2 : 0) + (elecFlag ? 2 : 0) + (carbonFlag ? 1 : 0) + (tierScore >= 4 ? 1 : 0)
        return { index, score, bike }
      })
      const maxScore = Math.max.apply(null, raceScore.map(e => e.score))
      const raceWinners = raceScore.filter(e => e.score === maxScore).map(e => e.index)
      if (maxScore >= 2 && raceWinners.length < selected.length) {
        intents.push({
          id: 'race',
          icon: 'bi-speedometer2',
          label: 'Foco performance',
          indexes: raceWinners,
          reason: `Conjunto mais voltado à competição nos dados confirmados: ${raceWinners.map(i => `${displayModel(selected[i])} (${categoryLabel(selected[i].category)}, ${shiftingLabel(selected[i].shifting)})`).join(' · ')}.`
        })
      }
      return intents
    }

    function applyIntentHighlight(intents) {
      if (!tableEl) return
      const active = intents.find(item => item.id === activeIntent) || null
      const matchSet = new Set(active ? active.indexes : [])
      tableEl.querySelectorAll('[data-bike-index]').forEach(cell => {
        cell.classList.toggle('is-intent-match', active && matchSet.has(Number(cell.getAttribute('data-bike-index'))))
      })
      if (intentBarEl) {
        intentBarEl.querySelectorAll('[data-intent]').forEach(btn => {
          const on = active && btn.getAttribute('data-intent') === active.id
          btn.setAttribute('aria-pressed', String(Boolean(on)))
        })
        const note = intentBarEl.querySelector('.intent-bar-reason')
        if (note) {
          note.textContent = active ? active.reason : ''
          note.hidden = !active
        }
      }
    }

    function renderIntentBar(selected) {
      if (!intentBarEl) return
      const intents = computeIntents(selected)
      activeIntent = null
      if (!intents.length) {
        intentBarEl.hidden = true
        intentBarEl.innerHTML = ''
        return
      }
      intentBarEl.hidden = false
      intentBarEl.innerHTML = `<div class="intent-bar-row">
        <span class="intent-bar-label">Qual é o seu pedal?</span>
        <div class="intent-bar-pills">
          ${intents.map(item => `<button type="button" class="intent-pill" data-intent="${item.id}" aria-pressed="false"><i class="bi ${item.icon}" aria-hidden="true"></i>${escapeHtml(item.label)}</button>`).join('')}
        </div>
      </div>
      <p class="intent-bar-reason" hidden></p>`
      intentBarEl.querySelectorAll('[data-intent]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-intent')
          activeIntent = activeIntent === id ? null : id
          applyIntentHighlight(intents)
          if (typeof TheBikerBlog.trackCompareIntent === 'function') {
            TheBikerBlog.trackCompareIntent(activeIntent || 'clear')
          }
        })
      })
    }

    function teardownZoomLoop() {
      if (typeof activeZoomCleanup === 'function') {
        activeZoomCleanup()
        activeZoomCleanup = null
      }
    }

    const XRAY_PARTS = [
      { id: 'frame', label: 'Quadro', chip: 'Quadro', icon: 'bi-hexagon' },
      { id: 'fork', label: 'Garfo / Suspensão', chip: 'Garfo / Susp.', icon: 'bi-diagram-2' },
      { id: 'cockpit', label: 'Cockpit (Guidão & Mesa)', chip: 'Cockpit', icon: 'bi-arrows-expand-vertical' },
      { id: 'saddle', label: 'Selim & Canote', chip: 'Selim', icon: 'bi-distribute-vertical' },
      { id: 'drivetrain', label: 'Transmissão', chip: 'Transmissão', icon: 'bi-gear-wide-connected' },
      { id: 'brakes', label: 'Freios', chip: 'Freios', icon: 'bi-record-circle' },
      { id: 'wheels', label: 'Rodas', chip: 'Rodas', icon: 'bi-vinyl' },
      { id: 'tires', label: 'Pneus', chip: 'Pneus', icon: 'bi-circle' }
    ]

    const XRAY_MESHES = {
      road: {
        frame: { x: 54, y: 40, zoom: 1.75, svg: '<g class="xray-svg-tubes"><path d="M 390 190 L 614 156 L 444 398 L 390 190 M 398 228 L 266 362 M 266 382 L 424 398 M 372 128 L 390 192 M 610 144 L 628 196" /></g>' },
        fork: { x: 70, y: 46, zoom: 1.95, svg: '<line x1="636" y1="204" x2="716" y2="366" class="xray-svg-fork" />' },
        cockpit: { x: 70, y: 17, zoom: 2.1, svg: '<g><path d="M 608 110 L 664 102 Q 730 92 738 142 Q 736 184 688 184" class="xray-svg-cockpit" /><path d="M 718 102 L 732 162" class="xray-svg-cockpit" /></g>' },
        saddle: { x: 35, y: 15, zoom: 2.1, svg: '<g><path d="M 284 78 L 402 82" class="xray-svg-saddle" /><line x1="354" y1="86" x2="386" y2="188" class="xray-svg-seatpost" /></g>' },
        drivetrain: { x: 43, y: 66.5, zoom: 1.9, svg: '<g><circle cx="236" cy="378" r="34" class="xray-svg-fill" /><path d="M 232 412 L 254 476" class="xray-svg-derailleur" /><circle cx="434" cy="408" r="44" class="xray-svg-fill" /><line x1="434" y1="408" x2="522" y2="422" class="xray-svg-crank" /><path d="M 240 356 L 434 368 M 254 476 L 434 458" class="xray-svg-chain" /></g>' },
        brakes: { x: 74, y: 60, zoom: 2.15, svg: '<g><circle cx="718" cy="364" r="32" class="xray-svg-fill" /><circle cx="244" cy="378" r="28" class="xray-svg-fill is-secondary" /></g>' },
        wheels: { x: 24, y: 48, zoom: 1.5, svg: '<g><circle cx="236" cy="375" r="142" class="xray-svg-rim" /><circle cx="723" cy="375" r="142" class="xray-svg-rim is-secondary" /></g>' },
        tires: { x: 89, y: 78, zoom: 1.55, svg: '<g><circle cx="723" cy="375" r="157" class="xray-svg-tire" /><circle cx="236" cy="375" r="157" class="xray-svg-tire is-secondary" /></g>' }
      },
      mtb: {
        frame: { x: 53, y: 42, zoom: 1.75, svg: '<g class="xray-svg-tubes"><path d="M 392 222 L 626 164 L 444 394 L 392 222 M 404 256 L 266 364 M 266 382 L 426 396 M 372 132 L 392 222 M 618 152 L 642 204" /></g>' },
        fork: { x: 72, y: 45.5, zoom: 1.95, svg: '<line x1="664" y1="196" x2="722" y2="364" class="xray-svg-fork is-mtb" />' },
        cockpit: { x: 66, y: 18, zoom: 2.15, svg: '<path d="M 596 116 L 642 114 L 716 122" class="xray-svg-cockpit" />' },
        saddle: { x: 35, y: 19, zoom: 2.1, svg: '<g><path d="M 294 112 L 406 116" class="xray-svg-saddle" /><line x1="352" y1="120" x2="390" y2="218" class="xray-svg-seatpost" /></g>' },
        drivetrain: { x: 44, y: 65, zoom: 1.9, svg: '<g><circle cx="236" cy="375" r="44" class="xray-svg-fill" /><path d="M 236 414 L 268 486" class="xray-svg-derailleur" /><circle cx="430" cy="400" r="30" class="xray-svg-fill" /><line x1="430" y1="400" x2="504" y2="402" class="xray-svg-crank" /><path d="M 244 338 L 430 374 M 268 486 L 430 426" class="xray-svg-chain" /></g>' },
        brakes: { x: 75, y: 61, zoom: 2.15, svg: '<g><circle cx="722" cy="371" r="36" class="xray-svg-fill" /><circle cx="240" cy="376" r="30" class="xray-svg-fill is-secondary" /></g>' },
        wheels: { x: 22, y: 46, zoom: 1.5, svg: '<g><circle cx="236" cy="373" r="133" class="xray-svg-rim is-mtb" /><circle cx="723" cy="373" r="133" class="xray-svg-rim is-mtb is-secondary" /></g>' },
        tires: { x: 89.5, y: 78, zoom: 1.55, svg: '<g><circle cx="723" cy="373" r="152" class="xray-svg-tire is-mtb" /><circle cx="236" cy="373" r="152" class="xray-svg-tire is-mtb is-secondary" /></g>' }
      }
    }

    function xrayMeshKey(bike) {
      const cat = String(bike?.category || '').toLowerCase()
      return (cat.includes('mtb') || cat === 'e-mtb') ? 'mtb' : 'road'
    }

    function buildPartDetails(bike, partId) {
      if (partId === 'frame') {
        const material = frameLabel(bike.frameMaterial)
        const tech = confirmedText(bike.frameTechnology)
        return {
          title: 'Quadro',
          subtitle: material,
          summary: tech !== 'Não informado' ? `${material} · ${tech}` : material,
          rows: [
            ['Material', material],
            ['Peso declarado', formatWeight(bike.weightKg, bike.weightApproximate)],
            ['Categoria', categoryLabel(bike.category)],
            ['Tecnologia', tech]
          ],
          extraHtml: '',
          glossary: findGlossary(bike.frameTechnology || bike.frameMaterial),
          calc: null
        }
      }
      if (partId === 'fork') {
        const model = confirmedText(bike.forkModel)
        return {
          title: 'Garfo / Suspensão',
          subtitle: categoryLabel(bike.category),
          summary: model,
          rows: [
            ['Modelo', model],
            ['Proposta', categoryLabel(bike.category)]
          ],
          extraHtml: '',
          glossary: findGlossary(bike.forkModel),
          calc: null
        }
      }
      if (partId === 'cockpit') {
        const handlebar = confirmedText(bike.handlebar)
        const stem = confirmedText(bike.stem)
        return {
          title: 'Cockpit',
          subtitle: 'Guidão & Mesa',
          summary: handlebar !== 'Não informado' ? handlebar : stem,
          rows: [
            ['Guidão', handlebar],
            ['Mesa / Avanço', stem],
            ['Proposta', categoryLabel(bike.category)]
          ],
          extraHtml: '',
          glossary: null,
          calc: null
        }
      }
      if (partId === 'saddle') {
        const saddleModel = confirmedText(bike.saddleModel)
        const seatpost = confirmedText(bike.seatpost)
        const cat = String(bike.category || '').toLowerCase()
        const isRoadOrGravel = cat.startsWith('road') || cat === 'gravel' || cat === 'triathlon'
        return {
          title: 'Selim & Canote',
          subtitle: categoryLabel(bike.category),
          summary: saddleModel !== 'Não informado' ? saddleModel : seatpost,
          rows: [
            ['Selim', saddleModel],
            ['Canote', seatpost]
          ],
          extraHtml: '',
          glossary: null,
          calc: isRoadOrGravel ? { href: `${BASE}/calculadoras/tamanho-road-bike/`, label: 'Calcular tamanho do quadro →' } : null
        }
      }
      if (partId === 'drivetrain') {
        const grp = formatGroupset(bike)
        const gUrl = buildGearCalcUrl(bike)
        const cat = String(bike.category || '').toLowerCase()
        const pedalNote = (cat.startsWith('road') || cat === 'triathlon')
          ? 'Vendidos à parte · padrão SPD-SL / Look'
          : cat === 'mtb-infantil'
            ? 'Plataforma (uso recreativo)'
            : 'Vendidos à parte · padrão SPD clip'
        return {
          title: 'Transmissão',
          subtitle: shiftingLabel(bike.shifting),
          summary: grp,
          rows: [
            ['Grupo', grp],
            ['Velocidades', bike.speeds ? `${bike.speeds}v` : 'Não informado'],
            ['Acionamento', shiftingLabel(bike.shifting)],
            ['Relação', formatGearing(bike)],
            ['Pedais', pedalNote]
          ],
          extraHtml: !isMissingValue(grp) ? renderSpecTier(bike.groupset) : '',
          glossary: findGlossary(bike.groupset),
          calc: gUrl ? { href: gUrl, label: 'Simular marchas →' } : null
        }
      }
      if (partId === 'brakes') {
        const type = translateValue(bike.brakeType, { 'hydraulic-disc': 'Disco hidráulico', 'mechanical-disc': 'Disco mecânico', rim: 'Aro' })
        const model = confirmedText(bike.brakeModel)
        return {
          title: 'Freios',
          subtitle: type,
          summary: model !== 'Não informado' ? model : type,
          rows: [
            ['Tipo', type],
            ['Modelo', model]
          ],
          extraHtml: '',
          glossary: findGlossary(bike.brakeModel),
          calc: null
        }
      }
      if (partId === 'wheels') {
        const model = confirmedText(bike.wheelsModel)
        const mat = wheelMaterialLabel(bike.wheelsMaterial)
        return {
          title: 'Rodas',
          subtitle: mat || 'Conjunto de rodas',
          summary: model,
          rows: [
            ['Modelo', model],
            ['Material', mat || 'Não informado']
          ],
          extraHtml: mat ? `<span class="wheel-material-badge${mat === 'Carbono' ? ' is-carbon' : ''}">${escapeHtml(mat)}</span>` : '',
          glossary: findGlossary(bike.wheelsModel),
          calc: null
        }
      }
      const tires = confirmedText(bike.tiresModel)
      const width = Number.isFinite(Number(bike.tireWidthMm)) ? `${bike.tireWidthMm} mm` : 'Não informado'
      const tubeless = bike.tubelessReady === true ? 'Sim' : bike.tubelessReady === false ? 'Não' : 'Não informado'
      const tUrl = buildTireCalcUrl(bike)
      return {
        title: 'Pneus',
        subtitle: Number.isFinite(Number(bike.tireWidthMm)) ? `${bike.tireWidthMm} mm` : 'Conjunto de pneus',
        summary: formatTires(bike),
        rows: [
          ['Modelo', tires],
          ['Largura', width],
          ['Tubeless Ready', tubeless]
        ],
        extraHtml: '',
        glossary: findGlossary(bike.tiresModel),
        calc: tUrl ? { href: tUrl, label: 'Calcular pressão →', tireBikeId: bike.id } : null
      }
    }

    function openPartXrayDialog(initialBike) {
      if (!zoomDialogEl) return
      const compared = (hasComparison() ? lastComparedIds.map(bikeById).filter(Boolean) : selectedIds.map(bikeById).filter(Boolean))
      if (!compared.length && !initialBike) return
      const pool = compared.length ? compared : [initialBike]
      let bikeIndex = initialBike ? Math.max(0, pool.findIndex(b => b.id === initialBike.id)) : 0
      let activePartId = null
      const reduced = prefersReducedMotion()
      const MIN_SCALE = 1
      const MAX_SCALE = 4

      function renderDialog() {
        teardownZoomLoop()
        const activeBike = pool[bikeIndex] || pool[0]
        const mesh = XRAY_MESHES[xrayMeshKey(activeBike)]
        const url = buildStoreUrl(activeBike)
        const fUrl = bikePageUrl(activeBike)

        let scale = 1
        let tx = 0
        let ty = 0
        let animTimer = 0
        let isDragging = false
        let dragMoved = false
        let startX = 0
        let startY = 0
        let startTx = 0
        let startTy = 0
        const pointers = new Map()
        let pinchStartDist = 0
        let pinchStartScale = 1

        const switcherHtml = pool.length >= 2
          ? `<div class="xray-bike-switcher" role="tablist" aria-label="Selecionar bike para inspecionar">
              ${pool.map((item, idx) => `<button type="button" role="tab" class="xray-bike-tab${idx === bikeIndex ? ' is-active' : ''}" data-xray-bike="${idx}" aria-selected="${idx === bikeIndex}">${escapeHtml(displayModel(item))}</button>`).join('')}
            </div>`
          : `<span class="xray-single-label">${escapeHtml(activeBike.brand)} · ${escapeHtml(displayModel(activeBike))}</span>`

        const svgPartsHtml = XRAY_PARTS.map(part => {
          const geo = mesh[part.id]
          return `<g class="xray-svg-part" data-svg-part="${part.id}">${geo.svg}</g>`
        }).join('')

        const hotspotsHtml = XRAY_PARTS.map(part => {
          const geo = mesh[part.id]
          return `<button type="button" class="xray-hotspot" data-part="${part.id}" style="left:${geo.x}%;top:${geo.y}%" aria-label="Inspecionar ${escapeHtml(part.label)}" aria-pressed="false">
            <span class="xray-hotspot-dot" aria-hidden="true"></span>
            <span class="xray-hotspot-tag" aria-hidden="true">${escapeHtml(part.chip)}</span>
          </button>`
        }).join('')

        const chipsHtml = XRAY_PARTS.map(part => {
          return `<button type="button" class="xray-part-chip" data-part-chip="${part.id}" aria-pressed="false">
            <i class="bi ${part.icon}" aria-hidden="true"></i>
            <span>${escapeHtml(part.chip)}</span>
          </button>`
        }).join('')

        zoomDialogEl.innerHTML = `<div class="zoom-dialog-inner">
          <div class="zoom-dialog-topbar">
            ${switcherHtml}
            <div class="xray-toolbar-right">
              <div class="xray-zoom-controls" aria-label="Controle de zoom">
                <button type="button" class="xray-zoom-btn" data-zoom-out aria-label="Diminuir zoom"><i class="bi bi-dash" aria-hidden="true"></i></button>
                <span class="xray-zoom-readout" data-zoom-readout aria-live="polite">100%</span>
                <button type="button" class="xray-zoom-btn" data-zoom-in aria-label="Aumentar zoom"><i class="bi bi-plus" aria-hidden="true"></i></button>
                <button type="button" class="xray-zoom-btn xray-zoom-btn--reset" data-zoom-reset aria-label="Resetar zoom para 1x" disabled>1x</button>
              </div>
              <button type="button" class="zoom-dialog-close" data-zoom-close aria-label="Fechar Raio-X"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
            </div>
          </div>
          <div class="xray-stage-shell">
            <div class="zoom-dialog-stage zoom-dialog-stage--xray-parts" data-xray-stage>
              <div class="xray-canvas" data-xray-canvas>
                <img src="${escapeHtml(hdImageUrl(activeBike))}" data-fallback-src="${escapeHtml(imageUrl(activeBike))}" alt="${escapeHtml(bikeAlt(activeBike))}" width="2048" height="1280" decoding="async" fetchpriority="high" draggable="false">
                <svg class="xray-svg-overlay" data-xray-svg viewBox="0 0 960 600" style="--xray-mask-url:url(&quot;${escapeHtml(hdImageUrl(activeBike))}&quot;)" aria-hidden="true">${svgPartsHtml}</svg>
                ${hotspotsHtml}
              </div>
              <span class="xray-stage-hint" data-stage-hint>Clique em uma peça para inspecionar · Scroll ou +/− para zoom até 4x</span>
            </div>
            <aside class="xray-part-overlay" data-part-overlay aria-live="polite" hidden></aside>
          </div>
          <div class="xray-part-bar" aria-label="Selecionar peça">
            <div class="xray-part-bar__chips">${chipsHtml}</div>
            <button type="button" class="xray-fullbike-btn" data-fullbike-btn hidden>Ver bike inteira</button>
          </div>
          <div class="zoom-dialog-footer">
            <div class="zoom-dialog-head">
              <span>${escapeHtml(activeBike.brand)} · ${escapeHtml(activeBike.year)} · ${escapeHtml(categoryLabel(activeBike.category))}</span>
              <h2 id="zoom-dialog-title">${escapeHtml(displayModel(activeBike))}</h2>
            </div>
            <div class="zoom-dialog-footer-meta">
              <strong class="xray-footer-price">${escapeHtml(formatPrice(activeBike.priceLowest))}</strong>
              <div class="zoom-dialog-actions">
                ${fUrl ? `<a class="spec-sheet-link" href="${escapeHtml(fUrl)}">Ficha completa <i class="bi bi-file-text" aria-hidden="true"></i></a>` : ''}
                ${url ? `<a class="store-cta-link store-cta-link--lg" href="${escapeHtml(url)}" target="_blank" rel="noopener" data-store-bike="${escapeHtml(activeBike.id)}">Ver na TheBiker Shop <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>` : ''}
              </div>
            </div>
          </div>
        </div>`

        const stage = zoomDialogEl.querySelector('[data-xray-stage]')
        const canvas = zoomDialogEl.querySelector('[data-xray-canvas]')
        const overlayEl = zoomDialogEl.querySelector('[data-part-overlay]')
        const readoutEl = zoomDialogEl.querySelector('[data-zoom-readout]')
        const zoomOutBtn = zoomDialogEl.querySelector('[data-zoom-out]')
        const zoomInBtn = zoomDialogEl.querySelector('[data-zoom-in]')
        const resetBtn = zoomDialogEl.querySelector('[data-zoom-reset]')
        const fullBikeBtn = zoomDialogEl.querySelector('[data-fullbike-btn]')
        const hintEl = zoomDialogEl.querySelector('[data-stage-hint]')
        const closeBtn = zoomDialogEl.querySelector('[data-zoom-close]')
        const imgEl = canvas.querySelector('img')
        const svgOverlayEl = canvas.querySelector('[data-xray-svg]')
        if (imgEl) {
          imgEl.addEventListener('error', () => {
            const fb = imgEl.getAttribute('data-fallback-src')
            if (fb && imgEl.getAttribute('src') !== fb) {
              imgEl.setAttribute('src', fb)
              if (svgOverlayEl) svgOverlayEl.style.setProperty('--xray-mask-url', `url("${fb}")`)
            }
          }, { once: true })
        }

        function clampTransform(nextScale, nextTx, nextTy) {
          const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, nextScale))
          if (s <= 1.001) return { scale: 1, tx: 0, ty: 0 }
          const stageRect = stage.getBoundingClientRect()
          const baseW = canvas.offsetWidth || stageRect.width
          const baseH = canvas.offsetHeight || stageRect.height
          const maxTx = Math.max(0, (baseW * s - stageRect.width) / 2) + baseW * 0.24
          const maxTy = Math.max(0, (baseH * s - stageRect.height) / 2) + baseH * 0.2
          return {
            scale: s,
            tx: Math.max(-maxTx, Math.min(maxTx, nextTx)),
            ty: Math.max(-maxTy, Math.min(maxTy, nextTy))
          }
        }

        function updateUiState() {
          const pct = Math.round(scale * 100)
          if (readoutEl) readoutEl.textContent = `${pct}%`
          if (zoomOutBtn) zoomOutBtn.disabled = scale <= MIN_SCALE + 0.01
          if (zoomInBtn) zoomInBtn.disabled = scale >= MAX_SCALE - 0.01
          const pristine = scale <= MIN_SCALE + 0.01 && !activePartId
          if (resetBtn) resetBtn.disabled = pristine
          if (fullBikeBtn) fullBikeBtn.hidden = pristine
          if (hintEl) hintEl.hidden = !pristine
          stage.classList.toggle('is-zoomed', scale > 1.01)
        }

        function applyTransform(nextScale, nextTx, nextTy, animate) {
          const clamped = clampTransform(nextScale, nextTx, nextTy)
          scale = clamped.scale
          tx = clamped.tx
          ty = clamped.ty
          if (animTimer) { window.clearTimeout(animTimer); animTimer = 0 }
          if (animate && !reduced) {
            canvas.classList.add('is-animating')
            animTimer = window.setTimeout(() => { canvas.classList.remove('is-animating') }, 360)
          } else {
            canvas.classList.remove('is-animating')
          }
          canvas.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`
          canvas.style.setProperty('--xray-pin-scale', (1 / Math.pow(scale, 0.78)).toFixed(3))
          updateUiState()
        }

        function zoomAroundClientPoint(nextScale, clientX, clientY, animate) {
          const stageRect = stage.getBoundingClientRect()
          const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, nextScale))
          if (s <= 1.001) {
            applyTransform(1, 0, 0, animate)
            return
          }
          const cx = clientX - (stageRect.left + stageRect.width / 2)
          const cy = clientY - (stageRect.top + stageRect.height / 2)
          const ratio = s / scale
          const nextTx = cx - (cx - tx) * ratio
          const nextTy = cy - (cy - ty) * ratio
          applyTransform(s, nextTx, nextTy, animate)
        }

        function focusPart(partId, shouldZoom) {
          const geo = mesh[partId]
          if (!geo) return
          const baseW = canvas.offsetWidth || 640
          const baseH = canvas.offsetHeight || 400
          const s = geo.zoom
          const partOffsetX = (geo.x / 100 - 0.5) * baseW
          const partOffsetY = (geo.y / 100 - 0.5) * baseH
          let nextTx = -partOffsetX * s
          let nextTy = -partOffsetY * s
          if (window.innerWidth > 760) {
            const stageW = stage.clientWidth || baseW
            // Shift bike toward the open half opposite the floating card
            nextTx += geo.x >= 50 ? stageW * 0.14 : -stageW * 0.14
          }
          if (shouldZoom) applyTransform(s, nextTx, nextTy, true)
        }

        function renderOverlay(partId) {
          if (!overlayEl) return
          if (!partId) {
            overlayEl.hidden = true
            overlayEl.classList.remove('is-left', 'is-right')
            overlayEl.innerHTML = ''
            return
          }
          const geo = mesh[partId]
          const details = buildPartDetails(activeBike, partId)
          const sideClass = geo.x >= 50 ? 'is-left' : 'is-right'
          overlayEl.classList.remove('is-left', 'is-right')
          overlayEl.classList.add(sideClass)
          const SHORT_SPEC_KEYS = new Set(['Velocidades', 'Acionamento', 'Material', 'Largura', 'Tubeless Ready', 'Tipo', 'Peso declarado'])
          const glossaryHtml = details.glossary
            ? `<details class="xray-overlay-glossary">
                <summary><i class="bi bi-info-circle" aria-hidden="true"></i><span>${escapeHtml(details.glossary.title)}</span></summary>
                <p>${escapeHtml(details.glossary.text)} <a href="${BASE}${escapeHtml(details.glossary.href)}">${escapeHtml(details.glossary.linkLabel)} →</a></p>
              </details>`
            : ''
          const calcHtml = details.calc
            ? (details.calc.tireBikeId
              ? `<button type="button" class="cell-calc-link cell-calc-btn xray-overlay-calc" data-tire-calc-bike="${escapeHtml(details.calc.tireBikeId)}">${escapeHtml(details.calc.label)}</button>`
              : `<a class="cell-calc-link xray-overlay-calc" href="${escapeHtml(details.calc.href)}">${escapeHtml(details.calc.label)}</a>`)
            : ''
          const metaRowHtml = (details.extraHtml || calcHtml)
            ? `<div class="xray-overlay-meta-row">${details.extraHtml || ''}${calcHtml}</div>`
            : ''
          const compareHtml = pool.length >= 2
            ? `<div class="xray-overlay-compare">
                <span class="xray-overlay-compare__title">Na sua comparação</span>
                <ul>
                  ${pool.map((item, idx) => {
                    const itemDetails = buildPartDetails(item, partId)
                    const current = idx === bikeIndex
                    return `<li><button type="button" class="xray-compare-row${current ? ' is-current' : ''}" data-overlay-bike="${idx}" aria-pressed="${current}">
                      <strong>${escapeHtml(displayModel(item))}</strong>
                      <span>${escapeHtml(itemDetails.summary)}</span>
                    </button></li>`
                  }).join('')}
                </ul>
              </div>`
            : ''

          overlayEl.innerHTML = `<div class="xray-overlay-head">
              <div>
                <span class="xray-overlay-kicker"><i class="xray-overlay-dot" aria-hidden="true"></i>Raio-X</span>
                <h3>${escapeHtml(details.title)}</h3>
              </div>
              <button type="button" class="xray-overlay-close" data-overlay-close aria-label="Fechar detalhes da peça"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
            </div>
            <dl class="xray-overlay-specs">
              ${details.rows.map(([k, v]) => `<div class="${SHORT_SPEC_KEYS.has(k) ? '' : 'is-wide'}"><dt>${escapeHtml(k)}</dt><dd${isMissingValue(v) ? ' class="is-missing"' : ''}>${escapeHtml(v)}</dd></div>`).join('')}
            </dl>
            ${metaRowHtml}
            ${glossaryHtml}
            ${compareHtml}`
          overlayEl.hidden = false

          const closeOverlayBtn = overlayEl.querySelector('[data-overlay-close]')
          if (closeOverlayBtn) closeOverlayBtn.addEventListener('click', () => selectPart(null, true))
          overlayEl.querySelectorAll('[data-overlay-bike]').forEach(btn => {
            btn.addEventListener('click', () => {
              const idx = Number(btn.getAttribute('data-overlay-bike'))
              if (!Number.isNaN(idx) && idx !== bikeIndex) {
                bikeIndex = idx
                renderDialog()
              }
            })
          })
        }

        function syncPartHighlight() {
          zoomDialogEl.querySelectorAll('[data-svg-part]').forEach(el => {
            el.classList.toggle('is-active', el.getAttribute('data-svg-part') === activePartId)
          })
          zoomDialogEl.querySelectorAll('[data-part]').forEach(el => {
            const on = el.getAttribute('data-part') === activePartId
            el.classList.toggle('is-active', on)
            el.setAttribute('aria-pressed', String(on))
          })
          zoomDialogEl.querySelectorAll('[data-part-chip]').forEach(el => {
            const on = el.getAttribute('data-part-chip') === activePartId
            el.classList.toggle('is-active', on)
            el.setAttribute('aria-pressed', String(on))
          })
        }

        function selectPart(partId, shouldZoom) {
          if (partId && partId === activePartId) {
            activePartId = null
          } else {
            activePartId = partId || null
          }
          syncPartHighlight()
          renderOverlay(activePartId)
          if (activePartId) {
            focusPart(activePartId, shouldZoom)
          } else if (shouldZoom) {
            applyTransform(1, 0, 0, true)
          }
          updateUiState()
        }

        function resetView() {
          activePartId = null
          syncPartHighlight()
          renderOverlay(null)
          applyTransform(1, 0, 0, true)
        }

        // Initial wiring
        zoomDialogEl.querySelectorAll('[data-xray-bike]').forEach(tab => {
          tab.addEventListener('click', () => {
            const idx = Number(tab.getAttribute('data-xray-bike'))
            if (!Number.isNaN(idx) && idx !== bikeIndex) {
              bikeIndex = idx
              renderDialog()
            }
          })
        })
        zoomDialogEl.querySelectorAll('[data-part]').forEach(btn => {
          btn.addEventListener('click', ev => {
            ev.stopPropagation()
            selectPart(btn.getAttribute('data-part'), true)
          })
        })
        zoomDialogEl.querySelectorAll('[data-part-chip]').forEach(btn => {
          btn.addEventListener('click', () => selectPart(btn.getAttribute('data-part-chip'), true))
        })
        if (closeBtn) closeBtn.addEventListener('click', () => { teardownZoomLoop(); zoomDialogEl.close() })
        if (resetBtn) resetBtn.addEventListener('click', resetView)
        if (fullBikeBtn) fullBikeBtn.addEventListener('click', resetView)
        if (zoomInBtn) {
          zoomInBtn.addEventListener('click', () => {
            const rect = stage.getBoundingClientRect()
            zoomAroundClientPoint(scale + 0.5, rect.left + rect.width / 2, rect.top + rect.height / 2, true)
          })
        }
        if (zoomOutBtn) {
          zoomOutBtn.addEventListener('click', () => {
            const rect = stage.getBoundingClientRect()
            zoomAroundClientPoint(scale - 0.5, rect.left + rect.width / 2, rect.top + rect.height / 2, true)
          })
        }

        const onWheel = ev => {
          ev.preventDefault()
          const factor = ev.deltaY < 0 ? 1.18 : 1 / 1.18
          zoomAroundClientPoint(scale * factor, ev.clientX, ev.clientY, false)
        }

        const onPointerDown = ev => {
          if (ev.target.closest('button, a, [data-part-overlay]')) return
          pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
          if (pointers.size === 2) {
            const pts = Array.from(pointers.values())
            pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
            pinchStartScale = scale
            isDragging = false
            return
          }
          if (pointers.size === 1) {
            isDragging = true
            dragMoved = false
            startX = ev.clientX
            startY = ev.clientY
            startTx = tx
            startTy = ty
            if (scale > 1.01) stage.classList.add('is-panning')
            if (stage.setPointerCapture) {
              try { stage.setPointerCapture(ev.pointerId) } catch (e) {}
            }
          }
        }

        const onPointerMove = ev => {
          if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
          if (pointers.size === 2 && pinchStartDist > 0) {
            const pts = Array.from(pointers.values())
            const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
            const midX = (pts[0].x + pts[1].x) / 2
            const midY = (pts[0].y + pts[1].y) / 2
            zoomAroundClientPoint(pinchStartScale * (dist / pinchStartDist), midX, midY, false)
            return
          }
          if (!isDragging || scale <= 1.01) return
          const dx = ev.clientX - startX
          const dy = ev.clientY - startY
          if (Math.hypot(dx, dy) > 5) dragMoved = true
          if (dragMoved) applyTransform(scale, startTx + dx, startTy + dy, false)
        }

        const onPointerUp = ev => {
          pointers.delete(ev.pointerId)
          if (pointers.size < 2) pinchStartDist = 0
          if (pointers.size === 0) {
            isDragging = false
            stage.classList.remove('is-panning')
          }
        }

        const onDblClick = ev => {
          if (ev.target.closest('button, a, [data-part-overlay]')) return
          if (scale > 1.2) {
            applyTransform(1, 0, 0, true)
          } else {
            zoomAroundClientPoint(2.2, ev.clientX, ev.clientY, true)
          }
        }

        const onKeyDown = ev => {
          if (!zoomDialogEl.open) return
          if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return
          if (ev.key === '+' || ev.key === '=') {
            ev.preventDefault()
            const rect = stage.getBoundingClientRect()
            zoomAroundClientPoint(scale + 0.5, rect.left + rect.width / 2, rect.top + rect.height / 2, true)
          } else if (ev.key === '-' || ev.key === '_') {
            ev.preventDefault()
            const rect = stage.getBoundingClientRect()
            zoomAroundClientPoint(scale - 0.5, rect.left + rect.width / 2, rect.top + rect.height / 2, true)
          } else if (ev.key === '0') {
            ev.preventDefault()
            resetView()
          } else if (ev.key === 'Escape' && activePartId) {
            ev.preventDefault()
            selectPart(null, true)
          }
        }

        const onResize = () => {
          applyTransform(scale, tx, ty, false)
        }

        stage.addEventListener('wheel', onWheel, { passive: false })
        stage.addEventListener('pointerdown', onPointerDown)
        stage.addEventListener('pointermove', onPointerMove)
        stage.addEventListener('pointerup', onPointerUp)
        stage.addEventListener('pointercancel', onPointerUp)
        stage.addEventListener('dblclick', onDblClick)
        zoomDialogEl.addEventListener('keydown', onKeyDown)
        window.addEventListener('resize', onResize, { passive: true })

        activeZoomCleanup = () => {
          if (animTimer) window.clearTimeout(animTimer)
          stage.removeEventListener('wheel', onWheel)
          stage.removeEventListener('pointerdown', onPointerDown)
          stage.removeEventListener('pointermove', onPointerMove)
          stage.removeEventListener('pointerup', onPointerUp)
          stage.removeEventListener('pointercancel', onPointerUp)
          stage.removeEventListener('dblclick', onDblClick)
          zoomDialogEl.removeEventListener('keydown', onKeyDown)
          window.removeEventListener('resize', onResize)
        }

        if (activePartId) {
          syncPartHighlight()
          renderOverlay(activePartId)
          window.requestAnimationFrame(() => {
            focusPart(activePartId, true)
            updateUiState()
          })
        } else {
          updateUiState()
        }
      }

      renderDialog()
      if (typeof TheBikerBlog.trackCompareShowroom === 'function') {
        TheBikerBlog.trackCompareShowroom('xray_parts', pool.map(b => b.id))
      }
      if (!zoomDialogEl.open) {
        if (typeof zoomDialogEl.showModal === 'function') zoomDialogEl.showModal()
        else zoomDialogEl.setAttribute('open', '')
      }
      const initialFocus = zoomDialogEl.querySelector('[data-zoom-close]')
      if (initialFocus && typeof initialFocus.focus === 'function') initialFocus.focus({ preventScroll: true })
    }

    function updateStickyBar() {
      if (!stickyBarEl) return
      const show = window.innerWidth > 720 && hasComparison() && !resultsEl.hidden && theadOutOfView && tableInView
      stickyBarEl.hidden = !show
      stickyBarEl.setAttribute('aria-hidden', String(!show))
    }

    function renderStickyBar(selected) {
      if (!stickyBarEl) return
      stickyBarEl.innerHTML = `<div class="sticky-bar-grid" style="grid-template-columns:224px repeat(${selected.length},minmax(0,1fr))">
        <div class="sticky-bar-label">Comparando ${selected.length} bikes</div>
        ${selected.map(bike => {
          const url = buildStoreUrl(bike)
          return `<div class="sticky-bar-bike">
            <img src="${escapeHtml(imageUrl(bike))}" alt="" width="72" height="45">
            <div class="sticky-bar-copy">
              <strong>${escapeHtml(displayModel(bike))}</strong>
              <span>${escapeHtml(formatPrice(bike.priceLowest))}</span>
            </div>
            ${url ? `<a class="store-cta-link store-cta-link--sm" href="${escapeHtml(url)}" target="_blank" rel="noopener" data-store-bike="${escapeHtml(bike.id)}">Loja <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>` : ''}
          </div>`
        }).join('')}
      </div>`
      stickyObservers.forEach(obs => obs.disconnect())
      stickyObservers = []
      const thead = tableEl && tableEl.querySelector('thead')
      if ('IntersectionObserver' in window && thead && tableEl) {
        const headObs = new IntersectionObserver(entries => {
          const e = entries[0]
          theadOutOfView = Boolean(e && !e.isIntersecting && e.boundingClientRect.bottom < 80)
          updateStickyBar()
        }, { threshold: 0, rootMargin: '-56px 0px 0px 0px' })
        headObs.observe(thead)
        const tableObs = new IntersectionObserver(entries => {
          tableInView = Boolean(entries[0] && entries[0].isIntersecting)
          updateStickyBar()
        }, { threshold: 0.05 })
        tableObs.observe(tableEl)
        stickyObservers.push(headObs, tableObs)
      }
      updateStickyBar()
    }

    function renderCell(selected, row, index) {
      const bike = selected[index]
      const value = row.values[index]
      const missing = isMissingValue(value)
      const delta = deltaTextFor(row, index)
      const classes = [
        row.different ? 'diff-cell' : '',
        typeof row.spec.numeric === 'function' ? 'cell-numeric' : '',
        missing ? 'is-missing' : ''
      ].filter(Boolean).join(' ')
      const deltaMarkup = typeof row.spec.numeric === 'function' && delta
        ? `<span class="cell-delta${row.deltas[index] === 0 ? ' is-base' : ''}">${escapeHtml(delta)}</span>`
        : ''

      let extraMarkup = ''
      if (row.spec.key === 'groupset' && !missing) {
        extraMarkup += renderSpecTier(bike.groupset)
      }
      if (row.spec.key === 'wheelsModel' && !missing) {
        const mat = wheelMaterialLabel(bike.wheelsMaterial)
        if (mat) extraMarkup += `<span class="wheel-material-badge${mat === 'Carbono' ? ' is-carbon' : ''}">${escapeHtml(mat)}</span>`
      }
      if (row.spec.key === 'gearing' && !missing) {
        const gUrl = buildGearCalcUrl(bike)
        if (gUrl) extraMarkup += `<a class="cell-calc-link" href="${escapeHtml(gUrl)}">Simular marchas →</a>`
      }
      if (row.spec.key === 'tiresModel' && !missing) {
        extraMarkup += `<button type="button" class="cell-calc-link cell-calc-btn" data-tire-calc-bike="${escapeHtml(bike.id)}">Calcular pressão →</button>`
      }

      const glossary = findGlossary(value)
      let tipMarkup = ''
      let valueMarkup = escapeHtml(value)
      if (glossary) {
        tipCounter += 1
        const tipId = `spec-tip-${tipCounter}`
        valueMarkup = `<button type="button" class="spec-tip-term" popovertarget="${tipId}" data-tip-trigger="${tipId}" aria-expanded="false" aria-controls="${tipId}" aria-label="Entender ${escapeHtml(glossary.title)}: ${escapeHtml(value)}">${escapeHtml(value)}</button>`
        tipMarkup = ` <button type="button" class="spec-tip-btn" popovertarget="${tipId}" data-tip-trigger="${tipId}" aria-expanded="false" aria-controls="${tipId}" aria-label="Entender ${escapeHtml(glossary.title)}">?</button><div id="${tipId}" popover class="spec-tip-popover"><strong>${escapeHtml(glossary.title)}</strong><p>${escapeHtml(glossary.text)}</p><a href="${BASE}${escapeHtml(glossary.href)}">${escapeHtml(glossary.linkLabel)} →</a></div>`
      }
      return `<td data-bike-index="${index}"${classes ? ` class="${classes}"` : ''}><span class="cell-value${missing ? ' is-missing' : ''}">${valueMarkup}${tipMarkup}</span>${deltaMarkup}${extraMarkup}</td>`
    }

    function renderMobileCard(selected, row) {
      const values = row.values.map((value, index) => {
        const missing = isMissingValue(value)
        const delta = deltaTextFor(row, index)
        const deltaMarkup = delta
          ? `<small class="mobile-delta${row.deltas[index] === 0 ? ' is-base' : ''}">${escapeHtml(delta)}</small>`
          : ''
        const tierMarkup = row.spec.key === 'groupset' && !missing ? renderSpecTier(selected[index].groupset) : ''
        const tireBtnMarkup = row.spec.key === 'tiresModel' && !missing
          ? `<br><button type="button" class="cell-calc-link cell-calc-btn" data-tire-calc-bike="${escapeHtml(selected[index].id)}">Calcular pressão →</button>`
          : ''
        return `<p${missing ? ' class="is-missing"' : ''}><span>${escapeHtml(selected[index].brand)} ${escapeHtml(displayModel(selected[index]))}</span><strong>${escapeHtml(value)}${deltaMarkup}${tierMarkup}${tireBtnMarkup}</strong></p>`
      }).join('')
      return `<section class="mobile-criteria-card${row.different ? ' has-difference' : ''}">
        <h3><span><i class="bi ${row.spec.icon}" aria-hidden="true"></i>${escapeHtml(row.spec.label)}</span>${row.different ? '<b class="criteria-flag" aria-label="Difere entre os modelos">Δ</b>' : ''}</h3>
        <div>${values}</div>
      </section>`
    }

    function renderMobileCards(selected, rows) {
      const diffRows = rows.filter(row => row.different)
      const sameRows = rows.filter(row => !row.different)
      const diffMarkup = diffRows.length
        ? diffRows.map(row => renderMobileCard(selected, row)).join('')
        : '<p class="mobile-no-diff">Nenhuma diferença nos critérios conferidos: as fichas estão iguais.</p>'
      const equalMarkup = sameRows.length
        ? `<details class="mobile-equal-details">
            <summary>Critérios iguais (${sameRows.length}) <i class="bi bi-chevron-down" aria-hidden="true"></i></summary>
            <div>${sameRows.map(row => renderMobileCard(selected, row)).join('')}</div>
          </details>`
        : ''
      const storeBikes = selected.filter(bike => Boolean(buildStoreUrl(bike) || bikePageUrl(bike)))
      const storeMarkup = storeBikes.length
        ? `<section class="mobile-criteria-card mobile-store-links">
            <h3><span><i class="bi bi-bag-check" aria-hidden="true"></i>Fichas &amp; loja oficial</span></h3>
            <div>${storeBikes.map(bike => {
              const store = buildStoreUrl(bike)
              const page = bikePageUrl(bike)
              return `<p><span>${escapeHtml(bike.brand)} ${escapeHtml(displayModel(bike))}${page ? `<br><a class="cell-calc-link" href="${escapeHtml(page)}">Ver ficha completa →</a>` : ''}</span>${store ? `<a class="store-cta-link" href="${escapeHtml(store)}" target="_blank" rel="noopener" data-store-bike="${escapeHtml(bike.id)}">Ver na loja <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>` : ''}</p>`
            }).join('')}</div>
          </section>`
        : ''
      return `<div class="mobile-criteria-head"><span>O que difere (${diffRows.length})</span><small>${diffRows.length ? 'Critérios iguais ficam recolhidos abaixo' : 'Fichas iguais nos critérios conferidos'}</small></div>${diffMarkup}${equalMarkup}${storeMarkup}`
    }

    function buildComparison(options) {
      options = options || {}
      const selected = selectedIds.map(bikeById).filter(Boolean)
      if (selected.length < 2) return
      const rows = computeRows(selected)
      const diffCount = rows.filter(row => row.different).length
      tipCounter = 0

      headerEl.innerHTML = `<tr>
        <th class="criteria-col" scope="col"><span class="th-kicker">Ficha técnica</span>Critério</th>
        ${selected.map((bike, index) => `<th scope="col" class="bike-col" data-bike-index="${index}">
          <div class="th-bike th-bike--studio">
            <button type="button" class="th-bike-stage" data-zoom-bike="${escapeHtml(bike.id)}" aria-label="Abrir Raio-X das peças de ${escapeHtml(bike.brand)} ${escapeHtml(displayModel(bike))}">
              <img src="${escapeHtml(imageUrl(bike))}" alt="${escapeHtml(bikeAlt(bike))}" width="240" height="150" loading="eager">
              <span class="th-bike-zoom-badge" aria-hidden="true"><i class="bi bi-crosshair"></i></span>
            </button>
            <div class="th-bike-copy">
              <span>${escapeHtml(bike.brand)}</span>
              <strong>${escapeHtml(displayModel(bike))}</strong>
              <small>${escapeHtml(bike.year)} · ${escapeHtml(categoryLabel(bike.category))}</small>
            </div>
          </div>
        </th>`).join('')}
      </tr>`
      headerEl.querySelectorAll('[data-zoom-bike]').forEach(btn => {
        btn.addEventListener('click', () => {
          const bike = bikeById(btn.getAttribute('data-zoom-bike'))
          openPartXrayDialog(bike)
        })
      })

      diffOnly = false
      if (tableEl) {
        tableEl.classList.toggle('is-two', selected.length === 2)
        tableEl.classList.toggle('is-three', selected.length === 3)
        tableEl.classList.remove('is-diff-only')
      }
      if (diffToggleEl) {
        diffToggleEl.hidden = diffCount === 0 || diffCount === rows.length
        diffToggleEl.setAttribute('aria-pressed', 'false')
        const label = diffToggleEl.querySelector('span')
        if (label) label.textContent = `Só diferenças (${diffCount})`
      }

      let bodyHtml = ''
      Object.keys(GROUP_META).forEach(groupId => {
        const group = GROUP_META[groupId]
        const groupRows = rows.filter(row => row.spec.group === groupId)
        if (!groupRows.length) return
        bodyHtml += `<tr class="comparison-group-row"><th colspan="${selected.length + 1}" scope="colgroup"><span class="group-index">${group.index}</span><span class="group-name">${escapeHtml(group.label)}</span><small>${escapeHtml(group.hint)}</small></th></tr>`
        groupRows.forEach(row => {
          bodyHtml += `<tr class="comparison-row ${row.different ? 'is-different' : 'is-same'} row-${row.spec.key.toLowerCase()}" tabindex="0">
            <th scope="row" class="criteria-col">
              <span class="criteria-wrap">
                <span class="criteria-main"><i class="bi ${row.spec.icon}" aria-hidden="true"></i>${escapeHtml(row.spec.label)}</span>
                ${row.different ? '<span class="criteria-flag" aria-label="Difere entre os modelos">Δ</span>' : ''}
              </span>
            </th>
            ${row.values.map((_, index) => renderCell(selected, row, index)).join('')}
          </tr>`
        })
      })
      if (selected.some(bike => Boolean(buildStoreUrl(bike) || bikePageUrl(bike)))) {
        bodyHtml += `<tr class="comparison-store-row">
          <th scope="row" class="criteria-col"><span class="criteria-wrap"><span class="criteria-main"><i class="bi bi-bag-check" aria-hidden="true"></i>Ficha &amp; loja</span></span></th>
          ${selected.map((bike, index) => {
            const url = buildStoreUrl(bike)
            const fUrl = bikePageUrl(bike)
            return `<td data-bike-index="${index}"><div class="comparison-store-actions">${url ? `<a class="store-cta-link" href="${escapeHtml(url)}" target="_blank" rel="noopener" data-store-bike="${escapeHtml(bike.id)}">Ver na TheBiker Shop <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>` : ''}${fUrl ? `<a class="spec-sheet-link" href="${escapeHtml(fUrl)}">Ficha completa <i class="bi bi-file-text" aria-hidden="true"></i></a>` : ''}</div></td>`
          }).join('')}
        </tr>`
      }
      bodyEl.innerHTML = bodyHtml
      if (takeawaysEl) {
        takeawaysEl.innerHTML = buildTakeaways(selected)
        takeawaysEl.hidden = false
      }
      renderIntentBar(selected)
      mobileResultsEl.innerHTML = renderMobileCards(selected, rows)
      conclusionEl.innerHTML = `<div class="veredict-container"><i class="bi bi-info-circle" aria-hidden="true"></i><div><h3>Leitura responsável</h3><p>As diferenças acima usam somente dados confirmados no catálogo. “Não informado” significa que a informação ainda não consta na ficha do fabricante para este modelo.</p></div></div>`

      lastComparedIds = selected.map(bike => bike.id)
      resultsEl.hidden = false
      renderStickyBar(selected)
      updateAction()
      syncUrl(lastComparedIds)

      if (options.scroll !== false) {
        resultsEl.focus({ preventScroll: true })
        resultsEl.scrollIntoView({ behavior: 'auto', block: 'start' })
      }
      if (options.track !== false && typeof TheBikerBlog.trackCompareComplete === 'function') {
        TheBikerBlog.trackCompareComplete(selected.map(bike => bike.id))
      }
    }

    function priceSummaryText(price) {
      if (!price.entries.length) return 'não informado'
      if (price.entries.length === 1) return `${formatPrice(price.min.price)} (${displayModel(price.min.bike)})`
      if (price.delta === 0) return `${formatPrice(price.min.price)} (todos)`
      return `${formatPrice(price.min.price)} a ${formatPrice(price.max.price)}`
    }

    function shiftingSummaryText(shifting) {
      if (!shifting.length) return 'não informado'
      return shifting.map(item => item.count > 1 ? `${item.label} (${item.count})` : item.label).join(' × ')
    }

    function weightSummaryText(weight) {
      if (!weight.min) return 'não informado'
      return `${formatWeight(weight.min.weight, weight.min.bike?.weightApproximate)} (${displayModel(weight.min.bike)})`
    }

    function buildShareConfig(selected, rows) {
      const diffCount = rows.filter(row => row.different).length
      const total = rows.length
      const price = priceStats(selected)
      const shifting = shiftingStats(selected)
      const weight = weightStats(selected)
      const priceText = priceSummaryText(price)
      const shiftingText = shiftingSummaryText(shifting)
      const weightText = weightSummaryText(weight)

      const shareUrl = new URL(window.location.href)
      shareUrl.hash = ''
      shareUrl.search = ''
      shareUrl.searchParams.set('bikes', selected.map(bike => bike.id).join(','))
      const url = shareUrl.toString()

      const models = selected.map(bike => displayModel(bike))
      const names = selected.map(bike => `${bike.brand} ${displayModel(bike)}`)
      const slides = []

      slides.push({
        type: 'cover',
        eyebrow: `COMPARAÇÃO TÉCNICA • ${selected.length} BIKES`,
        title: models.join(' VS '),
        meta: `${String(total).padStart(2, '0')} CRITÉRIOS • ${String(diffCount).padStart(2, '0')} DIFERENÇAS`,
        footer: 'DESLIZE →',
        image: SHARE_COVER_IMAGE,
        focus_x: 0.5
      })

      slides.push({
        type: 'list',
        eyebrow: 'AS BIKES EM JOGO',
        title: 'FICHA RÁPIDA DE CADA MODELO',
        footer: 'VER O QUE MUDA →',
        items: selected.map(bike => ({
          tag: numericValue(bike.priceLowest) == null ? 's/ preço' : formatPrice(bike.priceLowest),
          label: `${bike.brand} ${displayModel(bike)}`,
          desc: [
            categoryLabel(bike.category),
            frameLabel(bike.frameMaterial),
            truncateText(shiftingLabel(bike.shifting), 24),
            truncateText(formatGroupset(bike), 28)
          ].join(' • '),
          image: bike.image
        }))
      })

      const diffRows = rows.filter(row => row.different).slice(0, 9)
      if (!diffRows.length) {
        slides.push({
          type: 'text',
          eyebrow: 'FICHAS EQUIVALENTES',
          title: 'NENHUMA DIFERENÇA NOS CRITÉRIOS CONFERIDOS',
          body: `Os ${total} critérios comparados têm os mesmos valores confirmados entre as bikes selecionadas. Confira os detalhes no comparador do TheBiker.`,
          footer: 'PRÓXIMO →'
        })
      } else {
        const pageSize = 3
        const pages = Math.ceil(diffRows.length / pageSize)
        const maxName = selected.length > 2 ? 16 : 22
        for (let page = 0; page < pages; page++) {
          const chunk = diffRows.slice(page * pageSize, (page + 1) * pageSize)
          slides.push({
            type: 'list',
            eyebrow: `DIFERENÇAS • ${String(page + 1).padStart(2, '0')}/${String(pages).padStart(2, '0')}`,
            title: pages > 1 ? 'ONDE AS FICHAS MUDAM' : 'O QUE MUDA ENTRE AS BIKES',
            footer: page === pages - 1 ? 'LEIA ANTES DE DECIDIR →' : 'MAIS DIFERENÇAS →',
            items: chunk.map((row, index) => ({
              tag: `Δ${String(page * pageSize + index + 1).padStart(2, '0')}`,
              label: row.spec.label,
              desc: row.values.map((value, bikeIndex) => `${truncateText(displayModel(selected[bikeIndex]), maxName)}: ${truncateText(value, 32)}`).join(' • ')
            }))
          })
        }
      }

      slides.push({
        type: 'text',
        eyebrow: 'LEITURA RESPONSÁVEL',
        title: 'DADO CONFERIDO, NÃO ACHISMO',
        body: `Comparativo com 14 critérios técnicos conferidos em ${formatDateNumeric(catalog.verifiedAt)}. Preços observados podem mudar.`,
        footer: 'MONTE A SUA →'
      })

      slides.push({
        type: 'cta',
        eyebrow: 'COMPARE VOCÊ TAMBÉM',
        title: 'MONTE SUA PRÓPRIA COMPARAÇÃO',
        body: 'Escolha 2 ou 3 bikes no comparador do TheBiker e veja as diferenças lado a lado, com dados conferidos.',
        cta: 'BLOG.THEBIKER.COM.BR/COMPARAR',
        sub: 'Salve este carrossel e mande para quem está escolhendo bike.'
      })

      const caption = [
        `${names.join(' × ')} — comparação técnica 🚴`,
        '',
        `Dos ${total} critérios conferidos, ${diffCount} ${diffCount === 1 ? 'muda' : 'mudam'} entre as bikes.`,
        `• Preço observado: ${priceText}`,
        `• Transmissão: ${shiftingText}`,
        `• Menor peso declarado: ${weightText}`,
        '',
        `Dados conferidos em ${formatDateNumeric(catalog.verifiedAt)}. Preços observados podem mudar.`,
        '',
        `🔗 Monte a sua comparação: ${url}`,
        '',
        '#thebiker #comparadordebikes #ciclismo #bikedestrada #gravelbike #mtb'
      ].join('\n')

      return {
        title: `Comparação técnica: ${names.join(' vs ')}`,
        slug: `comparador-${selected.map(bike => slugify(displayModel(bike)).slice(0, 18) || 'bike').join('-vs-')}`,
        url,
        categoryLabel: 'Comparador de Bikes',
        shareVariant: 'comparison',
        readingTime: 1,
        directAnswer: `${models.join(' vs ')}: ${diffCount} de ${total} critérios diferentes. Preço observado: ${priceText}.`,
        image: SHARE_COVER_IMAGE,
        logoLight: '/assets/img/brand/the-biker-blog-logo-light.png',
        santaHat: '/assets/img/system/santa-hat-realistic.png',
        baseUrl: BASE,
        carousel: {
          theme: 'carbon',
          footer_label: 'Comparador TheBiker',
          caption,
          slides
        }
      }
    }

    function loadShareScript() {
      if (window.TheBikerShare && typeof window.TheBikerShare.openWith === 'function') return Promise.resolve()
      if (shareScriptPromise) return shareScriptPromise
      shareScriptPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = SHARE_SCRIPT_URL
        script.async = true
        script.onload = () => {
          if (window.TheBikerShare && typeof window.TheBikerShare.openWith === 'function') resolve()
          else reject(new Error('post-share.js carregou sem a API de comparação'))
        }
        script.onerror = () => {
          shareScriptPromise = null
          reject(new Error('Falha ao carregar post-share.js'))
        }
        document.head.appendChild(script)
      })
      return shareScriptPromise
    }

    function openComparisonShare(tab) {
      const selected = selectedIds.map(bikeById).filter(Boolean)
      if (selected.length < 2 || !hasComparison() || isStale()) return
      const config = buildShareConfig(selected, computeRows(selected))
      loadShareScript().then(() => {
        window.TheBikerShare.openWith(config, tab || 'share')
      }).catch(error => {
        console.error(error)
        if (shareBtnEl) {
          shareBtnEl.classList.add('has-error')
          window.setTimeout(() => shareBtnEl.classList.remove('has-error'), 2400)
        }
      })
    }

    function renderAll() {
      renderSlots()
      renderCatalog()
      updateAction()
    }

    populateFilter(brandEl, [...new Set(bikes.map(bike => bike.brand))].sort(), 'Marca')
    populateFilter(categoryEl, [...new Set(bikes.map(bike => bike.category))].sort(), 'Categoria')
    Array.from(categoryEl.options).slice(1).forEach(option => { option.textContent = `Categoria: ${categoryLabel(option.value)}` })
    populateFilter(yearEl, [...new Set(bikes.map(bike => String(bike.year)))].sort().reverse(), 'Ano')
    document.getElementById('verified-count').textContent = `${catalog.totalBikes || bikes.length} modelos verificados`
    document.getElementById('verified-date').textContent = formatDate(catalog.verifiedAt)

    function refreshFilters() {
      visibleLimit = 12
      const activeCount = [brandEl.value, categoryEl.value, yearEl.value].filter(Boolean).length
      activeFilterCountEl.hidden = activeCount === 0
      activeFilterCountEl.textContent = activeCount
      renderCatalog()
    }

    searchEl.addEventListener('input', refreshFilters)
    ;[brandEl, categoryEl, yearEl].forEach(control => control.addEventListener('change', refreshFilters))
    filterToggleEl.addEventListener('click', () => {
      const open = filtersEl.classList.toggle('is-open')
      filterToggleEl.setAttribute('aria-expanded', String(open))
    })
    showMoreEl.addEventListener('click', () => {
      visibleLimit += 12
      renderCatalog()
    })
    clearEl.addEventListener('click', () => {
      selectedIds.fill(null)
      activeSlot = 0
      lastComparedIds = null
      resultsEl.hidden = true
      if (takeawaysEl) { takeawaysEl.hidden = true; takeawaysEl.innerHTML = '' }
      if (intentBarEl) { intentBarEl.hidden = true; intentBarEl.innerHTML = '' }
      if (stickyBarEl) stickyBarEl.hidden = true
      if (diffToggleEl) diffToggleEl.hidden = true
      if (xrayBtnEl) xrayBtnEl.hidden = true
      syncUrl([])
      renderAll()
    })
    if (zoomDialogEl) {
      zoomDialogEl.addEventListener('click', event => {
        if (event.target === zoomDialogEl) {
          teardownZoomLoop()
          zoomDialogEl.close()
          return
        }
        const tireBtn = event.target.closest && event.target.closest('[data-tire-calc-bike]')
        if (tireBtn) {
          const bike = bikeById(tireBtn.getAttribute('data-tire-calc-bike'))
          if (bike) openTireQuickDialog(bike)
          return
        }
        const storeLink = event.target.closest && event.target.closest('[data-store-bike]')
        if (storeLink && window.TheBikerBlog && typeof window.TheBikerBlog.track === 'function') {
          window.TheBikerBlog.track('commerce', 'store_click', storeLink.getAttribute('data-store-bike'))
        }
      })
      zoomDialogEl.addEventListener('close', teardownZoomLoop)
    }
    if (tireDialogEl) {
      tireDialogEl.addEventListener('click', event => {
        if (event.target === tireDialogEl) tireDialogEl.close()
      })
    }
    function clearCatalogFilters(nextCategory) {
      searchEl.value = ''
      brandEl.value = ''
      yearEl.value = ''
      categoryEl.value = nextCategory || ''
      refreshFilters()
      searchEl.focus()
    }

    function syncTipTriggers(tipId, isOpen) {
      if (!tipId) return
      container.querySelectorAll(`[data-tip-trigger="${tipId}"]`).forEach(btn => {
        btn.setAttribute('aria-expanded', String(Boolean(isOpen)))
        btn.classList.toggle('is-open', Boolean(isOpen))
      })
    }

    catalogEl.addEventListener('click', event => {
      const clearBtn = event.target.closest && event.target.closest('[data-clear-filters]')
      if (clearBtn) {
        clearCatalogFilters('')
        return
      }
      const catBtn = event.target.closest && event.target.closest('[data-empty-category]')
      if (catBtn) {
        clearCatalogFilters(catBtn.getAttribute('data-empty-category') || '')
      }
    })

    container.addEventListener('toggle', event => {
      const pop = event.target
      if (!pop || !pop.classList || !pop.classList.contains('spec-tip-popover')) return
      const isOpen = event.newState ? event.newState === 'open' : pop.matches(':popover-open')
      syncTipTriggers(pop.id, isOpen)
    }, true)

    container.addEventListener('click', event => {
      const tipBtn = event.target.closest && event.target.closest('[data-tip-trigger]')
      if (tipBtn) {
        const tipId = tipBtn.getAttribute('data-tip-trigger')
        const pop = tipId ? document.getElementById(tipId) : null
        if (pop && typeof pop.showPopover !== 'function') {
          event.preventDefault()
          const nextOpen = !pop.classList.contains('is-fallback-open')
          container.querySelectorAll('.spec-tip-popover.is-fallback-open').forEach(el => {
            if (el !== pop) {
              el.classList.remove('is-fallback-open')
              syncTipTriggers(el.id, false)
            }
          })
          pop.classList.toggle('is-fallback-open', nextOpen)
          syncTipTriggers(tipId, nextOpen)
        } else if (tipId) {
          tipBtn.classList.add('is-active-click')
          window.setTimeout(() => tipBtn.classList.remove('is-active-click'), 180)
        }
        return
      }
      const tireBtn = event.target.closest && event.target.closest('[data-tire-calc-bike]')
      if (tireBtn) {
        const bike = bikeById(tireBtn.getAttribute('data-tire-calc-bike'))
        if (bike) openTireQuickDialog(bike)
        return
      }
      const storeLink = event.target.closest && event.target.closest('[data-store-bike]')
      if (storeLink && window.TheBikerBlog && typeof window.TheBikerBlog.track === 'function') {
        window.TheBikerBlog.track('commerce', 'store_click', storeLink.getAttribute('data-store-bike'))
      }
    })
    window.addEventListener('resize', updateStickyBar, { passive: true })
    compareEl.addEventListener('click', () => withViewTransition(() => buildComparison()))
    mobileCompareEl.addEventListener('click', () => {
      const freshResults = hasComparison() && !resultsEl.hidden && !isStale()
      if (freshResults && !resultsInView) {
        resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        withViewTransition(() => buildComparison())
      }
    })
    if (diffToggleEl && tableEl) {
      diffToggleEl.addEventListener('click', () => {
        withViewTransition(() => {
          diffOnly = !diffOnly
          tableEl.classList.toggle('is-diff-only', diffOnly)
          diffToggleEl.setAttribute('aria-pressed', String(diffOnly))
          if (typeof TheBikerBlog.trackCompareDiffToggle === 'function') {
            const diffRows = tableEl.querySelectorAll('tbody tr.comparison-row.is-different').length
            TheBikerBlog.trackCompareDiffToggle(diffOnly, diffRows)
          }
        })
      })
    }
    if (xrayBtnEl) {
      xrayBtnEl.addEventListener('click', () => openPartXrayDialog(null))
    }
    if (shareBtnEl) shareBtnEl.addEventListener('click', () => openComparisonShare('share'))
    if ('IntersectionObserver' in window) {
      const resultsObserver = new IntersectionObserver(entries => {
        resultsInView = Boolean(entries[0] && entries[0].isIntersecting)
        updateAction()
      }, { threshold: 0.06 })
      resultsObserver.observe(resultsEl)
    }

    const sharedIds = readSharedSelection()
    if (sharedIds.length >= 2) {
      selectedIds.fill(null)
      sharedIds.forEach((id, index) => { selectedIds[index] = id })
      activeSlot = sharedIds.length < 3 ? sharedIds.length : 2
      renderAll()
      buildComparison({ track: false, scroll: true })
    } else {
      renderAll()
    }
  })
})()
