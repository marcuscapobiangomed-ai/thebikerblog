;(function() {
  'use strict'

  const BASE = window.location.pathname.includes('/thebikerblog') ? '/thebikerblog' : ''
  const SHARE_SCRIPT_URL = `${BASE}/assets/js/post-share.js?v=9`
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
    const presetsEl = document.getElementById('comparison-presets')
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
    const scorecardEl = document.getElementById('comparison-scorecard')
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

    const PRESET_DUELS = [
      { label: 'Addict RC 20 Di2 vs Addict 50', ids: ['scott-addict-rc-20-di2-2026-thebiker-br', 'scott-addict-50-2026-thebiker-br'] },
      { label: 'Foil RC 10 vs Addict RC 20 Di2', ids: ['scott-foil-rc-10-2027-thebiker-br', 'scott-addict-rc-20-di2-2026-thebiker-br'] },
      { label: 'Scale 910 vs Spark RC Comp', ids: ['scott-scale-910-2026-thebiker-br', 'scott-spark-rc-comp-2027-thebiker-br'] },
      { label: 'Oggi Cattura Pró vs Spark RC Comp', ids: ['oggi-cattura-pro-2025-thebiker-br', 'scott-spark-rc-comp-2027-thebiker-br'] },
      { label: 'Addict Gravel 30 vs Speedster Gravel 30', ids: ['scott-addict-gravel-30-2026-thebiker-br', 'scott-speedster-gravel-30-thebiker-br'] },
      { label: 'Oggi Forza Avinox vs TSW E-Quest', ids: ['oggi-forza-alvinox-m2s-2027-thebiker-br', 'tsw-e-quest-carbon-thebiker-br'] }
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
      const formatted = `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`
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
        catalogEl.innerHTML = '<p class="catalog-no-results">Nenhum modelo corresponde aos filtros escolhidos.</p>'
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

    function renderPresets() {
      if (!presetsEl) return
      const hasAny = selectedIds.some(Boolean)
      const valid = PRESET_DUELS.filter(duel => duel.ids.every(id => Boolean(bikeById(id))))
      presetsEl.hidden = hasAny || !valid.length
      if (presetsEl.hidden) {
        presetsEl.innerHTML = ''
        return
      }
      presetsEl.innerHTML = `<span class="comparison-presets__label">Duelos prontos:</span>` +
        valid.map((duel, idx) => `<button type="button" class="comparison-preset-chip" data-preset="${idx}">${escapeHtml(duel.label)} <i class="bi bi-arrow-right" aria-hidden="true"></i></button>`).join('')
      presetsEl.querySelectorAll('[data-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const duel = valid[Number(btn.dataset.preset)]
          if (!duel) return
          selectedIds.fill(null)
          duel.ids.forEach((id, index) => { selectedIds[index] = id })
          activeSlot = 2
          renderAll()
          withViewTransition(() => buildComparison())
        })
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

    function buildScorecard(selected, rows) {
      const diffCount = rows.filter(row => row.different).length
      const sameCount = rows.length - diffCount
      const price = priceStats(selected)
      const shifting = shiftingStats(selected)
      const weight = weightStats(selected)

      let priceValue = 'Não informado'
      let priceDetail = 'Preço ainda não confirmado no catálogo'
      if (price.entries.length >= 2) {
        if (price.delta === 0) {
          priceValue = 'Sem diferença'
          priceDetail = `Todos os modelos em ${formatPrice(price.min.price)}`
        } else {
          priceValue = `R$ ${price.delta.toLocaleString('pt-BR')}`
          priceDetail = `${displayModel(price.min.bike)}: ${formatPrice(price.min.price)} → ${displayModel(price.max.bike)}: ${formatPrice(price.max.price)}`
        }
      } else if (price.entries.length === 1) {
        priceValue = formatPrice(price.min.price)
        priceDetail = `Só ${displayModel(price.min.bike)} tem preço confirmado`
      }

      let shiftingValue = 'Não informado'
      let shiftingDetail = 'Transmissão ainda não confirmada'
      if (shifting.length === 1) {
        shiftingValue = shifting[0].label
        shiftingDetail = 'Mesma transmissão em todas as bikes'
      } else if (shifting.length > 1) {
        shiftingValue = shifting.map(item => item.label).join(' × ')
        shiftingDetail = shifting.map(item => `${item.label} (${item.count})`).join(' • ')
      }

      let thirdKpi
      if (weight.min) {
        thirdKpi = {
          label: 'Menor peso declarado',
          value: formatWeight(weight.min.weight, weight.min.bike?.weightApproximate),
          detail: `Declarado por ${weight.min.bike.brand} ${displayModel(weight.min.bike)}`
        }
      } else {
        const groups = selected.map(bike => formatGroupset(bike))
        const knownGroups = groups.filter(value => value !== 'Não informado')
        const uniqueGroups = [...new Set(knownGroups)]
        if (uniqueGroups.length === 1 && knownGroups.length === selected.length) {
          thirdKpi = { label: 'Grupo', value: uniqueGroups[0], detail: 'Mesmo grupo nas bikes selecionadas' }
        } else if (uniqueGroups.length > 1) {
          thirdKpi = {
            label: 'Grupo',
            value: uniqueGroups.map(g => truncateText(g, 20)).join(' × '),
            detail: selected.map((bike, i) => `${displayModel(bike)}: ${truncateText(groups[i], 28)}`).join(' • ')
          }
        } else {
          const cats = [...new Set(selected.map(bike => categoryLabel(bike.category)))]
          thirdKpi = {
            label: 'Categoria',
            value: cats.join(' × '),
            detail: cats.length === 1 ? 'Mesma categoria' : 'Categorias distintas'
          }
        }
      }

      const gauge = rows.map(row => `<span class="gauge-seg${row.different ? ' is-diff' : ''}"></span>`).join('')
      const diagnostics = [
        { label: 'Δ Preço', value: priceValue, detail: priceDetail },
        { label: 'Transmissão', value: shiftingValue, detail: shiftingDetail },
        thirdKpi
      ]

      return `<div class="scorecard-top">
        <div class="scorecard-gauge" style="grid-template-columns:repeat(${rows.length},minmax(0,1fr))" role="img" aria-label="${diffCount} de ${rows.length} critérios diferentes">${gauge}</div>
        <div class="scorecard-stats">
          <div class="scorecard-stat"><small>Critérios</small><strong>${String(rows.length).padStart(2, '0')}</strong></div>
          <div class="scorecard-stat is-diff"><small>Diferenças</small><strong>${String(diffCount).padStart(2, '0')}</strong></div>
          <div class="scorecard-stat"><small>Iguais</small><strong>${String(sameCount).padStart(2, '0')}</strong></div>
        </div>
      </div>
      <p class="scorecard-kicker">Comparação técnica // ${String(rows.length).padStart(2, '0')} critérios · Preços observados · Dados conferidos em ${formatDateNumeric(catalog.verifiedAt)}</p>
      <div class="scorecard-deltas">
        ${diagnostics.map(item => `<div class="scorecard-delta"><small>${escapeHtml(item.label)}</small><strong>${escapeHtml(item.value)}</strong><span>${escapeHtml(item.detail)}</span></div>`).join('')}
      </div>
      ${buildPriceBars(selected)}`
    }

    function buildPriceBars(selected) {
      const withPrice = selected.map((bike, index) => ({ bike, index, price: numericValue(bike.priceLowest) })).filter(entry => entry.price != null)
      if (withPrice.length < 2) return ''
      const maxPrice = Math.max.apply(null, withPrice.map(entry => entry.price))
      const minPrice = Math.min.apply(null, withPrice.map(entry => entry.price))
      const rows = withPrice.map(entry => {
        const pct = maxPrice > 0 ? Math.max(12, Math.round((entry.price / maxPrice) * 100)) : 100
        const isBest = entry.price === minPrice && minPrice !== maxPrice
        const tags = [categoryLabel(entry.bike.category), shiftingLabel(entry.bike.shifting), frameLabel(entry.bike.frameMaterial)].filter(t => !isMissingValue(t))
        return `<div class="price-bar-row${isBest ? ' is-best' : ''}">
          <div class="price-bar-meta">
            <strong>${escapeHtml(displayModel(entry.bike))}</strong>
            <span>${escapeHtml(tags.join(' · '))}</span>
          </div>
          <div class="price-bar-track" aria-hidden="true"><i style="width:${pct}%"></i></div>
          <strong class="price-bar-value">${escapeHtml(formatPrice(entry.price))}</strong>
        </div>`
      }).join('')
      return `<div class="scorecard-price-bars" aria-label="Comparativo visual de preços observados">
        <span class="price-bars-label">Escala proporcional de preço observado</span>
        ${rows}
      </div>`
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
        })
      })
    }

    function teardownZoomLoop() {
      if (typeof activeZoomCleanup === 'function') {
        activeZoomCleanup()
        activeZoomCleanup = null
      }
    }

    function openShowroomDialog(initialBike, initialMode) {
      if (!zoomDialogEl) return
      const compared = (hasComparison() ? lastComparedIds.map(bikeById).filter(Boolean) : selectedIds.map(bikeById).filter(Boolean))
      const bike = initialBike || compared[0]
      if (!bike) return
      const canXray = compared.length >= 2
      let mode = (initialMode === 'xray' && canXray) ? 'xray' : (initialMode === 'loupe' ? 'loupe' : '3d')
      let pairA = Math.max(0, compared.findIndex(b => b.id === bike.id))
      let pairB = pairA === 0 ? 1 : 0
      let xrayOpacity = 50
      const reduced = prefersReducedMotion()
      const coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)

      function renderDialog() {
        teardownZoomLoop()
        const activeBike = compared[pairA] || bike
        const secondBike = compared[pairB] || compared[1] || activeBike
        const url = buildStoreUrl(activeBike)
        const fUrl = bikePageUrl(activeBike)
        const specs = [
          ['Categoria', categoryLabel(activeBike.category)],
          ['Quadro', `${frameLabel(activeBike.frameMaterial)} (${confirmedText(activeBike.frameTechnology)})`],
          ['Grupo', formatGroupset(activeBike)],
          ['Rodas', confirmedText(activeBike.wheelsModel)],
          ['Pneus', formatTires(activeBike)],
          ['Preço observado', formatPrice(activeBike.priceLowest)]
        ]

        const modeTabs = `<div class="zoom-mode-tabs" role="tablist" aria-label="Modo de visualização">
          <button type="button" role="tab" class="zoom-mode-tab${mode === '3d' ? ' is-active' : ''}" data-zoom-mode="3d" aria-selected="${mode === '3d'}"><i class="bi bi-box" aria-hidden="true"></i> Vista 3D</button>
          <button type="button" role="tab" class="zoom-mode-tab${mode === 'loupe' ? ' is-active' : ''}" data-zoom-mode="loupe" aria-selected="${mode === 'loupe'}"><i class="bi bi-zoom-in" aria-hidden="true"></i> Lupa 2.5x</button>
          ${canXray ? `<button type="button" role="tab" class="zoom-mode-tab${mode === 'xray' ? ' is-active' : ''}" data-zoom-mode="xray" aria-selected="${mode === 'xray'}"><i class="bi bi-layers-half" aria-hidden="true"></i> X-Ray</button>` : ''}
        </div>`

        let stageHtml = ''
        let infoHtml = ''
        if (mode === 'xray' && canXray) {
          const selectOpts = (selectedIdx) => compared.map((item, i) => `<option value="${i}"${i === selectedIdx ? ' selected' : ''}>${escapeHtml(displayModel(item))}</option>`).join('')
          stageHtml = `<div class="zoom-dialog-stage zoom-dialog-stage--xray" data-xray-stage>
            <div class="xray-layer xray-layer--base">
              <img src="${escapeHtml(imageUrl(activeBike))}" alt="${escapeHtml(bikeAlt(activeBike))}" width="960" height="600">
            </div>
            <div class="xray-layer xray-layer--overlay" data-xray-overlay style="opacity:${xrayOpacity / 100}">
              <img src="${escapeHtml(imageUrl(secondBike))}" alt="${escapeHtml(bikeAlt(secondBike))}" width="960" height="600">
            </div>
            <span class="xray-badge xray-badge--a">A · ${escapeHtml(displayModel(activeBike))}</span>
            <span class="xray-badge xray-badge--b">B · ${escapeHtml(displayModel(secondBike))}</span>
          </div>`
          infoHtml = `<div class="zoom-xray-controls">
            <div class="xray-slider-wrap">
              <label for="xray-opacity-range">Mistura A ↔ B <strong data-xray-pct>${xrayOpacity}%</strong></label>
              <input id="xray-opacity-range" type="range" min="0" max="100" value="${xrayOpacity}" step="1">
            </div>
            <div class="xray-pair-controls">
              ${compared.length > 2 ? `<label class="sr-only" for="xray-sel-a">Bike A</label><select id="xray-sel-a">${selectOpts(pairA)}</select><label class="sr-only" for="xray-sel-b">Bike B</label><select id="xray-sel-b">${selectOpts(pairB)}</select>` : ''}
              <button type="button" class="xray-swap-btn" data-xray-swap><i class="bi bi-arrow-left-right" aria-hidden="true"></i> Inverter ordem</button>
            </div>
            <p class="zoom-xray-disclaimer">Sobreposição ilustrativa em enquadramento 16:10 para leitura de proporção e postura — confira a geometria oficial em milímetros na ficha de cada modelo.</p>
          </div>`
        } else {
          stageHtml = `<div class="zoom-dialog-stage zoom-dialog-stage--${mode}" data-zoom-stage>
            <div class="zoom-3d-rig" data-zoom-rig>
              <img src="${escapeHtml(imageUrl(activeBike))}" alt="${escapeHtml(bikeAlt(activeBike))}" width="960" height="600">
            </div>
            <div class="zoom-floor-shadow" data-zoom-shadow aria-hidden="true"></div>
            <div class="zoom-specular" data-zoom-specular aria-hidden="true"></div>
            ${mode === 'loupe' ? `<span class="zoom-loupe-hint"><i class="bi bi-arrows-move" aria-hidden="true"></i> ${coarse ? 'Arraste para inspecionar' : 'Mova o mouse para inspecionar'} · <button type="button" data-loupe-reset>Resetar</button></span>` : (!reduced && !coarse ? '<span class="zoom-loupe-hint">Mova o cursor para girar em 3D</span>' : '')}
          </div>`
          infoHtml = `<div class="zoom-dialog-info">
            <div class="zoom-dialog-head">
              <span>${escapeHtml(activeBike.brand)} · ${escapeHtml(activeBike.year)}</span>
              <h2 id="zoom-dialog-title">${escapeHtml(displayModel(activeBike))}</h2>
            </div>
            <dl class="zoom-dialog-specs">
              ${specs.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}
            </dl>
            <div class="zoom-dialog-actions">
              ${fUrl ? `<a class="spec-sheet-link" href="${escapeHtml(fUrl)}">Ficha completa <i class="bi bi-file-text" aria-hidden="true"></i></a>` : ''}
              ${url ? `<a class="store-cta-link store-cta-link--lg" href="${escapeHtml(url)}" target="_blank" rel="noopener" data-store-bike="${escapeHtml(activeBike.id)}">Ver na TheBiker Shop <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>` : ''}
            </div>
          </div>`
        }

        zoomDialogEl.innerHTML = `<div class="zoom-dialog-inner">
          <div class="zoom-dialog-topbar">
            ${modeTabs}
            <button type="button" class="zoom-dialog-close" data-zoom-close aria-label="Fechar visualização"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
          </div>
          ${stageHtml}
          ${infoHtml}
        </div>`

        zoomDialogEl.querySelectorAll('[data-zoom-mode]').forEach(tab => {
          tab.addEventListener('click', () => {
            const next = tab.getAttribute('data-zoom-mode')
            if (next && next !== mode) {
              mode = next
              renderDialog()
            }
          })
        })
        const closeBtn = zoomDialogEl.querySelector('[data-zoom-close]')
        if (closeBtn) closeBtn.addEventListener('click', () => { teardownZoomLoop(); zoomDialogEl.close() })

        if (mode === '3d' && !reduced && !coarse) {
          const stage = zoomDialogEl.querySelector('[data-zoom-stage]')
          const rig = zoomDialogEl.querySelector('[data-zoom-rig]')
          const shadow = zoomDialogEl.querySelector('[data-zoom-shadow]')
          const specular = zoomDialogEl.querySelector('[data-zoom-specular]')
          if (stage && rig) {
            let targetRx = 0, targetRy = 0, curRx = 0, curRy = 0, rafId = 0, running = false
            const step = () => {
              curRx += (targetRx - curRx) * 0.14
              curRy += (targetRy - curRy) * 0.14
              rig.style.transform = `rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg) translateZ(14px)`
              if (shadow) shadow.style.transform = `translate3d(${(-curRy * 2.2).toFixed(1)}px, 0, 0) scaleX(${(1 - Math.abs(curRy) * 0.008).toFixed(3)})`
              if (Math.abs(targetRx - curRx) > 0.04 || Math.abs(targetRy - curRy) > 0.04) {
                rafId = window.requestAnimationFrame(step)
              } else {
                running = false
              }
            }
            const onMove = ev => {
              const rect = stage.getBoundingClientRect()
              const px = (ev.clientX - rect.left) / rect.width - 0.5
              const py = (ev.clientY - rect.top) / rect.height - 0.5
              targetRy = px * 16
              targetRx = -py * 10
              if (specular) {
                specular.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`)
                specular.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`)
                specular.style.opacity = '1'
              }
              if (!running) { running = true; rafId = window.requestAnimationFrame(step) }
            }
            const onLeave = () => {
              targetRx = 0; targetRy = 0
              if (specular) specular.style.opacity = '0'
              if (!running) { running = true; rafId = window.requestAnimationFrame(step) }
            }
            stage.addEventListener('pointermove', onMove)
            stage.addEventListener('pointerleave', onLeave)
            activeZoomCleanup = () => {
              if (rafId) window.cancelAnimationFrame(rafId)
              stage.removeEventListener('pointermove', onMove)
              stage.removeEventListener('pointerleave', onLeave)
            }
          }
        } else if (mode === 'loupe') {
          const stage = zoomDialogEl.querySelector('[data-zoom-stage]')
          const img = stage && stage.querySelector('img')
          const resetBtn = zoomDialogEl.querySelector('[data-loupe-reset]')
          if (stage && img) {
            img.style.transformOrigin = '50% 50%'
            img.style.transform = 'scale(2.5)'
            const applyLoupe = (clientX, clientY) => {
              const rect = stage.getBoundingClientRect()
              const ox = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
              const oy = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100))
              img.style.transformOrigin = `${ox.toFixed(1)}% ${oy.toFixed(1)}%`
              img.style.transform = 'scale(2.5)'
            }
            const onMove = ev => applyLoupe(ev.clientX, ev.clientY)
            stage.addEventListener('pointermove', onMove)
            stage.addEventListener('pointerdown', onMove)
            if (resetBtn) {
              resetBtn.addEventListener('click', () => {
                img.style.transformOrigin = '50% 50%'
                img.style.transform = 'scale(1)'
              })
            }
            activeZoomCleanup = () => {
              stage.removeEventListener('pointermove', onMove)
              stage.removeEventListener('pointerdown', onMove)
            }
          }
        } else if (mode === 'xray') {
          const range = zoomDialogEl.querySelector('#xray-opacity-range')
          const overlay = zoomDialogEl.querySelector('[data-xray-overlay]')
          const pct = zoomDialogEl.querySelector('[data-xray-pct]')
          const swapBtn = zoomDialogEl.querySelector('[data-xray-swap]')
          const selA = zoomDialogEl.querySelector('#xray-sel-a')
          const selB = zoomDialogEl.querySelector('#xray-sel-b')
          if (range && overlay) {
            range.addEventListener('input', () => {
              xrayOpacity = Number(range.value)
              overlay.style.opacity = String(xrayOpacity / 100)
              if (pct) pct.textContent = `${xrayOpacity}%`
            })
          }
          if (swapBtn) {
            swapBtn.addEventListener('click', () => {
              const tmp = pairA; pairA = pairB; pairB = tmp
              renderDialog()
            })
          }
          if (selA) {
            selA.addEventListener('change', () => {
              const val = Number(selA.value)
              if (val === pairB) pairB = pairA
              pairA = val
              renderDialog()
            })
          }
          if (selB) {
            selB.addEventListener('change', () => {
              const val = Number(selB.value)
              if (val === pairA) pairA = pairB
              pairB = val
              renderDialog()
            })
          }
        }
      }

      renderDialog()
      if (!zoomDialogEl.open) {
        if (typeof zoomDialogEl.showModal === 'function') zoomDialogEl.showModal()
        else zoomDialogEl.setAttribute('open', '')
      }
      const activeTab = zoomDialogEl.querySelector('.zoom-mode-tab.is-active')
      if (activeTab && typeof activeTab.focus === 'function') activeTab.focus({ preventScroll: true })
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
      if (row.spec.calcLink && !missing && index === 0) {
        extraMarkup += `<a class="cell-calc-link" href="${BASE}${escapeHtml(row.spec.calcLink.href)}">${escapeHtml(row.spec.calcLink.label)}</a>`
      }

      const glossary = findGlossary(value)
      let tipMarkup = ''
      if (glossary) {
        tipCounter += 1
        const tipId = `spec-tip-${tipCounter}`
        tipMarkup = ` <button type="button" class="spec-tip-btn" popovertarget="${tipId}" aria-label="Entender ${escapeHtml(glossary.title)}">?</button><div id="${tipId}" popover class="spec-tip-popover"><strong>${escapeHtml(glossary.title)}</strong><p>${escapeHtml(glossary.text)}</p><a href="${BASE}${escapeHtml(glossary.href)}">${escapeHtml(glossary.linkLabel)} →</a></div>`
      }
      return `<td data-bike-index="${index}"${classes ? ` class="${classes}"` : ''}><span class="cell-value${missing ? ' is-missing' : ''}">${escapeHtml(value)}${tipMarkup}</span>${deltaMarkup}${extraMarkup}</td>`
    }

    function renderMobileCard(selected, row) {
      const values = row.values.map((value, index) => {
        const missing = isMissingValue(value)
        const delta = deltaTextFor(row, index)
        const deltaMarkup = delta
          ? `<small class="mobile-delta${row.deltas[index] === 0 ? ' is-base' : ''}">${escapeHtml(delta)}</small>`
          : ''
        const tierMarkup = row.spec.key === 'groupset' && !missing ? renderSpecTier(selected[index].groupset) : ''
        return `<p${missing ? ' class="is-missing"' : ''}><span>${escapeHtml(selected[index].brand)} ${escapeHtml(displayModel(selected[index]))}</span><strong>${escapeHtml(value)}${deltaMarkup}${tierMarkup}</strong></p>`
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
            <button type="button" class="th-bike-stage" data-zoom-bike="${escapeHtml(bike.id)}" aria-label="Abrir showroom 3D de ${escapeHtml(bike.brand)} ${escapeHtml(displayModel(bike))}">
              <img src="${escapeHtml(imageUrl(bike))}" alt="${escapeHtml(bikeAlt(bike))}" width="240" height="150" loading="eager">
              <span class="th-bike-zoom-badge" aria-hidden="true"><i class="bi bi-box"></i></span>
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
          openShowroomDialog(bike, '3d')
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
      scorecardEl.innerHTML = buildScorecard(selected, rows)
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
      renderPresets()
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
      scorecardEl.innerHTML = ''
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
        }
      })
      zoomDialogEl.addEventListener('close', teardownZoomLoop)
    }
    container.addEventListener('click', event => {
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
        })
      })
    }
    if (xrayBtnEl) {
      xrayBtnEl.addEventListener('click', () => openShowroomDialog(null, 'xray'))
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
