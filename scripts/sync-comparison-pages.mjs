import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const checkOnly = process.argv.includes('--check')

const SITE_URL = 'https://blog.thebiker.com.br'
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
const TIER_LABELS = {
  1: 'Entrada',
  2: 'Esportivo',
  3: 'Performance',
  4: 'Competição',
  5: 'WorldTour / WC'
}

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  })[char])
}

function yamlStr(value) {
  return JSON.stringify(String(value == null ? '' : value))
}

function displayModel(bike) {
  const model = String(bike?.model || '').trim()
  const year = bike?.year ? String(bike.year) : ''
  if (year && model.endsWith(` ${year}`)) return model.slice(0, -(year.length + 1)).trim()
  return model
}

function categoryLabel(cat) {
  return CATEGORY_LABELS[cat] || String(cat || 'Não informado').replace(/-/g, ' ')
}

function frameLabel(value) {
  const raw = String(value || '').toLowerCase()
  if (!raw) return 'Não informado'
  if (raw === 'carbon') return 'Carbono'
  if (raw === 'aluminum' || raw === 'aluminium' || raw === 'alloy') return 'Alumínio'
  return String(value)
}

function shiftingLabel(value) {
  const raw = String(value || '').toLowerCase()
  if (raw === 'mechanical') return 'Mecânica'
  if (raw === 'electronic') return 'Eletrônica'
  if (raw === 'wireless') return 'Eletrônica sem fio'
  return value ? String(value) : 'Não informado'
}

function wheelMaterialLabel(value) {
  const raw = String(value || '').toLowerCase()
  if (raw.includes('carbon')) return 'Carbono'
  if (raw.includes('alloy') || raw.includes('alum')) return 'Alumínio'
  return ''
}

function brakeTypeLabel(value) {
  const raw = String(value || '').toLowerCase()
  if (raw === 'hydraulic-disc') return 'Disco hidráulico'
  if (raw === 'mechanical-disc') return 'Disco mecânico'
  if (raw === 'rim') return 'Aro'
  return value ? String(value) : 'Não informado'
}

function formatGroupset(bike) {
  const grp = bike?.groupset ? String(bike.groupset) : ''
  if (!grp) return 'Não informado'
  const brand = bike?.drivetrainBrand ? String(bike.drivetrainBrand) : ''
  if (brand && !grp.toLowerCase().includes(brand.toLowerCase())) return `${brand} ${grp}`
  return grp
}

function groupsetTier(groupset) {
  const text = String(groupset || '').toLowerCase()
  if (!text) return null
  if (/dura-ace|\bxx\s*sl\b|\bxx1?\b/i.test(text)) return 5
  if (/ultegra di2|105 di2|\bxt di2\b|\bx0\b|\bgx.*axs\b|s1000\s*axs|\bforce axs\b|\bred axs\b/i.test(text)) return 4
  if (/\b105\b|\bgrx\b|\bslx\b|eagle\s*90|rival/i.test(text)) return 3
  if (/deore|\bnx\b|eagle\s*70|tiagra|sora|claris|cues/i.test(text)) return 2
  if (/tourney|altus|acera|alivio/i.test(text)) return 1
  return null
}

function formatGearing(bike) {
  const rings = Array.isArray(bike?.chainrings) ? bike.chainrings.filter((n) => Number.isFinite(Number(n)) && Number(n) > 0) : []
  const small = Number(bike?.cassette?.smallest)
  const large = Number(bike?.cassette?.largest)
  if (!rings.length || !small || !large) return 'Não informado'
  const minRing = Math.min(...rings)
  const easiest = (minRing / large).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `${rings.join('/')} × ${small}-${large} (mín. ${easiest})`
}

function formatTires(bike) {
  if (!bike?.tiresModel) return 'Não informado'
  const parts = [bike.tiresModel]
  if (Number.isFinite(Number(bike.tireWidthMm))) parts.push(`${bike.tireWidthMm} mm`)
  if (bike.tubelessReady === true) parts.push('Tubeless Ready')
  return parts.join(' · ')
}

function formatPrice(price) {
  const val = Number(price)
  return Number.isFinite(val) && val > 0 ? `R$ ${val.toLocaleString('pt-BR')}` : 'Não informado'
}

function formatWeight(kg) {
  const val = Number(kg)
  return Number.isFinite(val) && val > 0 ? `${val.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg` : 'Não informado'
}

