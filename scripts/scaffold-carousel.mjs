import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import * as yaml from 'js-yaml'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const shouldWrite = args.includes('--write')
const targetSlug = args.find((a) => !a.startsWith('--'))

if (!targetSlug) {
  process.stderr.write('Uso: npm run carousel:scaffold -- <slug> [--write]\n')
  process.exit(1)
}

function parseFrontMatter(source) {
  const match = String(source || '').match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/)
  if (!match) return { data: {}, body: source }
  return { data: yaml.load(match[1]) || {}, body: match[2] }
}

function stripMarkdown(str) {
  return String(str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function truncateSentence(str, max) {
  const s = stripMarkdown(str)
  if (!s) return ''
  if (s.length <= max) return s.replace(/:\s*$/, '').trim()
  const slice = s.slice(0, max)
  const minCut = Math.floor(max * 0.55)
  let lastEnd = -1
  const re = /[.!?](?=\s|$)/g
  let m
  while ((m = re.exec(slice)) !== null) {
    if (m.index >= minCut) lastEnd = m.index
  }
  if (lastEnd >= minCut) return slice.slice(0, lastEnd + 1).trim()
  return slice.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[:;,—–-]\s*$/, '').trim() + '…'
}

function formatShortPrice(raw) {
  return String(raw || '').replace(/\s+/g, ' ').trim().replace(/,00$/, '')
}

function tokenize(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t && (t.length >= 3 || /^\d+$/.test(t)) && !/^(em|de|da|do|das|dos|para|com|thebiker|shop|foto|fotografia|oficial)$/.test(t))
}

function findPostFile(slug) {
  const postsDir = path.join(ROOT, '_posts')
  for (const entry of fs.readdirSync(postsDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue
    const raw = fs.readFileSync(path.join(postsDir, entry.name), 'utf8')
    const { data, body } = parseFrontMatter(raw)
    const fileSlug = String(data.slug || entry.name.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '')).trim()
    if (fileSlug === slug || entry.name.includes(slug)) {
      return { filename: entry.name, slug: fileSlug, data, body }
    }
  }
  return null
}

function pickBrandBackdrop(category, tags = []) {
  const hay = `${category || ''} ${(tags || []).join(' ')}`.toLowerCase()
  if (/pneu|chuva|verao|treino|winter/.test(hay)) return '/assets/img/brand/card-winter-training-1200x675.webp'
  if (/viagem|rota|estrada|costa|revisao|manutencao/.test(hay)) return '/assets/img/brand/story-costa-verde-1200x675.jpg'
  if (/comparativo|retrospectiva|scott|bike/.test(hay)) return '/assets/img/brand/story-aero-bike-1200x675.webp'
  return '/assets/img/brand/hero-road-culture-1600x900.webp'
}

const post = findPostFile(targetSlug)
if (!post) {
  process.stderr.write(`Post não encontrado para o slug: ${targetSlug}\n`)
  process.exit(1)
}

const carouselsPath = path.join(ROOT, '_data/carousels.yml')
const existingRaw = fs.existsSync(carouselsPath) ? fs.readFileSync(carouselsPath, 'utf8') : ''
const existing = existingRaw ? (yaml.load(existingRaw) || {}) : {}

if (shouldWrite && existing[post.slug]) {
  process.stderr.write(`Abortado: "${post.slug}" já existe em _data/carousels.yml (nunca sobrescreve entrada curada).\n`)
  process.exit(1)
}

// Parse markdown table rows for prices/notes
const tableRows = []
for (const line of post.body.split(/\r?\n/)) {
  const trimmed = line.trim()
  if (!trimmed.startsWith('|') || /^\|[\s:|-]+\|$/.test(trimmed)) continue
  const cells = trimmed.split('|').slice(1, -1).map((c) => stripMarkdown(c))
  if (!cells.length || /^(produto|ferramenta|etapa|fase|modalidade|perfil)$/i.test(cells[0])) continue
  const priceMatch = cells.join(' ').match(/R\$\s*[\d\.]+(?:,\d{2})?/)
  const note = cells.slice(1).find((c) => !/^R\$/.test(c) && !/^(ficha|ver ficha|ver na loja)$/i.test(c) && c.length >= 16) || ''
  tableRows.push({
    name: cells[0],
    tokens: tokenize(cells[0]),
    price: priceMatch ? formatShortPrice(priceMatch[0]) : '',
    note
  })
}

