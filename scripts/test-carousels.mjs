import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import vm from 'node:vm'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import * as yaml from 'js-yaml'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const COVERAGE_CUTOFF_DATE = '2026-12-25'
const failures = []

function read(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8')
}

function expect(condition, message) {
  if (!condition) failures.push(message)
}

function parseFrontMatter(source) {
  const match = String(source || '').match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/)
  if (!match) return { data: {}, body: source }
  const data = yaml.load(match[1]) || {}
  return { data, body: match[2] }
}

function slugFromFilename(filename) {
  return filename.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '')
}

function dateFromPost(filename, data) {
  const raw = data.date
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10)
  }
  const str = String(raw || '').trim()
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10)
  const fm = filename.match(/^(\d{4}-\d{2}-\d{2})-/)
  return fm ? fm[1] : ''
}

// ---------------------------------------------------------------------------
// 1. Code integrity & cache-busting sync
// ---------------------------------------------------------------------------
for (const file of ['assets/js/post-share.js', 'assets/js/comparator.js']) {
  const result = spawnSync(process.execPath, ['--check', path.join(ROOT, file)], { encoding: 'utf8' })
  if (result.status !== 0) failures.push(`${file}: JavaScript inválido\n${result.stderr}`)
}

const postShareJs = read('assets/js/post-share.js')
const postShareHtml = read('_includes/post-share.html')
const comparatorJs = read('assets/js/comparator.js')

expect(
  /page\.image\s*\|\s*default:\s*page\.image_mobile/.test(postShareHtml),
  '_includes/post-share.html deve priorizar page.image (1600px) antes de page.image_mobile (800px)'
)

const htmlVersions = Array.from(postShareHtml.matchAll(/post-share\.js\?v=(\d+)/g)).map((m) => m[1])
const compVersions = Array.from(comparatorJs.matchAll(/post-share\.js\?v=(\d+)/g)).map((m) => m[1])
expect(htmlVersions.length >= 2, '_includes/post-share.html deve conter 2 referências versionadas a post-share.js?v=N')
expect(compVersions.length >= 1, 'assets/js/comparator.js deve conter referência versionada a post-share.js?v=N')
const allVersions = [...htmlVersions, ...compVersions]
const uniqueVersions = [...new Set(allVersions)]
expect(
  uniqueVersions.length === 1,
  `Versão de cache-busting dessincronizada para post-share.js: encontrado ${uniqueVersions.join(', ')}`
)

for (const marker of [
  'analyzeImageBackdrop',
  'trimBox',
  'drawCarbonBackdrop',
  'extractContentProducts',
  'buildAnswerCards',
  'uniformTagW',
  'topVigH'
]) {
  expect(
    postShareJs.includes(marker),
    `assets/js/post-share.js perdeu salvaguarda estrutural obrigatória: ${marker}`
  )
}
expect(
  !/var\s+tagBoxW\s*=\s*isPrice\s*\?\s*168\s*:\s*74/.test(postShareJs),
  'assets/js/post-share.js voltou a usar largura fixa 74px para tags sem preço'
)

// ---------------------------------------------------------------------------
// 2. Load published posts & strict validation of _data/carousels.yml
// ---------------------------------------------------------------------------
const postsDir = path.join(ROOT, '_posts')
const publishedPosts = []
const postBySlug = new Map()

for (const entry of fs.readdirSync(postsDir, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.md')) continue
  const full = path.join(postsDir, entry.name)
  const { data, body } = parseFrontMatter(fs.readFileSync(full, 'utf8'))
  if (data.published === false || data.status === 'draft') continue
  const slug = String(data.slug || slugFromFilename(entry.name)).trim()
  const date = dateFromPost(entry.name, data)
  const bodyImages = Array.from(body.matchAll(/!\[[^\]]*\]\((\/assets\/img\/[^)\s]+)\)/g))
    .map((m) => m[1])
    .filter((src) => !/\.svg(\?|$)/i.test(src))
  const post = { filename: entry.name, slug, date, data, body, bodyImages }
  publishedPosts.push(post)
  postBySlug.set(slug, post)
}