function formatDateBr(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return ''
  const [y, m, d] = date.split('-')
  return `${d}/${m}/${y}`
}

function terrainForCategory(category) {
  const cat = String(category || '').toLowerCase()
  if (cat === 'gravel') return 'gravel'
  if (cat.includes('mtb')) return 'trail'
  return 'road-smooth'
}

function buildGearCalcUrl(bike) {
  const rings = Array.isArray(bike?.chainrings) ? bike.chainrings.filter((n) => Number.isFinite(Number(n)) && Number(n) > 0) : []
  const small = Number(bike?.cassette?.smallest)
  const large = Number(bike?.cassette?.largest)
  if (!rings.length || !small || !large) return ''
  const params = new URLSearchParams()
  params.set('coroas', rings.join(','))
  params.set('cassete', `${small}-${large}`)
  if (Number.isFinite(Number(bike.tireWidthMm))) params.set('pneu', String(Math.round(bike.tireWidthMm)))
  params.set('bike', `${bike.brand} ${displayModel(bike)}`)
  return `/calculadoras/relacao-marchas/?${params.toString()}`
}

function buildTireCalcUrl(bike) {
  const params = new URLSearchParams()
  if (Number.isFinite(Number(bike?.tireWidthMm))) params.set('largura', String(Math.round(bike.tireWidthMm)))
  params.set('terreno', terrainForCategory(bike?.category))
  if (bike?.tubelessReady === true) params.set('montagem', 'tubeless')
  if (Number.isFinite(Number(bike?.weightKg))) params.set('pesoBike', String(bike.weightKg))
  params.set('bike', `${bike.brand} ${displayModel(bike)}`)
  return `/calculadoras/pressao-pneus/?${params.toString()}`
}

function storeUrl(bike, duelSlug) {
  if (!bike?.storeProductUrl) return ''
  try {
    const u = new URL(bike.storeProductUrl)
    u.searchParams.set('utm_source', 'thebikerblog')
    u.searchParams.set('utm_medium', 'blog')
    u.searchParams.set('utm_campaign', 'comparar_duelo')
    u.searchParams.set('utm_content', duelSlug)
    return u.toString()
  } catch {
    return bike.storeProductUrl
  }
}

const CRITERIA = [
  { group: 'quadro', key: 'category', label: 'Categoria', fn: (b) => categoryLabel(b.category) },
  { group: 'quadro', key: 'frameMaterial', label: 'Material do quadro', fn: (b) => frameLabel(b.frameMaterial) },
  { group: 'quadro', key: 'frameTechnology', label: 'Tecnologia do quadro', fn: (b) => b.frameTechnology || 'Não informado' },
  { group: 'quadro', key: 'forkModel', label: 'Garfo / Suspensão', fn: (b) => b.forkModel || 'Não informado' },
  { group: 'quadro', key: 'wheelsModel', label: 'Rodas', fn: (b) => b.wheelsModel || 'Não informado' },
  { group: 'quadro', key: 'tiresModel', label: 'Pneus', fn: (b) => formatTires(b), calc: { href: '/calculadoras/pressao-pneus/', label: 'Calcular pressão →' } },
  { group: 'transmissao', key: 'groupset', label: 'Grupo', fn: (b) => formatGroupset(b) },
  { group: 'transmissao', key: 'speeds', label: 'Velocidades', fn: (b) => b.speeds ? `${b.speeds}v` : 'Não informado' },
  { group: 'transmissao', key: 'shifting', label: 'Transmissão', fn: (b) => shiftingLabel(b.shifting) },
  { group: 'transmissao', key: 'gearing', label: 'Relação', fn: (b) => formatGearing(b), calc: { href: '/calculadoras/relacao-marchas/', label: 'Simular marchas →' } },
  { group: 'transmissao', key: 'brakeType', label: 'Tipo de freio', fn: (b) => brakeTypeLabel(b.brakeType) },
  { group: 'transmissao', key: 'brakeModel', label: 'Modelo de freio', fn: (b) => b.brakeModel || 'Não informado' },
  { group: 'numeros', key: 'weightKg', label: 'Peso declarado', fn: (b) => formatWeight(b.weightKg), numeric: (b) => Number.isFinite(Number(b.weightKg)) ? Number(b.weightKg) : null, kind: 'weight' },
  { group: 'numeros', key: 'price', label: 'Preço observado', fn: (b) => formatPrice(b.priceLowest), numeric: (b) => Number.isFinite(Number(b.priceLowest)) ? Number(b.priceLowest) : null, kind: 'price' }
]