// Extract body images + match prices/notes
const products = []
const seenImg = new Set()
const lines = post.body.split(/\r?\n/)
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/!\[([^\]]*)\]\((\/assets\/img\/[^)\s]+)\)/)
  if (!m) continue
  const src = m[2]
  if (/\.svg(\?|$)/i.test(src) || seenImg.has(src)) continue
  if (!fs.existsSync(path.join(ROOT, src.replace(/^\//, '')))) continue
  seenImg.add(src)

  const rawAlt = m[1].replace(/\s+em fotografia oficial (?:de|da)\s+TheBiker\s+Shop.*$/i, '').trim()
  const label = rawAlt.length > 48
    ? rawAlt.replace(/^(?:Bicicleta|Ciclocomputador GPS|Sinalizador Traseiro|Sensor Cardíaco)\s+/i, '').trim().slice(0, 52)
    : rawAlt
  const tokens = tokenize(label)
  let best = null
  let bestScore = 0
  for (const row of tableRows) {
    let score = 0
    for (const tk of tokens) {
      if (row.tokens.includes(tk)) score += /^\d+$/.test(tk) ? 2 : 1
    }
    if (score > bestScore && score >= 2) {
      bestScore = score
      best = row
    }
  }
  const nextText = lines.slice(i + 1, i + 4).map((l) => l.trim()).find((l) => l && !l.startsWith('!') && !l.startsWith('#') && !l.startsWith('|')) || ''
  const nearPrice = nextText.match(/R\$\s*[\d\.]+(?:,\d{2})?/)
  const tag = (nearPrice ? formatShortPrice(nearPrice[0]) : '') || best?.price || String(products.length + 1).padStart(2, '0')
  const desc = truncateSentence(best?.note || nextText || 'Confira ficha técnica e preço atualizado no artigo.', 110)

  products.push({ tag: tag.slice(0, 14), label: label || 'Produto em destaque', desc, image: src })
  if (products.length >= 6) break
}

// Extract answer cards from direct_answer
const answerRaw = stripMarkdown(post.data.direct_answer || post.data.description || '')
let answerParts = answerRaw.split(/(?<=[.!?])\s+|\s*;\s*/).map((p) => p.trim().replace(/[.;]+$/, '')).filter((p) => p.length >= 16)
if (answerParts.length < 2) {
  answerParts = [answerRaw || 'Confira o passo a passo completo no guia.']
}
const defaultCardLabels = ['NA PRÁTICA', 'DESTAQUE', 'ATENÇÃO']
const answerItems = answerParts.slice(0, 3).map((part, idx) => {
  const clean = part.replace(/^(?:e|mas|ou|pois)\s+/i, '').trim()
  const desc = clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : part
  return {
    tag: String(idx + 1).padStart(2, '0'),
    label: defaultCardLabels[idx] || `PONTO 0${idx + 1}`,
    desc: truncateSentence(desc, 130)
  }
})

// Extract H2 headings
const headings = []
for (let i = 0; i < lines.length; i++) {
  const hm = lines[i].match(/^##\s+(.+)$/)
  if (!hm) continue
  const title = stripMarkdown(hm[1]).replace(/^\d+[\.\)\-–:]\s*/, '').trim()
  if (!title || /fontes|referências|perguntas frequentes|faq|ferramentas e próximos/i.test(title)) continue
  const nextLine = lines.slice(i + 1, i + 6).map((l) => l.trim()).find((l) => l && !l.startsWith('#') && !l.startsWith('!') && !l.startsWith('|') && !l.startsWith('>') && !/:\s*$/.test(l)) || ''
  headings.push({
    tag: String(headings.length + 1).padStart(2, '0'),
    label: title.slice(0, 62),
    desc: truncateSentence(nextLine || 'Confira todos os detalhes técnicos no guia completo.', 110)
  })
  if (headings.length >= 4) break
}

const backdrop = pickBrandBackdrop(post.data.category, post.data.tags)
const eyebrowBase = String(post.data.category || 'guia-tecnico').replace(/-/g, ' ').toUpperCase()
const slides = [
  {
    type: 'cover',
    eyebrow: `${eyebrowBase} • THEBIKER`,
    title: String(post.data.title || post.slug).toUpperCase(),
    meta: 'DADOS VERIFICADOS • THEBIKER BLOG',
    footer: 'DESLIZE →',
    image: backdrop,
    focus_x: 0.55
  },
  {
    type: 'list',
    eyebrow: 'RESUMO DO GUIA',
    title: 'O ESSENCIAL EM PONTOS-CHAVE',
    footer: products.length ? 'PRODUTOS EM DESTAQUE →' : 'O QUE VOCÊ VAI VER →',
    items: answerItems
  }
]

if (products.length > 0 && products.length <= 3) {
  slides.push({
    type: 'list',
    eyebrow: 'PRODUTOS EM DESTAQUE',
    title: 'ITENS CONFERIDOS NA THEBIKER SHOP',
    item_bg: 'light',
    footer: 'RESUMO COMPLETO →',
    items: products
  })
} else if (products.length > 3) {
  const mid = Math.ceil(products.length / 2)
  slides.push({
    type: 'list',
    eyebrow: 'PRODUTOS EM DESTAQUE • 1/2',
    title: 'ITENS CONFERIDOS NA THEBIKER SHOP',
    item_bg: 'light',
    footer: 'MAIS PRODUTOS →',
    items: products.slice(0, mid)
  })
  slides.push({
    type: 'list',
    eyebrow: 'PRODUTOS EM DESTAQUE • 2/2',
    title: 'ITENS CONFERIDOS NA THEBIKER SHOP',
    item_bg: 'light',
    footer: 'RESUMO COMPLETO →',
    items: products.slice(mid)
  })
}

if (headings.length) {
  slides.push({
    type: 'list',
    eyebrow: 'PONTOS PRINCIPAIS',
    title: 'O QUE VOCÊ VAI VER NO GUIA',
    footer: 'LEIA NO BLOG →',
    items: headings
  })
}

slides.push({
  type: 'cta',
  eyebrow: 'GUIA COMPLETO NO BLOG',
  title: 'ACESSE A ANÁLISE COMPLETA',
  body: 'Confira tabelas, fontes oficiais e links verificados diretamente no TheBiker Blog.',
  cta: 'BLOG.THEBIKER.COM.BR • LINK NA BIO',
  sub: 'Salve este post e mande no grupo do pedal.'
})

const captionLines = [
  `${post.data.title || post.slug} 🚴`,
  '',
  truncateSentence(answerRaw, 220),
  '',
  `💾 Salve este post para consultar depois`,
  `🔗 Leia o guia completo → blog.thebiker.com.br`,
  '',
  '#thebiker #ciclismo #ciclismodeestrada #mtb #ciclismobrasil'
]

const entryObj = {
  [post.slug]: {
    theme: 'carbon',
    footer_label: 'Guia Técnico TheBiker',
    backdrop,
    badge: `${eyebrowBase} • THEBIKER`,
    meta: 'DADOS VERIFICADOS • THEBIKER BLOG',
    caption: captionLines.join('\n') + '\n',
    slides
  }
}

const dumped = yaml.dump(entryObj, { lineWidth: 120, noRefs: true, quotingType: '"' })

if (shouldWrite) {
  const prefix = existingRaw && !existingRaw.endsWith('\n\n') ? (existingRaw.endsWith('\n') ? '\n' : '\n\n') : ''
  fs.writeFileSync(carouselsPath, existingRaw + prefix + dumped, 'utf8')
  process.stdout.write(`✓ Carrossel adicionado para "${post.slug}" em _data/carousels.yml (${slides.length} slides, ${products.length} produtos com foto). Revise o texto e rode: npm run test:carousels\n`)
} else {
  process.stdout.write(dumped)
}
