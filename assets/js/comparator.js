;(function() {
  'use strict'

  const BASE = window.location.pathname.includes('/thebikerblog') ? '/thebikerblog' : ''
  const SHARE_SCRIPT_URL = `${BASE}/assets/js/post-share.js?v=9`
  const CATEGORY_LABELS = {
    'road-endurance': 'Estrada endurance',
    'road-race': 'Estrada performance',
    'mtb-cross-country': 'MTB cross-country',
    'mtb-trail': 'MTB trail',
    'e-mtb': 'E-MTB',
    gravel: 'Gravel',
    triathlon: 'Triathlon'
  }
  const GROUP_META = {
    conjunto: {
      index: '01',
      label: 'Conjunto',
      hint: 'Categoria, quadro, grupo, transmissão e freios'
    },
    numeros: {
      index: '02',
      label: 'Números',
      hint: 'Peso declarado e preço observado'
    }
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
    const diffToggleEl = document.getElementById('toggle-diff-only')
    const stickyBarEl = document.getElementById('comparison-sticky-bar')
    const intentBarEl = document.getElementById('comparison-intent-bar')
    const zoomDialogEl = document.getElementById('bike-zoom-dialog')
    const tableEl = document.querySelector('.comparison-table')
    const SHARE_COVER_IMAGE = '/assets/img/brand/story-aero-bike-1200x675.webp'
    const SPEC_GLOSSARY = [
      { test: /105 di2/i, title: 'Shimano 105 Di2', text: 'Grupo eletrônico de 12v com trocas precisas e sem cabo mecânico; excelente entrada no universo eletrônico.', href: '/2026/12/shimano-105-di2-vs-105-mecanico-12v/', linkLabel: '105 Di2 vs 105 Mecânico' },
      { test: /ultegra di2/i, title: 'Shimano Ultegra Di2', text: 'Mais leve que o 105 Di2, com resposta mais rápida e ergonomia voltada a performance e provas longas.', href: '/2026/07/shimano-105-vs-ultegra/', linkLabel: '105 vs Ultegra' },
      { test: /dura-ace di2/i, title: 'Shimano Dura-Ace Di2', text: 'Topo de linha da Shimano em peso e rigidez, padrão das equipes profissionais no WorldTour.', href: '/2026/07/shimano-105-vs-ultegra/', linkLabel: 'Entender hierarquia Shimano' },
      { test: /grx/i, title: 'Shimano GRX', text: 'Grupo dedicado a gravel, com relações mais leves para subidas soltas e ergonomia pensada para controle fora do asfalto.', href: '/2026/12/scott-addict-30-vs-addict-50-vs-gravel-30-2026/', linkLabel: 'Addict vs Addict Gravel' },
      { test: /^carbono$/i, title: 'Quadro de carbono', text: 'Menor peso estrutural e melhor absorção de vibrações; nas linhas Scott, as camadas HMF e HMX mudam rigidez e massa.', href: '/2026/08/hmf-hmx-carbono-scott/', linkLabel: 'Carbono HMF vs HMX' },
      { test: /^alumínio$/i, title: 'Quadro de alumínio', text: 'Ótimo custo-benefício, manutenção simples e maior resistência a impactos pontuais no uso diário ou trilhas.', href: '/2026/07/quadro-de-carbono-vs-aluminio-em-bikes-de-estrada/', linkLabel: 'Carbono vs Alumínio' },
      { test: /disco hidráulico/i, title: 'Freio a disco hidráulico', text: 'Frenagem consistente em chuva e descidas longas, com modulação superior e menor esforço nos dedos.', href: '/2026/08/alinhamento-pinca-rotores/', linkLabel: 'Alinhamento de pinça e rotores' },
      { test: /mtb cross-country/i, title: 'MTB Cross-Country (XC)', text: 'Geometria voltada à eficiência de subida e velocidade em trilhas rápidas; pode ser hardtail (Scale) ou full (Spark).', href: '/2026/12/scott-scale-910-vs-spark-rc-expert-2027-hardtail-ou-full/', linkLabel: 'Scale vs Spark: hardtail ou full' }
    ]
    const PRESET_DUELS = [
      { label: 'Addict RC 20 Di2 vs Addict 50', ids: ['scott-addict-rc-20-di2-2026-thebiker-br', 'scott-addict-50-2026-thebiker-br'] },
      { label: 'Scale 910 vs Scale 940', ids: ['scott-scale-910-2026-thebiker-br', 'scott-scale-940-2026-thebiker-br'] },
      { label: 'Spark RC Expert vs World Cup', ids: ['scott-spark-rc-expert-2027-thebiker-br', 'scott-spark-rc-world-cup-2027-thebiker-br'] }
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

    function escapeHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char])
    }

    function imageUrl(bike) {
      if (!bike.image) return ''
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

    function formatWeight(kg) {
      const value = numericValue(kg)
      return value == null ? 'Não informado' : `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`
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
        : value
    }

    function translateValue(value, translations) {
      const confirmed = confirmedText(value)
      if (confirmed === 'Não informado') return confirmed
      return translations[String(confirmed).toLowerCase()] || confirmed
    }

    function frameLabel(value) {
      return translateValue(value, { carbon: 'Carbono', aluminum: 'Alumínio', aluminium: 'Alumínio' })
    }

    function shiftingLabel(value) {
      return translateValue(value, { mechanical: 'Mecânica', electronic: 'Eletrônica', wireless: 'Eletrônica sem fio' })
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
        const matchesTerm = !term || `${bike.brand} ${bike.model}`.toLocaleLowerCase('pt-BR').includes(term)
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
          buildComparison()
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
      category: { group: 'conjunto', icon: 'bi-signpost-split', label: 'Categoria', fn: bike => categoryLabel(bike.category) },
      frameMaterial: { group: 'conjunto', icon: 'bi-hexagon', label: 'Material do quadro', fn: bike => frameLabel(bike.frameMaterial) },
      groupset: { group: 'conjunto', icon: 'bi-gear-wide-connected', label: 'Grupo', fn: bike => confirmedText(bike.groupset) },
      speeds: { group: 'conjunto', icon: 'bi-sliders', label: 'Velocidades', fn: bike => bike.speeds ? `${bike.speeds}v` : 'Não informado' },
      shifting: { group: 'conjunto', icon: 'bi-lightning-charge', label: 'Transmissão', fn: bike => shiftingLabel(bike.shifting) },
      brakeType: { group: 'conjunto', icon: 'bi-record-circle', label: 'Freios', fn: bike => translateValue(bike.brakeType, { 'hydraulic-disc': 'Disco hidráulico', 'mechanical-disc': 'Disco mecânico', rim: 'Aro' }) },
      weightKg: { group: 'numeros', icon: 'bi-speedometer2', label: 'Peso declarado', fn: bike => formatWeight(bike.weightKg), numeric: bike => numericValue(bike.weightKg), kind: 'weight' },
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
          priceDetail = `${price.min.bike.model}: ${formatPrice(price.min.price)} → ${price.max.bike.model}: ${formatPrice(price.max.price)}`
        }
      } else if (price.entries.length === 1) {
        priceValue = formatPrice(price.min.price)
        priceDetail = `Só ${price.min.bike.model} tem preço confirmado`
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
          value: formatWeight(weight.min.weight),
          detail: `Declarado por ${weight.min.bike.brand} ${displayModel(weight.min.bike)}`
        }
      } else {
        const groups = selected.map(bike => confirmedText(bike.groupset))
        const knownGroups = groups.filter(value => value !== 'Não informado')
        const uniqueGroups = [...new Set(knownGroups)]
        if (uniqueGroups.length === 1 && knownGroups.length === selected.length) {
          thirdKpi = {
            label: 'Grupo',
            value: uniqueGroups[0],
            detail: 'Mesmo grupo nas bikes selecionadas'
          }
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
      const raceScore = selected.map((bike, index) => {
        const catRace = bike.category === 'road-race' || bike.category === 'triathlon'
        const elecFlag = bike.shifting === 'electronic' || bike.shifting === 'wireless'
        const carbonFlag = String(bike.frameMaterial || '').toLowerCase() === 'carbon'
        const score = (catRace ? 2 : 0) + (elecFlag ? 2 : 0) + (carbonFlag ? 1 : 0)
        return { index, score, bike }
      })
      const maxScore = Math.max.apply(null, raceScore.map(e => e.score))
      const raceWinners = raceScore.filter(e => e.score === maxScore).map(e => e.index)
      if (maxScore >= 2 && raceWinners.length < selected.length) {
        const w = selected[raceWinners[0]]
        intents.push({
          id: 'race',
          icon: 'bi-speedometer2',
          label: 'Foco performance',
          indexes: raceWinners,
          reason: `Combinação mais voltada à competição nos dados confirmados: ${raceWinners.map(i => `${displayModel(selected[i])} (${categoryLabel(selected[i].category)}, ${shiftingLabel(selected[i].shifting)})`).join(' · ')}.`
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

    function openZoomDialog(bike) {
      if (!zoomDialogEl || !bike) return
      const url = buildStoreUrl(bike)
      const specs = [
        ['Categoria', categoryLabel(bike.category)],
        ['Quadro', frameLabel(bike.frameMaterial)],
        ['Grupo', confirmedText(bike.groupset)],
        ['Transmissão', shiftingLabel(bike.shifting)],
        ['Freios', translateValue(bike.brakeType, { 'hydraulic-disc': 'Disco hidráulico', 'mechanical-disc': 'Disco mecânico', rim: 'Aro' })],
        ['Preço observado', formatPrice(bike.priceLowest)]
      ]
      zoomDialogEl.innerHTML = `<div class="zoom-dialog-inner">
        <button type="button" class="zoom-dialog-close" data-zoom-close aria-label="Fechar visualização"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
        <div class="zoom-dialog-stage" data-zoom-stage>
          <img src="${escapeHtml(imageUrl(bike))}" alt="${escapeHtml(bikeAlt(bike))}" width="960" height="600">
        </div>
        <div class="zoom-dialog-info">
          <div class="zoom-dialog-head">
            <span>${escapeHtml(bike.brand)} · ${escapeHtml(bike.year)}</span>
            <h2 id="zoom-dialog-title">${escapeHtml(displayModel(bike))}</h2>
          </div>
          <dl class="zoom-dialog-specs">
            ${specs.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}
          </dl>
          ${url ? `<a class="store-cta-link store-cta-link--lg" href="${escapeHtml(url)}" target="_blank" rel="noopener" data-store-bike="${escapeHtml(bike.id)}">Ver na TheBiker Shop <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>` : ''}
        </div>
      </div>`
      const stage = zoomDialogEl.querySelector('[data-zoom-stage]')
      const img = stage && stage.querySelector('img')
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (stage && img && !reduced) {
        stage.addEventListener('pointermove', ev => {
          const rect = stage.getBoundingClientRect()
          const px = (ev.clientX - rect.left) / rect.width - 0.5
          const py = (ev.clientY - rect.top) / rect.height - 0.5
          img.style.transform = `translate3d(${(-px * 18).toFixed(1)}px, ${(-py * 10).toFixed(1)}px, 0) scale(1.06)`
        })
        stage.addEventListener('pointerleave', () => {
          img.style.transform = ''
        })
      }
      const closeBtn = zoomDialogEl.querySelector('[data-zoom-close]')
      if (closeBtn) closeBtn.addEventListener('click', () => zoomDialogEl.close())
      if (typeof zoomDialogEl.showModal === 'function') zoomDialogEl.showModal()
      else zoomDialogEl.setAttribute('open', '')
    }

    function updateStickyBar() {
      if (!stickyBarEl) return
      const show = window.innerWidth > 720 && hasComparison() && !resultsEl.hidden && theadOutOfView && tableInView
      stickyBarEl.hidden = !show
      stickyBarEl.setAttribute('aria-hidden', String(!show))
    }

    function renderStickyBar(selected) {
      if (!stickyBarEl) return
      stickyBarEl.innerHTML = `<div class="sticky-bar-grid" style="grid-template-columns:214px repeat(${selected.length},minmax(0,1fr))">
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

    function renderCell(row, index) {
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
      const glossary = findGlossary(value)
      let tipMarkup = ''
      if (glossary) {
        tipCounter += 1
        const tipId = `spec-tip-${tipCounter}`
        tipMarkup = ` <button type="button" class="spec-tip-btn" popovertarget="${tipId}" aria-label="Entender ${escapeHtml(glossary.title)}">?</button><div id="${tipId}" popover class="spec-tip-popover"><strong>${escapeHtml(glossary.title)}</strong><p>${escapeHtml(glossary.text)}</p><a href="${BASE}${escapeHtml(glossary.href)}">${escapeHtml(glossary.linkLabel)} →</a></div>`
      }
      return `<td data-bike-index="${index}"${classes ? ` class="${classes}"` : ''}><span class="cell-value${missing ? ' is-missing' : ''}">${escapeHtml(value)}${tipMarkup}</span>${deltaMarkup}</td>`
    }

    function renderMobileCard(selected, row) {
      const values = row.values.map((value, index) => {
        const missing = isMissingValue(value)
        const delta = deltaTextFor(row, index)
        const deltaMarkup = delta
          ? `<small class="mobile-delta${row.deltas[index] === 0 ? ' is-base' : ''}">${escapeHtml(delta)}</small>`
          : ''
        return `<p${missing ? ' class="is-missing"' : ''}><span>${escapeHtml(selected[index].brand)} ${escapeHtml(displayModel(selected[index]))}</span><strong>${escapeHtml(value)}${deltaMarkup}</strong></p>`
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
      const storeBikes = selected.filter(bike => Boolean(buildStoreUrl(bike)))
      const storeMarkup = storeBikes.length
        ? `<section class="mobile-criteria-card mobile-store-links">
            <h3><span><i class="bi bi-bag-check" aria-hidden="true"></i>Loja oficial</span></h3>
            <div>${storeBikes.map(bike => `<p><span>${escapeHtml(bike.brand)} ${escapeHtml(displayModel(bike))}</span><a class="store-cta-link" href="${escapeHtml(buildStoreUrl(bike))}" target="_blank" rel="noopener" data-store-bike="${escapeHtml(bike.id)}">Ver na loja <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a></p>`).join('')}</div>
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
            <button type="button" class="th-bike-stage" data-zoom-bike="${escapeHtml(bike.id)}" aria-label="Ampliar foto de ${escapeHtml(bike.brand)} ${escapeHtml(displayModel(bike))}">
              <img src="${escapeHtml(imageUrl(bike))}" alt="${escapeHtml(bikeAlt(bike))}" width="240" height="150" loading="eager">
              <span class="th-bike-zoom-badge" aria-hidden="true"><i class="bi bi-zoom-in"></i></span>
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
          openZoomDialog(bike)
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
            ${row.values.map((_, index) => renderCell(row, index)).join('')}
          </tr>`
        })
      })
      if (selected.some(bike => Boolean(buildStoreUrl(bike)))) {
        bodyHtml += `<tr class="comparison-store-row">
          <th scope="row" class="criteria-col"><span class="criteria-wrap"><span class="criteria-main"><i class="bi bi-bag-check" aria-hidden="true"></i>Loja oficial</span></span></th>
          ${selected.map((bike, index) => {
            const url = buildStoreUrl(bike)
            return `<td data-bike-index="${index}">${url ? `<a class="store-cta-link" href="${escapeHtml(url)}" target="_blank" rel="noopener" data-store-bike="${escapeHtml(bike.id)}">Ver na TheBiker Shop <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>` : '<span class="cell-value is-missing">—</span>'}</td>`
          }).join('')}
        </tr>`
      }
      bodyEl.innerHTML = bodyHtml
      scorecardEl.innerHTML = buildScorecard(selected, rows)
      renderIntentBar(selected)
      mobileResultsEl.innerHTML = renderMobileCards(selected, rows)
      conclusionEl.innerHTML = `<div class="veredict-container"><i class="bi bi-info-circle" aria-hidden="true"></i><div><h3>Leitura responsável</h3><p>As diferenças acima usam somente dados confirmados no catálogo. “Não informado” significa que a informação ainda não foi integrada ou validada — não representa ausência do componente.</p></div></div>`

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
      if (price.entries.length === 1) return `${formatPrice(price.min.price)} (${price.min.bike.model})`
      if (price.delta === 0) return `${formatPrice(price.min.price)} (todos)`
      return `${formatPrice(price.min.price)} a ${formatPrice(price.max.price)}`
    }

    function shiftingSummaryText(shifting) {
      if (!shifting.length) return 'não informado'
      return shifting.map(item => item.count > 1 ? `${item.label} (${item.count})` : item.label).join(' × ')
    }

    function weightSummaryText(weight) {
      if (!weight.min) return 'não informado'
      return `${formatWeight(weight.min.weight)} (${weight.min.bike.model})`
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
            truncateText(confirmedText(bike.groupset), 28)
          ].join(' • '),
          image: bike.image
        }))
      })

      const diffRows = rows.filter(row => row.different)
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
              desc: row.values.map((value, bikeIndex) => `${truncateText(selected[bikeIndex].model, maxName)}: ${value}`).join(' • ')
            }))
          })
        }
      }

      slides.push({
        type: 'text',
        eyebrow: 'LEITURA RESPONSÁVEL',
        title: 'DADO CONFERIDO, NÃO ACHISMO',
        body: `“Não informado” significa que o dado ainda não foi integrado ou validado no catálogo — não representa ausência do componente. Dados conferidos em ${formatDateNumeric(catalog.verifiedAt)}; preços observados podem mudar.`,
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
        `Das ${total} fichas conferidas, ${diffCount} ${diffCount === 1 ? 'critério muda' : 'critérios mudam'} entre as bikes.`,
        `• Preço observado: ${priceText}`,
        `• Transmissão: ${shiftingText}`,
        `• Menor peso declarado: ${weightText}`,
        '',
        '“Não informado” significa dado ainda não confirmado no catálogo — não é ausência do componente.',
        `Dados conferidos em ${formatDateNumeric(catalog.verifiedAt)}. Preços observados podem mudar.`,
        '',
        `🔗 Monte a sua comparação: ${url}`,
        '',
        '#thebiker #comparadordebikes #ciclismo #bikedestrada #gravelbike #mtb'
      ].join('\n')

      return {
        title: `Comparação técnica: ${names.join(' vs ')}`,
        slug: `comparador-${selected.map(bike => slugify(bike.model).slice(0, 18) || 'bike').join('-vs-')}`,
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
      if (intentBarEl) { intentBarEl.hidden = true; intentBarEl.innerHTML = '' }
      if (stickyBarEl) stickyBarEl.hidden = true
      if (diffToggleEl) diffToggleEl.hidden = true
      syncUrl([])
      renderAll()
    })
    if (zoomDialogEl) {
      zoomDialogEl.addEventListener('click', event => {
        if (event.target === zoomDialogEl) zoomDialogEl.close()
      })
    }
    container.addEventListener('click', event => {
      const storeLink = event.target.closest && event.target.closest('[data-store-bike]')
      if (storeLink && window.TheBikerBlog && typeof window.TheBikerBlog.track === 'function') {
        window.TheBikerBlog.track('commerce', 'store_click', storeLink.getAttribute('data-store-bike'))
      }
    })
    window.addEventListener('resize', updateStickyBar, { passive: true })
    compareEl.addEventListener('click', () => buildComparison())
    mobileCompareEl.addEventListener('click', () => {
      const freshResults = hasComparison() && !resultsEl.hidden && !isStale()
      if (freshResults && !resultsInView) {
        resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        buildComparison()
      }
    })
    if (diffToggleEl && tableEl) {
      diffToggleEl.addEventListener('click', () => {
        diffOnly = !diffOnly
        tableEl.classList.toggle('is-diff-only', diffOnly)
        diffToggleEl.setAttribute('aria-pressed', String(diffOnly))
      })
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