const GROUP_META = {
  quadro: { index: '01', label: 'Quadro & Rodagem' },
  transmissao: { index: '02', label: 'Transmissão & Freios' },
  numeros: { index: '03', label: 'Números' }
}

function buildBullets(a, b) {
  const pa = Number(a.priceLowest) || null
  const pb = Number(b.priceLowest) || null
  const ta = groupsetTier(a.groupset)
  const tb = groupsetTier(b.groupset)
  const wa = Number(a.weightKg) || null
  const wb = Number(b.weightKg) || null
  const matA = wheelMaterialLabel(a.wheelsMaterial)
  const matB = wheelMaterialLabel(b.wheelsMaterial)
  const bulletsFor = (bike, other, price, otherPrice, tier, otherTier, weight, otherWeight, wMat, otherWMat) => {
    const list = []
    if (price && otherPrice && price < otherPrice) {
      list.push(`Preço observado R$ ${(otherPrice - price).toLocaleString('pt-BR')} menor (${formatPrice(price)}).`)
    }
    if (tier && otherTier && tier > otherTier) {
      list.push(`Grupo superior: ${formatGroupset(bike)} (nível ${tier}/5 · ${TIER_LABELS[tier]}).`)
    }
    if ((bike.shifting === 'electronic' || bike.shifting === 'wireless') && other.shifting === 'mechanical') {
      list.push(bike.shifting === 'wireless' ? 'Transmissão eletrônica sem fio.' : 'Transmissão eletrônica.')
    }
    if (bike.shifting === 'mechanical' && (other.shifting === 'electronic' || other.shifting === 'wireless')) {
      list.push('Câmbio mecânico: dispensa recarga de bateria.')
    }
    if (wMat === 'Carbono' && otherWMat !== 'Carbono') {
      list.push(`Rodas de carbono de fábrica (${bike.wheelsModel}).`)
    }
    if (bike.frameMaterial === 'carbon' && other.frameMaterial !== 'carbon') {
      list.push(`Quadro de carbono (${bike.frameTechnology}).`)
    }
    if (bike.frameMaterial !== 'carbon' && other.frameMaterial === 'carbon') {
      list.push(`Quadro em alumínio (${bike.frameTechnology}), foco em custo-benefício.`)
    }
    if (weight && otherWeight && weight < otherWeight) {
      list.push(`Peso declarado menor: ${formatWeight(weight)}.`)
    }
    if (bike.category !== other.category) {
      list.push(`Geometria e montagem dedicadas a ${categoryLabel(bike.category)}.`)
    }
    if (!list.length) {
      list.push(`${formatGroupset(bike)} em quadro ${frameLabel(bike.frameMaterial).toLowerCase()} (${bike.frameTechnology}).`)
    }
    return list.slice(0, 4)
  }
  return [
    bulletsFor(a, b, pa, pb, ta, tb, wa, wb, matA, matB),
    bulletsFor(b, a, pb, pa, tb, ta, wb, wa, matB, matA)
  ]
}

function renderSpecTierHtml(groupset) {
  const tier = groupsetTier(groupset)
  if (!tier) return ''
  const segs = [1, 2, 3, 4, 5].map((level) => `<i class="spec-tier-seg${level <= tier ? ' is-filled' : ''}" aria-hidden="true"></i>`).join('')
  return `<span class="spec-tier spec-tier--${tier}" aria-label="Nível do grupo ${tier} de 5 (${TIER_LABELS[tier]})"><span class="spec-tier-bar">${segs}</span><span class="spec-tier-label">${tier}/5 · ${TIER_LABELS[tier]}</span></span>`
}

function relatedScore(current, candidate) {
  const a = String(current.category || '').toLowerCase()
  const b = String(candidate.category || '').toLowerCase()
  if (a === b) return 3
  if ((a.includes('mtb') && b.includes('mtb')) || (a.includes('estrada') && b.includes('estrada')) || (a.includes('gravel') && b.includes('gravel'))) return 2
  return 0
}

