#!/usr/bin/env node
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const catalogPath = path.join(root, '_data/catalog-public.json')
const bikesDir = path.join(root, '_data/products/bikes')

function decodeEntities(text) {
  return String(text || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
}

function cleanVal(value) {
  return String(value || '')
    .replace(/^[-•*▪︎·\s:;,]+/, '')
    .replace(/[\s:;,]+$/, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*(?:que\s+|combinando\s+|garantindo\s+|ideal\s+|facilitando\s+|oferecendo\s+|com\s+foco\s+|para\s+maior\s+|para\s+efici[eê]ncia\s+|proporcionando\s+)[\s\S]*$/i, '')
    .replace(/\s*;\s*[\s\S]*$/, '')
    .replace(/\.$/, '')
    .trim()
}

function isUsableValue(val) {
  if (!val) return false
  const v = val.trim()
  if (v.length < 4 || v.length > 105) return false
  if (/^(?:ver tudo|abraçadeira|fita de guidão|reparo|tacos|bolsa|canotes|canote retrátil|pedais)$/i.test(v)) return false
  if (/^(?:permite|design\s+aerodin|oferece|garante|proporciona|ideal\s+para|componentes?\s+syncros$)/i.test(v)) return false
  if (/n[aã]o\s+(?:informad|confirmad|dispon)|https?:\/\/|javascript:|<|>|\{|\}/i.test(v)) return false
  if (/\b(?:a|de|e|em|para|com|o|os|as|do|da)$/i.test(v)) return false
  return true
}

function extractDescriptionChunk(html) {
  const m = html.match(/<div[^>]*class=["'][^"']*(?:product-description|js-product-description|user-content)[^"']*["'][^>]*>([\s\S]*?)(?:<\/section>|<div[^>]*id=["']reviews["']|<div[^>]*class=["'][^"']*(?:product-share|js-product-payments|social-share|related-products|section-featured))/i)
    || html.match(/itemprop=["']description["'][^>]*>([\s\S]*?)<\/section>/i)
  return m ? m[1] : html.slice(0, 120000)
}

function extractTablePairs(chunk) {
  const pairs = []
  const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi
  let rm
  while ((rm = rowRe.exec(chunk))) {
    const cells = [...rm[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)]
      .map(c => decodeEntities(c[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
      .filter(Boolean)
    if (cells.length >= 2) pairs.push([cells[0], cells[1]])
  }
  return pairs
}

function extractTextLines(chunk) {
  const stripped = chunk
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>|<\/p>|<\/li>|<\/tr>|<\/h[1-6]>|<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
  return decodeEntities(stripped)
    .split('\n')
    .map(l => l.replace(/\s+/g, ' ').trim())
    .filter(l => l.length > 4)
}

function extractSpecs(chunk) {
  let handlebar = null
  let stem = null
  let saddle = null
  let seatpost = null

  const applyKV = (rawKey, rawVal) => {
    const key = rawKey.toLowerCase().trim()
    const val = cleanVal(rawVal)
    if (!isUsableValue(val)) return
    if (!handlebar && /\b(?:guid[aã]o|guiador|handlebar)\b/.test(key) && !/largura|ângulo|angulo|drop|reach|fita|suporte/.test(key)) {
      handlebar = val
    } else if (!stem && /\b(?:mesa|avan[cç]o|suporte de guid[aã]o|stem)\b/.test(key) && !/ângulo|angulo|comprimento/.test(key)) {
      stem = val
    } else if (!saddle && /\b(?:selim|saddle)\b/.test(key) && !/canote|tija|espig[aã]o|abraçadeira|bolsa/.test(key)) {
      saddle = val
    } else if (!seatpost && /\b(?:canote|tija|espig[aã]o|seatpost)\b/.test(key) && !/abraçadeira|curso|diâmetro|diametro/.test(key)) {
      seatpost = val
    }
  }

  // 1. HTML tables (highest quality)
  for (const [k, v] of extractTablePairs(chunk)) applyKV(k, v)

  // 2. Plain text lines / bullets
  const lines = extractTextLines(chunk)
  for (const raw of lines) {
    if (/ver tudo em|abraçadeira de canote|fita de guidão|bolsa de selim|reparo para pedal|tacos de pedal|acompanham refletores/i.test(raw)) continue
    const line = raw.replace(/^[-•*▪︎·\s]+/, '').trim()

    const kv = line.match(/^([^:]{3,42}):\s*(.{4,140})$/)
    if (kv) {
      applyKV(kv[1], kv[2])
      if (/\bcockpit\b/i.test(kv[1]) && !handlebar) {
        const v = cleanVal(kv[2])
        if (isUsableValue(v)) handlebar = v
      }
    }

    // Specific known prose patterns on TheBiker Shop
    if (!handlebar && !stem && /componentes\s+syncros\s*:\s*guid[aã]o/i.test(line)) {
      handlebar = 'Syncros (guidão e mesa)'
    }
    if (!seatpost) {
      const dm = line.match(/\bcanote\s+(?:de\s+selim\s+)?(syncros\s+duncan(?:\s+dropper)?(?:\s+[^\.,;]{0,35})?|retr[aá]til\s+(?:xfusion|syncros|rockshox)(?:\s+[^\.,;]{0,35})?|syncros\s+sp-[a-z0-9-]+|rockshox\s+reverb\s+axs(?:\s+[^\.,;]{0,20})?)/i)
      if (dm) {
        const v = cleanVal(dm[1])
        if (isUsableValue(v)) seatpost = v
      }
    }
    if (!saddle) {
      const sm = line.match(/\bselim\s+((?:syncros|selle\s+italia|prologo|fizik|wtb|velo)\s+[a-z0-9][^\.,;]{2,55}|belcarra\s+regular\s+\d(?:\.\d)?|tofino\s+[a-z0-9\s\.]{2,30}|celista\s+[a-z0-9\s\.,-]{2,35})/i)
      if (sm) {
        const v = cleanVal(sm[1])
        if (isUsableValue(v)) saddle = v
      }
    }
    if (!handlebar) {
      const hm = line.match(/\bguid[aã]o\s+((?:syncros|race\s*face|ritchey|fsa)\s+[^\.,;]{2,50})/i)
      if (hm) {
        const v = cleanVal(hm[1])
        if (isUsableValue(v)) handlebar = v
      }
    }
    if (!handlebar) {
      const hCombo = line.match(/\bguid[aã]o\s+e\s+(?:suporte de guid[aã]o|mesa|avan[cç]o)\s+(?:em\s+alum[ií]nio\s+)?((?:race\s*face|syncros|ritchey|fsa)\s*[a-z0-9\s-]{0,30})/i)
      if (hCombo) {
        const v = cleanVal(hCombo[1])
        if (isUsableValue(v)) handlebar = v
      }
    }
    const comboTija = line.match(/(?:tija|canote)\s+e\s+(?:guiador|guid[aã]o)\s+(syncros(?:\s+em\s+carbono)?)/i)
    if (comboTija) {
      if (!handlebar) handlebar = cleanVal(comboTija[1])
      if (!seatpost) seatpost = cleanVal(comboTija[1])
    }
    if (!seatpost && !handlebar) {
      const spm = line.match(/\bcanote\s+(?:de\s+selim\s+)?(syncros\s+duncan\s+sl\s+aero\s+cft)/i)
      if (spm) seatpost = cleanVal(spm[1])
    }
    if (!handlebar && /combinação de guidão\s+(creston\s+1\.0\s+aero)\s+e\s+mesa\s+(foil\s+1\.5)/i.test(line)) {
      const fm = line.match(/combinação de guidão\s+(creston\s+1\.0\s+aero)\s+e\s+mesa\s+(foil\s+1\.5)/i)
      handlebar = `Syncros ${fm[1]}`
      if (!stem) stem = `Syncros ${fm[2]}`
    }
  }

  // Final cleanup
  const norm = v => (v && isUsableValue(v)) ? v : null
  return {
    handlebar: norm(handlebar),
    stem: norm(stem),
    saddle: norm(saddle),
    seatpost: norm(seatpost)
  }
}

async function main() {
  const catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'))
  let withCockpit = 0
  let withSaddle = 0
  let updated = 0

  for (const bike of catalog.bikes) {
    if (!bike.storeProductUrl) continue
    try {
      const res = await fetch(bike.storeProductUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' }
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const html = await res.text()
      const chunk = extractDescriptionChunk(html)
      const found = extractSpecs(chunk)
      const bikePath = path.join(bikesDir, `${bike.id}.json`)
      const record = JSON.parse(await fs.readFile(bikePath, 'utf8'))

      delete record.cockpit
      delete record.saddle
      let dirty = false
      if (found.handlebar || found.stem) {
        withCockpit += 1
        record.cockpit = {
          ...(found.handlebar ? { handlebar: found.handlebar } : {}),
          ...(found.stem ? { stem: found.stem } : {})
        }
        dirty = true
      }
      if (found.saddle || found.seatpost) {
        withSaddle += 1
        record.saddle = {
          ...(found.saddle ? { model: found.saddle } : {}),
          ...(found.seatpost ? { seatpost: found.seatpost } : {})
        }
        dirty = true
      }
      await fs.writeFile(bikePath, `${JSON.stringify(record, null, 2)}\n`, 'utf8')
      if (dirty) updated += 1
      console.log(`${dirty ? '✓' : '·'} ${bike.brand} ${bike.model} | H=${found.handlebar || '-'} | S=${found.stem || '-'} | Selim=${found.saddle || '-'} | Canote=${found.seatpost || '-'}`)
    } catch (err) {
      console.warn(`! ${bike.id}: ${err.message}`)
    }
  }
  console.log(`\nResumo: ${updated}/${catalog.bikes.length} atualizadas | Cockpit: ${withCockpit}/${catalog.bikes.length} | Selim/Canote: ${withSaddle}/${catalog.bikes.length}`)
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
