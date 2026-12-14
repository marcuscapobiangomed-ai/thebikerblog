;(function() {
  'use strict'

  document.addEventListener('DOMContentLoaded', function() {
    const btn = document.getElementById('calc-tire-btn')
    if (!btn || !window.TheBikerBlogCalculators) return
    const resultDiv = document.getElementById('calc-tire-result')
    const resultsEl = document.getElementById('tire-results')
    const errorEl = document.getElementById('tire-error')

    function showError(message) {
      errorEl.textContent = message
      errorEl.hidden = false
    }

    btn.addEventListener('click', function() {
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
        resultDiv.focus()
        if (window.TheBikerBlog && typeof window.TheBikerBlog.track === 'function') {
          window.TheBikerBlog.track('tool', 'tire_calculator_complete', null, null, { terrain: document.getElementById('tire-terrain').value })
        }
      } catch (error) {
        showError(error.message)
      }
    })
  })
})()