function buildAnswerBlock(a, b, diffCount) {
  const nameA = `${a.brand} ${displayModel(a)}`
  const nameB = `${b.brand} ${displayModel(b)}`
  const pa = Number(a.priceLowest) || null
  const pb = Number(b.priceLowest) || null
  let priceSentence = 'Ambas trazem fichas técnicas completas no catálogo.'
  if (pa && pb && pa !== pb) {
    const low = pa < pb ? a : b
    const high = pa < pb ? b : a
    const diff = Math.abs(pa - pb)
    priceSentence = `A ${low.brand} ${displayModel(low)} custa R$ ${diff.toLocaleString('pt-BR')} a menos (${formatPrice(low.priceLowest)} vs ${formatPrice(high.priceLowest)}).`
  }
  return `Entre ${nameA} e ${nameB}, ${diffCount} de 14 critérios técnicos diferem nos dados confirmados. ${priceSentence} Na transmissão, a ${displayModel(a)} usa ${formatGroupset(a)} e a ${displayModel(b)} usa ${formatGroupset(b)}.`
}

function renderDuelPage(duel, a, b, allDuels, verifiedAt) {
  const rows = CRITERIA.map((spec) => {
    const vA = spec.fn(a)
    const vB = spec.fn(b)
    const diff = vA !== vB
    let deltaA = ''
    let deltaB = ''
    if (typeof spec.numeric === 'function') {
      const nA = spec.numeric(a)
      const nB = spec.numeric(b)
      if (nA != null && nB != null && nA !== nB) {
        const min = Math.min(nA, nB)
        const fmt = (n) => n === min
          ? (spec.kind === 'weight' ? 'mais leve' : 'menor preço')
          : (spec.kind === 'weight' ? `+${(n - min).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg` : `+R$ ${(n - min).toLocaleString('pt-BR')}`)
        deltaA = `<span class="cell-delta${nA === min ? ' is-base' : ''}">${escapeHtml(fmt(nA))}</span>`
        deltaB = `<span class="cell-delta${nB === min ? ' is-base' : ''}">${escapeHtml(fmt(nB))}</span>`
      }
    }
    return { spec, vA, vB, diff, deltaA, deltaB }
  })
  const diffCount = rows.filter((r) => r.diff).length
  if (diffCount < 3) {
    throw new Error(`Duelo "${duel.slug}" bloqueado pela trava anti-thin-content: apenas ${diffCount} diferenças confirmadas (mínimo 3).`)
  }

  const nameA = `${a.brand} ${displayModel(a)}`
  const nameB = `${b.brand} ${displayModel(b)}`
  const titleRaw = `${duel.headline}: Comparativo`
  const title = titleRaw.length <= 65 ? titleRaw : `${displayModel(a)} vs ${displayModel(b)}`
  const description = `Compare ${nameA} e ${nameB} em 14 critérios: grupo, quadro, garfo, rodas, pneus, freios e preço observado no Brasil (${formatDateBr(verifiedAt)}).`.slice(0, 158)
  const permalink = `/comparar/${duel.slug}/`
  const answer = buildAnswerBlock(a, b, diffCount)
  const [bulletsA, bulletsB] = buildBullets(a, b)
  const interactiveHref = `/comparar/?bikes=${a.id},${b.id}`
  const related = allDuels
    .filter((d) => d.slug !== duel.slug)
    .slice()
    .sort((x, y) => relatedScore(duel, y) - relatedScore(duel, x))
    .slice(0, 4)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}${permalink}#webpage`,
        url: `${SITE_URL}${permalink}`,
        name: title,
        description,
        inLanguage: 'pt-BR',
        dateModified: verifiedAt
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Comparador', item: `${SITE_URL}/comparar/` },
          { '@type': 'ListItem', position: 3, name: duel.headline, item: `${SITE_URL}${permalink}` }
        ]
      },
      {
        '@type': 'ItemList',
        name: `Bicicletas comparadas: ${duel.headline}`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: nameA, url: `${SITE_URL}/bikes/${a.slug}/` },
          { '@type': 'ListItem', position: 2, name: nameB, url: `${SITE_URL}/bikes/${b.slug}/` }
        ]
      }
    ]
  }

  let tableBody = ''
  for (const [groupId, meta] of Object.entries(GROUP_META)) {
    const groupRows = rows.filter((r) => r.spec.group === groupId)
    tableBody += `        <tr class="comparison-group-row"><th colspan="3" scope="colgroup"><span class="group-index">${meta.index}</span><span class="group-name">${escapeHtml(meta.label)}</span></th></tr>\n`
    for (const r of groupRows) {
      let calcA = ''
      let calcB = ''
      if (r.spec.key === 'gearing') {
        const uA = buildGearCalcUrl(a)
        const uB = buildGearCalcUrl(b)
        if (uA) calcA = `<a class="cell-calc-link" href="{{ site.baseurl }}${escapeHtml(uA)}">Simular marchas →</a>`
        if (uB) calcB = `<a class="cell-calc-link" href="{{ site.baseurl }}${escapeHtml(uB)}">Simular marchas →</a>`
      } else if (r.spec.key === 'tiresModel') {
        if (a.tiresModel) calcA = `<a class="cell-calc-link" href="{{ site.baseurl }}${escapeHtml(buildTireCalcUrl(a))}">Calcular pressão →</a>`
        if (b.tiresModel) calcB = `<a class="cell-calc-link" href="{{ site.baseurl }}${escapeHtml(buildTireCalcUrl(b))}">Calcular pressão →</a>`
      }
      const tierA = r.spec.key === 'groupset' ? renderSpecTierHtml(a.groupset) : ''
      const tierB = r.spec.key === 'groupset' ? renderSpecTierHtml(b.groupset) : ''
      const wheelMatA = r.spec.key === 'wheelsModel' && wheelMaterialLabel(a.wheelsMaterial)
        ? `<span class="wheel-material-badge${wheelMaterialLabel(a.wheelsMaterial) === 'Carbono' ? ' is-carbon' : ''}">${escapeHtml(wheelMaterialLabel(a.wheelsMaterial))}</span>`
        : ''
      const wheelMatB = r.spec.key === 'wheelsModel' && wheelMaterialLabel(b.wheelsMaterial)
        ? `<span class="wheel-material-badge${wheelMaterialLabel(b.wheelsMaterial) === 'Carbono' ? ' is-carbon' : ''}">${escapeHtml(wheelMaterialLabel(b.wheelsMaterial))}</span>`
        : ''
      tableBody += `        <tr class="comparison-row ${r.diff ? 'is-different' : 'is-same'}">
          <th scope="row" class="criteria-col"><span class="criteria-wrap"><span class="criteria-main">${escapeHtml(r.spec.label)}</span>${r.diff ? '<span class="criteria-flag" aria-label="Difere entre os modelos">Δ</span>' : ''}</span></th>
          <td${r.diff ? ' class="diff-cell"' : ''}><span class="cell-value">${escapeHtml(r.vA)}</span>${r.deltaA}${tierA}${wheelMatA}${calcA}</td>
          <td${r.diff ? ' class="diff-cell"' : ''}><span class="cell-value">${escapeHtml(r.vB)}</span>${r.deltaB}${tierB}${wheelMatB}${calcB}</td>
        </tr>\n`
    }
  }

  return `---
layout: default
title: ${yamlStr(title)}
description: ${yamlStr(description)}
permalink: ${permalink}
last_modified_at: ${verifiedAt}
image: ${yamlStr(a.image)}
image_alt: ${yamlStr(`Comparativo visual entre ${nameA} e ${nameB}`)}
---
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<div class="comparator-studio duel-static-page">
  <section class="page-header comparator-page-header">
    <div class="container">
      <nav class="duel-breadcrumbs" aria-label="Navegação estrutural">
        <a href="{{ site.baseurl }}/">Início</a>
        <span aria-hidden="true">→</span>
        <a href="{{ site.baseurl }}/comparar/">Comparador</a>
        <span aria-hidden="true">→</span>
        <span aria-current="page">${escapeHtml(duel.headline)}</span>
      </nav>
      <span class="comparator-hero-kicker"><i class="bi bi-columns-gap" aria-hidden="true"></i> ${escapeHtml(duel.category)} · ${diffCount} de 14 critérios diferentes</span>
      <h1>${escapeHtml(duel.headline)}</h1>
      <p class="page-subtitle">${escapeHtml(duel.intent)}. Dados técnicos conferidos em ${escapeHtml(formatDateBr(verifiedAt))}.</p>
      <div class="duel-hero-grid">
        <div class="duel-hero-bike">
          <div class="duel-hero-stage"><img src="{{ site.baseurl }}${escapeHtml(a.image)}" alt="${escapeHtml(nameA)} vista lateral" width="640" height="400" loading="eager"></div>
          <span class="product-brand">${escapeHtml(a.brand)} · ${escapeHtml(a.year)}</span>
          <strong>${escapeHtml(displayModel(a))}</strong>
          <span class="duel-hero-price">${escapeHtml(formatPrice(a.priceLowest))}</span>
        </div>
        <div class="duel-hero-vs" aria-hidden="true">VS</div>
        <div class="duel-hero-bike">
          <div class="duel-hero-stage"><img src="{{ site.baseurl }}${escapeHtml(b.image)}" alt="${escapeHtml(nameB)} vista lateral" width="640" height="400" loading="eager"></div>
          <span class="product-brand">${escapeHtml(b.brand)} · ${escapeHtml(b.year)}</span>
          <strong>${escapeHtml(displayModel(b))}</strong>
          <span class="duel-hero-price">${escapeHtml(formatPrice(b.priceLowest))}</span>
        </div>
      </div>
    </div>
  </section>

  <section class="comparator-section">
    <div class="container">
      <div class="duel-answer-block" aria-label="Resumo direto">
        <span class="comparator-kicker">Resposta direta</span>
        <p>${escapeHtml(answer)}</p>
      </div>

      <div class="comparison-takeaways duel-static-takeaways">
        <div class="takeaways-header">
          <div>
            <span class="comparator-kicker">Síntese objetiva</span>
            <h2>Quando escolher cada modelo</h2>
          </div>
        </div>
        <div class="takeaways-grid takeaway-cols-2">
          <article class="takeaway-card">
            <div class="takeaway-head"><span>${escapeHtml(a.brand)}</span><h3>${escapeHtml(displayModel(a))}</h3></div>
            <ul>${bulletsA.map((item) => `<li><i class="bi bi-check2" aria-hidden="true"></i><span>${escapeHtml(item)}</span></li>`).join('')}</ul>
          </article>
          <article class="takeaway-card">
            <div class="takeaway-head"><span>${escapeHtml(b.brand)}</span><h3>${escapeHtml(displayModel(b))}</h3></div>
            <ul>${bulletsB.map((item) => `<li><i class="bi bi-check2" aria-hidden="true"></i><span>${escapeHtml(item)}</span></li>`).join('')}</ul>
          </article>
        </div>
      </div>

      <div class="comparison-panel-chrome">
        <div class="comparison-table-scroll" tabindex="0" aria-label="Tabela comparativa completa com 14 critérios">
          <table class="comparison-table is-two">
            <thead>
              <tr>
                <th class="criteria-col" scope="col"><span class="th-kicker">Ficha técnica</span>Critério</th>
                <th scope="col" class="bike-col"><span class="th-kicker">${escapeHtml(a.brand)}</span>${escapeHtml(displayModel(a))}</th>
                <th scope="col" class="bike-col"><span class="th-kicker">${escapeHtml(b.brand)}</span>${escapeHtml(displayModel(b))}</th>
              </tr>
            </thead>
            <tbody>
${tableBody}              <tr class="comparison-store-row">
                <th scope="row" class="criteria-col">Ficha &amp; loja</th>
                <td><div class="comparison-store-actions"><a class="store-cta-link" href="${escapeHtml(storeUrl(a, duel.slug))}" target="_blank" rel="noopener">Ver na TheBiker Shop <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a><a class="spec-sheet-link" href="{{ site.baseurl }}/bikes/${escapeHtml(a.slug)}/">Ficha completa <i class="bi bi-file-text" aria-hidden="true"></i></a></div></td>
                <td><div class="comparison-store-actions"><a class="store-cta-link" href="${escapeHtml(storeUrl(b, duel.slug))}" target="_blank" rel="noopener">Ver na TheBiker Shop <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a><a class="spec-sheet-link" href="{{ site.baseurl }}/bikes/${escapeHtml(b.slug)}/">Ficha completa <i class="bi bi-file-text" aria-hidden="true"></i></a></div></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="duel-cta-band">
        <div>
          <h3>Quer adicionar uma 3ª bike ou inspecionar peças no Raio-X?</h3>
          <p>Abra este duelo diretamente no comparador interativo com filtro “Só diferenças”, Raio-X das peças com zoom livre até 4x e carrossel para Instagram.</p>
        </div>
        <a class="compare-button duel-cta-link" href="{{ site.baseurl }}${escapeHtml(interactiveHref)}">Personalizar no comparador →</a>
      </div>

      <section class="duel-related" aria-labelledby="related-duels-heading">
        <h2 id="related-duels-heading">Outros comparativos verificados</h2>
        <div class="duel-related-grid">
          ${related.map((d) => `<a class="duel-card" href="{{ site.baseurl }}/comparar/${escapeHtml(d.slug)}/"><span class="duel-card-cat">${escapeHtml(d.category)}</span><strong>${escapeHtml(d.headline)}</strong><span>${escapeHtml(d.intent)}</span><em>Ver comparativo →</em></a>`).join('\n          ')}
        </div>
      </section>
    </div>
  </section>
</div>
`
}

