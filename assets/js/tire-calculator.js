;(function() {
  'use strict'

  const VALID_TERRAINS = ['road-smooth', 'road-rough', 'gravel', 'trail']
  const VALID_SETUPS = ['tubeless', 'tpu', 'tube']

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
    const btn = document.getElementById('calc-tire-btn')
    if (!btn || !window.TheBikerBlogCalculators) return
    const resultDiv = document.getElementById('calc-tire-result')
    const resultsEl = document.getElementById('tire-results')
    const errorEl = document.getElementById('tire-error')
    const formEl = btn.closest('.calculator-form')

    function showError(message) {
      errorEl.textContent = message
      errorEl.hidden = false
    }

    function calculate(shouldFocus) {
      errorEl.hidden = true
      try {
        const result = window.TheBikerBlogCalculators.calculateTirePressure({
          riderKg: document.getElementById('tire-rider').value,
          bikeKg: document.getElementById('tire-bike').value,
          tireWidth: document.getElementById('tire-width').value,
          terrain: document.getElementById('tire-terrain').value,
          setup: document.getElementById('tire-setup').value,
          wet: document.getElementById('tire-wet').checked,
        })
        resultsEl.classList.remove('calculator-empty-state')
        resultsEl.innerHTML = `<div class="calculator-table-scroll"><table class="gear-results-table">
          <thead><tr><th scope="col">Roda</th><th scope="col">PSI</th><th scope="col">Bar</th></tr></thead>
          <tbody>
            <tr><td>Dianteira</td><td><strong>${result.front.psi}</strong></td><td>${result.front.bar.toFixed(1)}</td></tr>
            <tr><td>Traseira</td><td><strong>${result.rear.psi}</strong></td><td>${result.rear.bar.toFixed(1)}</td></tr>
          </tbody>
        </table></div>
        <p>Peso total considerado: ${result.systemKg} kg. Terreno: ${result.terrainLabel}. Montagem: ${result.setupLabel}.</p>`
        if (shouldFocus) resultDiv.focus()
        if (window.TheBikerBlog && typeof window.TheBikerBlog.track === 'function') {
          window.TheBikerBlog.track('tool', 'tire_calculator_complete', null, null, { terrain: document.getElementById('tire-terrain').value })
        }
      } catch (error) {
        showError(error.message)
      }
    }

    btn.addEventListener('click', function() { calculate(true) })

    const params = new URLSearchParams(window.location.search)
    let hasPrefill = false
    const rawWidth = Number(params.get('largura'))
    if (params.get('largura') && Number.isFinite(rawWidth)) {
      const clamped = Math.max(23, Math.min(70, Math.round(rawWidth)))
      document.getElementById('tire-width').value = String(clamped)
      hasPrefill = true
    }
    const rawTerrain = params.get('terreno')
    if (rawTerrain && VALID_TERRAINS.includes(rawTerrain)) {
      document.getElementById('tire-terrain').value = rawTerrain
      hasPrefill = true
    }
    const rawSetup = params.get('montagem')
    if (rawSetup && VALID_SETUPS.includes(rawSetup)) {
      document.getElementById('tire-setup').value = rawSetup
      hasPrefill = true
    }
    const rawBikeKg = Number(params.get('pesoBike'))
    if (params.get('pesoBike') && Number.isFinite(rawBikeKg)) {
      const clampedKg = Math.max(5, Math.min(35, rawBikeKg))
      document.getElementById('tire-bike').value = String(clampedKg)
      hasPrefill = true
    }
    const rawRiderKg = Number(params.get('pesoCiclista'))
    if (params.get('pesoCiclista') && Number.isFinite(rawRiderKg)) {
      const clampedRider = Math.max(35, Math.min(160, rawRiderKg))
      document.getElementById('tire-rider').value = String(clampedRider)
      hasPrefill = true
    }
    const rawWet = (params.get('molhado') || '').toLowerCase()
    if (rawWet === '1' || rawWet === 'true') {
      document.getElementById('tire-wet').checked = true
      hasPrefill = true
    }
    const bikeName = (params.get('bike') || '').trim()
    if (hasPrefill) {
      if (bikeName) showPrefillNote(formEl, bikeName)
      calculate(false)
    }
  })
})()
