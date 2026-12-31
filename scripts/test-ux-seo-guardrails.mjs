import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const failures = []

function read(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8')
}

function expect(condition, message) {
  if (!condition) failures.push(message)
}

// 1. Sintaxe JS de assets/js/comparator.js
const syntax = spawnSync(process.execPath, ['--check', path.join(ROOT, 'assets/js/comparator.js')], { encoding: 'utf8' })
expect(syntax.status === 0, `assets/js/comparator.js inválido:\n${syntax.stderr || ''}`)

// 2. UX anti-dead-click em /comparar/ (estado vazio acionável + tooltips com mutação DOM)
const comparatorJs = read('assets/js/comparator.js')
expect(comparatorJs.includes('data-clear-filters'), 'comparator.js deve oferecer botão [data-clear-filters] no estado vazio')
expect(comparatorJs.includes('data-empty-category'), 'comparator.js deve oferecer atalhos [data-empty-category] no estado vazio')
expect(comparatorJs.includes('catalog-empty-state'), 'comparator.js deve usar container .catalog-empty-state acionável')
expect(!comparatorJs.includes("catalogEl.innerHTML = '<p class=\"catalog-no-results\">"), 'comparator.js não pode voltar ao estado vazio sem ação')
expect(comparatorJs.includes('data-tip-trigger'), 'comparator.js deve vincular triggers [data-tip-trigger] aos tooltips de glossário')
expect(comparatorJs.includes('aria-expanded'), 'comparator.js deve atualizar aria-expanded nos tooltips de glossário')
expect(comparatorJs.includes("container.addEventListener('toggle'"), 'comparator.js deve sincronizar evento toggle nos popovers')
expect(comparatorJs.includes('is-fallback-open'), 'comparator.js deve manter fallback JS para navegadores sem Popover API')

// 3. CSS hit target mínimo acessível (>= 28px) e estilos do estado vazio
const styleCss = read('assets/css/style.css')
const tipBtnBlock = styleCss.match(/\.comparator-studio\s+\.spec-tip-btn\s*\{([\s\S]*?)\}/)?.[1] || ''
const widthPx = Number(tipBtnBlock.match(/(?:min-width|width):\s*(\d+)px/)?.[1] || 0)
const heightPx = Number(tipBtnBlock.match(/(?:min-height|height):\s*(\d+)px/)?.[1] || 0)
expect(widthPx >= 28 && heightPx >= 28, `.spec-tip-btn deve ter hit target >= 28x28px (atual: ${widthPx}x${heightPx})`)
expect(styleCss.includes('.catalog-empty-state'), 'style.css deve estilizar .catalog-empty-state')

// 4. Malha interna anti-órfão para os 10 duelos estáticos /comparar/<duelo>/
for (const file of ['_layouts/product/bike.html', 'bikes.html', 'llms.txt']) {
  const txt = read(file)
  expect(txt.includes('comparison-duels'), `${file} deve referenciar dinamicamente site.data["comparison-duels"]`)
  expect(txt.includes('/comparar/'), `${file} deve linkar para páginas canônicas /comparar/<slug>/`)
}

// 5. Integridade das páginas estáticas de duelos (existência + título <= 54c => <= 70c com sufixo)
const duelsData = JSON.parse(read('_data/comparison-duels.json'))
for (const duel of duelsData.duels || []) {
  const rel = path.join('comparar', duel.slug, 'index.html')
  expect(fs.existsSync(path.join(ROOT, rel)), `Página estática ausente para duelo: ${rel}`)
  if (fs.existsSync(path.join(ROOT, rel))) {
    const content = read(rel)
    const title = content.match(/^title:\s*"([^"]*)"/m)?.[1] || ''
    expect(title.length > 0 && title.length <= 54, `${rel}: title "${title}" (${title.length}c) deve ter <= 54c para caber em 70c com sufixo`)
  }
}

// 6. Higiene de tráfego interno (opt-out Clarity/GA4)
const privacyJs = read('assets/js/privacy-consent.js')
expect(privacyJs.includes('internal_traffic'), 'privacy-consent.js deve suportar ?internal_traffic=1')
expect(privacyJs.includes('thebikerblog_exclude_analytics'), 'privacy-consent.js deve persistir thebikerblog_exclude_analytics')

if (failures.length > 0) {
  console.error(`Falhas nos guardrails de UX/SEO (${failures.length}):`)
  failures.forEach((f) => console.error(`- ${f}`))
  process.exit(1)
}

console.log(`✓ Guardrails UX/SEO validados: comparator anti-dead-click, hit target ${widthPx}×${heightPx}px, ${(duelsData.duels || []).length} duelos conectados e internal_traffic OK.`)