const duelsData = JSON.parse(fs.readFileSync(path.join(root, '_data/comparison-duels.json'), 'utf8'))
const catalog = JSON.parse(fs.readFileSync(path.join(root, '_data/catalog-public.json'), 'utf8'))
const bikeMap = new Map(catalog.bikes.map((b) => [b.id, b]))
const verifiedAt = catalog.verifiedAt || duelsData.updatedAt || '2026-12-28'

const resolved = []
for (const duel of duelsData.duels) {
  const [idA, idB] = duel.bikeIds
  const a = bikeMap.get(idA)
  const b = bikeMap.get(idB)
  if (!a || !b) {
    console.error(`Duelo "${duel.slug}" ignorado ou inválido: bike ausente no catálogo público (${idA}, ${idB})`)
    process.exitCode = 1
    continue
  }
  resolved.push({ duel, a, b })
}

let outOfSync = 0
const apiItems = []
for (const { duel, a, b } of resolved) {
  const html = renderDuelPage(duel, a, b, resolved.map((x) => x.duel), verifiedAt)
  const targetDir = path.join(root, 'comparar', duel.slug)
  const targetPath = path.join(targetDir, 'index.html')
  if (checkOnly) {
    const existing = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8').replace(/\r\n/g, '\n') : ''
    if (existing !== html.replace(/\r\n/g, '\n')) {
      console.error(`Fora de sincronia: comparar/${duel.slug}/index.html`)
      outOfSync++
    }
  } else {
    fs.mkdirSync(targetDir, { recursive: true })
    fs.writeFileSync(targetPath, html, 'utf8')
  }

  const diffCount = CRITERIA.filter((spec) => spec.fn(a) !== spec.fn(b)).length
  apiItems.push({
    slug: duel.slug,
    url: `${SITE_URL}/comparar/${duel.slug}/`,
    interactiveUrl: `${SITE_URL}/comparar/?bikes=${a.id},${b.id}`,
    category: duel.category,
    title: duel.headline,
    intent: duel.intent,
    diffCount,
    criteriaCount: CRITERIA.length,
    verifiedAt,
    bikes: [
      { id: a.id, brand: a.brand, model: displayModel(a), year: a.year, priceBrl: a.priceLowest, groupset: formatGroupset(a), pageUrl: `${SITE_URL}/bikes/${a.slug}/` },
      { id: b.id, brand: b.brand, model: displayModel(b), year: b.year, priceBrl: b.priceLowest, groupset: formatGroupset(b), pageUrl: `${SITE_URL}/bikes/${b.slug}/` }
    ]
  })
}

const apiPath = path.join(root, 'api/comparisons.json')
const apiJson = JSON.stringify({
  schemaVersion: '1.0',
  generatedAt: verifiedAt,
  language: 'pt-BR',
  publisher: 'TheBiker Blog',
  total: apiItems.length,
  comparisons: apiItems
}, null, 2) + '\n'

if (checkOnly) {
  const existingApi = fs.existsSync(apiPath) ? fs.readFileSync(apiPath, 'utf8').replace(/\r\n/g, '\n') : ''
  if (existingApi !== apiJson.replace(/\r\n/g, '\n')) {
    console.error('Fora de sincronia: api/comparisons.json')
    outOfSync++
  }
  if (outOfSync > 0) process.exitCode = 1
  else console.log(`Comparativos sincronizados: ${resolved.length} duelos verificados.`)
} else {
  fs.mkdirSync(path.dirname(apiPath), { recursive: true })
  fs.writeFileSync(apiPath, apiJson, 'utf8')
  console.log(`Geradas ${resolved.length} páginas estáticas em comparar/<slug>/ e api/comparisons.json.`)
}