let carousels = null
try {
  carousels = yaml.load(read('_data/carousels.yml')) || {}
} catch (err) {
  failures.push(`_data/carousels.yml inválido: ${err.message}`)
  carousels = {}
}

expect(carousels && typeof carousels === 'object' && !Array.isArray(carousels), '_data/carousels.yml deve ser um objeto indexado por slug')

const carouselEntries = Object.entries(carousels || {})
let checkedImages = 0

for (const [slug, cfg] of carouselEntries) {
  const post = postBySlug.get(slug)
  expect(Boolean(post), `carousels.yml: slug "${slug}" não corresponde a nenhum post publicado em _posts/`)
  expect(cfg && typeof cfg === 'object', `carousels.yml[${slug}]: entrada inválida`)
  if (!cfg || typeof cfg !== 'object') continue

  const caption = String(cfg.caption || '').trim()
  expect(caption.length >= 40, `carousels.yml[${slug}]: caption ausente ou curta (< 40 caracteres)`)

  const slideList = Array.isArray(cfg.slides) ? cfg.slides : []
  expect(slideList.length >= 4, `carousels.yml[${slug}]: mínimo de 4 slides (encontrado ${slideList.length})`)
  if (slideList.length) {
    expect(slideList[0].type === 'cover', `carousels.yml[${slug}]: primeiro slide deve ter type "cover"`)
    expect(slideList[slideList.length - 1].type === 'cta', `carousels.yml[${slug}]: último slide deve ter type "cta"`)
  }

  const checkImagePath = (imgPath, ctxLabel) => {
    if (!imgPath) return
    checkedImages += 1
    const raw = String(imgPath).trim()
    expect(!/\.svg(\?|$)/i.test(raw), `${ctxLabel}: imagem SVG não permitida (${raw})`)
    const rel = raw.replace(/^\//, '').split('?')[0]
    expect(
      fs.existsSync(path.join(ROOT, rel)) && fs.statSync(path.join(ROOT, rel)).isFile(),
      `${ctxLabel}: imagem não encontrada no disco (${raw})`
    )
  }

  checkImagePath(cfg.backdrop, `carousels.yml[${slug}].backdrop`)

  let textSlidesCount = 0
  let hasProductPhotoSlide = false

  slideList.forEach((slide, idx) => {
    const sLabel = `carousels.yml[${slug}].slides[${idx}]`
    checkImagePath(slide.image, `${sLabel}.image`)

    if (slide.type === 'text') {
      textSlidesCount += 1
      const bodyLen = String(slide.body || '').trim().length
      expect(bodyLen <= 320, `${sLabel}: slide "text" excede 320 caracteres (${bodyLen})`)
    }

    if (slide.type === 'list') {
      const items = Array.isArray(slide.items) ? slide.items : []
      expect(items.length >= 1, `${sLabel}: slide "list" precisa ter ao menos 1 item`)
      let slideHasItemImg = false
      items.forEach((item, ii) => {
        const iLabel = `${sLabel}.items[${ii}]`
        expect(Boolean(String(item?.label || '').trim()), `${iLabel}: label obrigatório`)
        expect(Boolean(String(item?.desc || '').trim()), `${iLabel}: desc obrigatório`)
        expect(String(item?.tag || '').length <= 14, `${iLabel}: tag "${item?.tag}" excede 14 caracteres`)
        if (item?.image) {
          slideHasItemImg = true
          checkImagePath(item.image, `${iLabel}.image`)
        }
      })
      if (slideHasItemImg) hasProductPhotoSlide = true
    }
  })

  expect(textSlidesCount <= 1, `carousels.yml[${slug}]: máximo de 1 slide "text" permitido (encontrado ${textSlidesCount})`)

  if (post && post.bodyImages.length >= 2) {
    expect(
      hasProductPhotoSlide,
      `carousels.yml[${slug}]: post possui ${post.bodyImages.length} fotos de produtos no corpo, mas o carrossel não tem nenhum slide "list" com imagens reais dos produtos`
    )
  }
}

// ---------------------------------------------------------------------------
// 3. Mandatory curated carousel coverage for posts >= 2026-12-25
// ---------------------------------------------------------------------------
const recentPosts = publishedPosts.filter((p) => p.date >= COVERAGE_CUTOFF_DATE)
for (const post of recentPosts) {
  expect(
    Boolean(carousels && carousels[post.slug]),
    `Post publicado em ${post.date} (${post.slug}) não possui carrossel curado em _data/carousels.yml. Rode: npm run carousel:scaffold -- ${post.slug}`
  )
}

// ---------------------------------------------------------------------------
// 4. Sandbox regression test for automatic fallback (buildFallbackSlides)
// ---------------------------------------------------------------------------
function runFallbackSandboxTest() {
  const shareConfig = {
    title: 'Guia de Ciclocomputadores e Sensores Garmin',
    slug: 'guia-garmin-teste',
    url: 'https://blog.thebiker.com.br/guia-garmin-teste/',
    categoryLabel: 'Comparativos',
    readingTime: 6,
    directAnswer: 'O Edge MTB (R$ 4.799) foca trilhas; o Edge 550 (R$ 5.649) atende treinos compactos; e o Edge 1050 (R$ 7.149) lidera com tela touch.',
    image: '/assets/img/posts/metas-de-pedal-2027-planejamento/hero-1600.webp',
    logoLight: '/assets/img/brand/the-biker-blog-logo-light.png',
    baseUrl: ''
  }

  function makeEl(tagName, textContent, attrs = {}, children = []) {
    return {
      tagName: tagName.toUpperCase(),
      textContent,
      complete: true,
      naturalWidth: 900,
      nextElementSibling: null,
      previousElementSibling: null,
      getAttribute: (name) => (Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null),
      closest: (sel) => (tagName.toUpperCase() === 'IMG' && sel.includes('p') ? attrs._parent || null : null),
      querySelectorAll: (sel) => {
        if (sel === 'li') return children.filter((c) => c.tagName === 'LI')
        if (sel === 'tbody tr') return children.filter((c) => c.tagName === 'TR')
        if (sel === 'td') return children.filter((c) => c.tagName === 'TD')
        return []
      }
    }
  }

  const h2a = makeEl('H2', '1. Base científica e visão geral')
  const pA = makeEl('P', 'Guia objetivo com diretrizes para organizar o ano.')
  h2a.nextElementSibling = pA

  const h2b = makeEl('H2', '2. Tabela de modelos em estoque')
  const row1 = makeEl('TR', '', {}, [
    makeEl('TD', 'Garmin Edge 1050'),
    makeEl('TD', 'R$ 7.149,00'),
    makeEl('TD', 'Tela touch colorida, mapas e até 24 h')
  ])
  const row2 = makeEl('TR', '', {}, [
    makeEl('TD', 'Garmin HRM-200'),
    makeEl('TD', 'R$ 899,00'),
    makeEl('TD', 'FC e HRV, ANT+ e BLE, até 1 ano')
  ])
  const tableEl = makeEl('TABLE', '', {}, [row1, row2])
  h2b.nextElementSibling = tableEl

  const h2c = makeEl('H2', '3. Equipamentos recomendados')
  const pCIntro = makeEl('P', 'Confira os itens abaixo:')
  h2c.nextElementSibling = pCIntro

  const pImg1 = makeEl('P', '')
  const img1 = makeEl('IMG', '', {
    src: '/assets/img/posts/metas-de-pedal-2027-planejamento/garmin-edge-1050.webp',
    alt: 'Ciclocomputador GPS Garmin Edge 1050 em fotografia oficial de TheBiker Shop',
    _parent: pImg1
  })
  const pDesc1 = makeEl('P', 'Navegação ampla em tela colorida para estrada.')
  pImg1.nextElementSibling = pDesc1

  const pImg2 = makeEl('P', '')
  const img2 = makeEl('IMG', '', {
    src: '/assets/img/posts/garmin-edge-varia-e-hrm200-2026/garmin-hrm200.webp',
    alt: 'Sensor Cardíaco Garmin HRM-200 em fotografia oficial de TheBiker Shop',
    _parent: pImg2
  })
  const pDesc2 = makeEl('P', 'Cinta ajustável para controle das zonas cardíacas.')
  pImg2.nextElementSibling = pDesc2

  const postContent = {
    querySelectorAll: (sel) => {
      if (sel === 'table tbody tr') return [row1, row2]
      if (sel === 'img') return [img1, img2]
      return []
    }
  }

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    URL,
    Promise,
    navigator: {},
    document: {
      body: { appendChild: () => {}, classList: { add: () => {}, remove: () => {} } },
      getElementById: (id) => (id === 'thebiker-share-data' ? { textContent: JSON.stringify(shareConfig) } : null),
      querySelector: (sel) => (sel === '.post-content' ? postContent : null),
      querySelectorAll: (sel) => (sel === '.post-content h2' ? [h2a, h2b, h2c] : [])
    }
  }
  sandbox.window = sandbox

  vm.createContext(sandbox)
  vm.runInContext(postShareJs, sandbox, { filename: 'assets/js/post-share.js' })

  const helpers = sandbox.window.TheBikerShare && sandbox.window.TheBikerShare._testHelpers
  expect(Boolean(helpers && helpers.buildFallbackSlides), 'TheBikerShare._testHelpers.buildFallbackSlides não exposto')
  if (!helpers) return

  const slides = helpers.buildFallbackSlides()
  expect(Array.isArray(slides) && slides.length >= 4, `Fallback gerou slides insuficientes (${slides?.length || 0})`)
  expect(!slides.some((s) => s.type === 'text'), 'Fallback automático não deve gerar slides type "text" (texto corrido)')

  const productSlide = slides.find((s) => s.type === 'list' && Array.isArray(s.items) && s.items.some((it) => it.image))
  expect(Boolean(productSlide), 'Fallback automático não extraiu fotos dos produtos de .post-content')
  if (productSlide) {
    expect(productSlide.items.length === 2, `Fallback deveria extrair 2 produtos (encontrado ${productSlide.items.length})`)
    expect(productSlide.items[0].tag === 'R$ 7.149', `Preço do Edge 1050 incorreto no fallback: "${productSlide.items[0].tag}"`)
    expect(productSlide.items[1].tag === 'R$ 899', `Preço do HRM-200 incorreto no fallback: "${productSlide.items[1].tag}"`)
  }

  const summarySlide = slides.find((s) => s.title === 'O ESSENCIAL EM PONTOS-CHAVE')
  expect(Boolean(summarySlide && summarySlide.items.length === 3), 'Fallback deveria quebrar directAnswer em 3 cards estruturados')
  if (summarySlide) {
    summarySlide.items.forEach((it, idx) => {
      expect(/^[A-ZÀ-Ú]/.test(it.desc), `Card ${idx + 1} do resumo não começa com maiúscula: "${it.desc}"`)
      expect(!/^(?:e|mas|ou|pois)\s+/i.test(it.desc), `Card ${idx + 1} do resumo começa com conjunção solta: "${it.desc}"`)
    })
  }

  const pointsSlide = slides.find((s) => s.title === 'O QUE VOCÊ VAI VER NO GUIA')
  expect(Boolean(pointsSlide), 'Fallback não gerou slide de pontos principais a partir dos H2')
  if (pointsSlide) {
    pointsSlide.items.forEach((it, idx) => {
      expect(!/^\d+[\.\)]\s*/.test(it.label), `Item ${idx + 1} de PONTOS PRINCIPAIS manteve numeração duplicada: "${it.label}"`)
      expect(!/:\s*$/.test(it.desc), `Item ${idx + 1} de PONTOS PRINCIPAIS termina com ":" pendurado: "${it.desc}"`)
    })
  }
}

runFallbackSandboxTest()

if (failures.length) {
  process.stderr.write(`Falhas na validação de carrosséis (${failures.length}):\n- ${failures.join('\n- ')}\n`)
  process.exit(1)
}

process.stdout.write(
  `✓ Carrosséis validados: ${carouselEntries.length} curados, ${checkedImages} imagens verificadas, ` +
  `${recentPosts.length}/${recentPosts.length} posts >= ${COVERAGE_CUTOFF_DATE} cobertos, fallback automático e cache-busting (v=${uniqueVersions[0]}) OK.\n`
)
