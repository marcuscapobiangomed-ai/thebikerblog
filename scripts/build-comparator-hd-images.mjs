#!/usr/bin/env node
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const sharp = require('../bot/node_modules/sharp')

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const catalogPath = path.join(root, '_data/catalog-public.json')
const outDir = path.join(root, 'assets/img/products/comparator-hd')

const TARGET_W = 2048
const TARGET_H = 1280
const SAFE_W = 1840
const SAFE_H = 1120

// Fontes oficiais nativas >= 2K com pose lateral direita, cor e enquadramento equivalentes
const NATIVE_2K_SOURCES = {
  'oggi-cattura-pro-2025.webp': 'https://oggibikes.com.br/wp-content/uploads/2025/08/Cattura-S1000-1-1.png'
}

async function fetchBuffer(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' }
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} ao baixar ${url}`)
  return Buffer.from(await res.arrayBuffer())
}

async function buildFromNative2k(buffer, outPath) {
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  // Remove sombra semitransparente do chão para o recorte alpha ficar limpo
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 155) data[i] = 0
  }
  const clean = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()
  const trimmed = await sharp(clean).trim({ threshold: 10 }).toBuffer()
  const fitted = await sharp(trimmed).resize(1736, null, { fit: 'inside', kernel: 'lanczos3' }).toBuffer()
  const fRaw = await sharp(fitted).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  let minX = fRaw.info.width; let maxX = 0; let maxY = 0
  for (let y = 0; y < fRaw.info.height; y++) {
    for (let x = 0; x < fRaw.info.width; x++) {
      if (fRaw.data[(y * fRaw.info.width + x) * 4 + 3] > 180) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }
  const scaleFactor = 1734 / (maxX - minX)
  const scaled = await sharp(fitted).resize(Math.round(fRaw.info.width * scaleFactor), null, { fit: 'inside', kernel: 'lanczos3' }).toBuffer()
  const sRaw = await sharp(scaled).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  let sMinX = sRaw.info.width; let sMaxX = 0; let sMaxY = 0
  for (let y = 0; y < sRaw.info.height; y++) {
    for (let x = 0; x < sRaw.info.width; x++) {
      if (sRaw.data[(y * sRaw.info.width + x) * 4 + 3] > 180) {
        if (x < sMinX) sMinX = x
        if (x > sMaxX) sMaxX = x
        if (y > sMaxY) sMaxY = y
      }
    }
  }
  const padLeft = Math.max(0, 1024 - Math.round((sMinX + sMaxX) / 2))
  const padTop = Math.max(0, 1148 - sMaxY)

  await sharp({ create: { width: TARGET_W, height: TARGET_H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: scaled, left: padLeft, top: padTop }])
    .sharpen({ sigma: 0.65, m1: 0.6, m2: 1.5 })
    .webp({ quality: 94, alphaQuality: 100, effort: 5, smartSubsample: true })
    .toFile(outPath)
}

async function buildFromLocalBase(srcPath, outPath) {
  const meta = await sharp(srcPath).metadata()
  const hasAlpha = Boolean(meta.hasAlpha)
  const pipeline = sharp(srcPath)
  if (hasAlpha) pipeline.ensureAlpha()

  await pipeline
    .resize(TARGET_W, TARGET_H, {
      fit: 'contain',
      background: hasAlpha ? { r: 0, g: 0, b: 0, alpha: 0 } : { r: 242, g: 242, b: 237, alpha: 1 },
      kernel: 'lanczos3'
    })
    .sharpen({ sigma: 0.85, m1: 0.8, m2: 2.0 })
    .webp({ quality: 94, alphaQuality: 100, effort: 5, smartSubsample: true })
    .toFile(outPath)
}

async function main() {
  const catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'))
  await fs.mkdir(outDir, { recursive: true })

  const seen = new Set()
  let nativeCount = 0
  let upscaledCount = 0

  for (const bike of catalog.bikes) {
    if (!bike.image || !bike.image.startsWith('/assets/img/products/comparator/')) continue
    const fileName = path.basename(bike.image)
    if (seen.has(fileName)) continue
    seen.add(fileName)

    const srcPath = path.join(root, bike.image.replace(/^\//, ''))
    const outPath = path.join(outDir, fileName)

    if (NATIVE_2K_SOURCES[fileName]) {
      try {
        const buf = await fetchBuffer(NATIVE_2K_SOURCES[fileName])
        await buildFromNative2k(buf, outPath)
        nativeCount += 1
        console.log(`✓ [2K NATIVO] ${fileName}`)
        continue
      } catch (err) {
        console.warn(`! Fallback local para ${fileName}: ${err.message}`)
      }
    }

    await buildFromLocalBase(srcPath, outPath)
    upscaledCount += 1
    console.log(`✓ [2K LANCZOS3] ${fileName}`)
  }

  console.log(`\nConcluído: ${seen.size} imagens 2K (${TARGET_W}x${TARGET_H}) — ${nativeCount} nativa(s), ${upscaledCount} ampliada(s) em ${path.relative(root, outDir)}`)
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
