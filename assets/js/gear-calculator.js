;(function() {
  'use strict'

  const CASSETTE_PRESETS = {
    '11-30': '11,12,13,14,15,16,17,19,21,24,27,30',
    '11-34': '11,12,13,14,15,17,19,21,24,27,30,34',
    '11-36': '11,12,13,14,15,17,19,21,24,28,32,36',
    '10-51': '10,12,14,16,18,21,24,28,33,39,45,51',
    '10-52': '10,12,14,16,18,21,24,28,32,36,42,52'
  }

  function showPrefillNote(formEl, bikeName) {
    if (!formEl || !bikeName) return
    const existing = formEl.querySelector('.calculator-prefill-note')
    if (existing) existing.remove()
    const note = document.createElement('p')
    note.className = 'calculator-prefill-note'
    note.setAttribute('role', 'status')
    note.textContent = `Configuração pré-carregada do comparador: ${bikeName.slice(0, 60)}`
    formEl.insertBefore(note, formEl.firstChild)
  }

  document.addEventListener('DOMContentLoaded', function() {
    const btn = document.getElementById('calc-gear-btn')
    if (!btn || !window.TheBikerBlogCalculators) return
    const resultDiv = document.getElementById('calc-gear-result')
    const resultsEl = document.getElementById('gear-results')
    const speedTableEl = document.getElementById('gear-speed-table')
    const errorEl = document.getElementById('gear-error')
    const formEl = btn.closest('.calculator-form')

    function showError(message) {
      errorEl.textContent = message
      errorEl.hidden = false
    }

    function calculate(shouldFocus) {
      errorEl.hidden = true
      try {
        const result = window.TheBikerBlogCalculators.calculateGears({
          chainrings: document.getElementById('gear-chainring1').value,
          cassette: document.getElementById('gear-cassette').value,
          wheelDiameter: document.getElementById('gear-wheel').value,
          tireWidth: document.getElementById('gear-tire').value,
          cadence: document.getElementById('gear-cadence').value,
        })
        const high = result.highest
        const low = result.lowest
        resultsEl.classList.remove('calculator-empty-state')
        resultsEl.innerHTML = `<div class="calculator-table-scroll"><table class="gear-results-table">
          <thead><tr><th scope="col">Relação</th><th scope="col">Valor</th></tr></thead>
          <tbody>
            <tr><td>Relação mínima</td><td><strong>${low.ratio.toFixed(2)}</strong> (${low.chainring}×${low.cog})</td></tr>
            <tr><td>Relação máxima</td><td><strong>${high.ratio.toFixed(2)}</strong> (${high.chainring}×${high.cog})</td></tr>
            <tr><td>Desenvolvimento mínimo</td><td>${low.development.toFixed(2)} m</td></tr>
            <tr><td>Desenvolvimento máximo</td><td>${high.development.toFixed(2)} m</td></tr>
            <tr><td>Velocidade a ${result.cadence} rpm (mín.)</td><td>${low.speed.toFixed(1)} km/h</td></tr>
            <tr><td>Velocidade a ${result.cadence} rpm (máx.)</td><td>${high.speed.toFixed(1)} km/h</td></tr>
          </tbody>
        </table></div>`

        const rows = result.ratios.map(r => `<tr><td>${r.chainring}</td><td>${r.cog}</td><td>${r.ratio.toFixed(2)}</td><td>${r.development.toFixed(2)} m</td><td>${r.speed.toFixed(1)} km/h</td></tr>`).join('')
        speedTableEl.innerHTML = `<h4>Velocidade por relação (${result.cadence} rpm)</h4><p class="table-scroll-hint">Deslize horizontalmente para consultar todas as colunas.</p><div class="calculator-table-scroll"><table class="gear-speed-table">
          <thead><tr><th scope="col">Coroa</th><th scope="col">Cassete</th><th scope="col">Relação</th><th scope="col">Desenvolvimento</th><th scope="col">km/h</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>`
        if (shouldFocus) resultDiv.focus()
        if (window.TheBikerBlog && typeof window.TheBikerBlog.track === 'function') {
          window.TheBikerBlog.track('tool', 'gear_calculator_complete', null, null, { combinations: result.ratios.length })
        }
      } catch (error) {
        showError(error.message)
      }
    }

    btn.addEventListener('click', function() { calculate(true) })

    const params = new URLSearchParams(window.location.search)
    let hasPrefill = false
    const rawRings = params.get('coroas')
    if (rawRings) {
      const cleaned = rawRings.split(',').map(v => Number(v.trim())).filter(n => Number.isFinite(n) && n >= 20 && n <= 70).slice(0, 3)
      if (cleaned.length) {
        document.getElementById('gear-chainring1').value = cleaned.join(',')
        hasPrefill = true
      }
    }
    const rawCassette = params.get('cassete')
    if (rawCassette) {
      const key = rawCassette.trim()
      if (CASSETTE_PRESETS[key]) {
        document.getElementById('gear-cassette').value = CASSETTE_PRESETS[key]
        hasPrefill = true
      } else {
        const cogs = key.split(',').map(v => Number(v.trim())).filter(n => Number.isFinite(n) && n >= 9 && n <= 60).slice(0, 18)
        if (cogs.length >= 2) {
          document.getElementById('gear-cassette').value = cogs.join(',')
          hasPrefill = true
        }
      }
    }
    const rawTire = Number(params.get('pneu'))
    if (params.get('pneu') && Number.isFinite(rawTire) && rawTire >= 18 && rawTire <= 80) {
      document.getElementById('gear-tire').value = String(Math.round(rawTire))
      hasPrefill = true
    }
    const rawWheel = params.get('roda')
    if (rawWheel === '622' || rawWheel === '584') {
      document.getElementById('gear-wheel').value = rawWheel
      hasPrefill = true
    }
    const bikeName = (params.get('bike') || '').trim()
    if (hasPrefill) {
      if (bikeName) showPrefillNote(formEl, bikeName)
      calculate(false)
    }
  })
})()
