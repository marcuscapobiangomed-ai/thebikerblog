---
---
;(function () {
  'use strict'

  var root = document.querySelector('[data-hero-carousel]')
  if (!root) return

  var slides = Array.prototype.slice.call(root.querySelectorAll('[data-slide]'))
  if (slides.length < 2) return

  var dots = Array.prototype.slice.call(root.querySelectorAll('[data-carousel-dot]'))
  var prevBtn = root.querySelector('[data-carousel-prev]')
  var nextBtn = root.querySelector('[data-carousel-next]')
  var pauseBtn = root.querySelector('[data-carousel-pause]')
  var reducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
  var AUTOPLAY_MS = 8000

  var index = 0
  var timer = null
  var userPaused = false
  var hovering = false
  var focused = false
  var pageHidden = document.hidden

  function setSlide(nextIndex) {
    index = (nextIndex + slides.length) % slides.length
    slides.forEach(function (slide, i) {
      var active = i === index
      slide.classList.toggle('is-active', active)
      slide.setAttribute('aria-hidden', String(!active))
    })
    dots.forEach(function (dot, i) {
      var active = i === index
      dot.classList.toggle('is-active', active)
      if (active) dot.setAttribute('aria-current', 'true')
      else dot.removeAttribute('aria-current')
    })
  }

  function canAutoplay() {
    return !userPaused && !hovering && !focused && !pageHidden && !(reducedQuery && reducedQuery.matches)
  }

  function stopTimer() {
    if (timer) {
      window.clearInterval(timer)
      timer = null
    }
  }

  function startTimer() {
    stopTimer()
    if (!canAutoplay()) return
    timer = window.setInterval(function () { setSlide(index + 1) }, AUTOPLAY_MS)
  }

  function updatePauseButton() {
    if (!pauseBtn) return
    var reduced = Boolean(reducedQuery && reducedQuery.matches)
    pauseBtn.hidden = reduced
    pauseBtn.setAttribute('aria-label', userPaused ? 'Retomar destaque automático' : 'Pausar destaque automático')
    pauseBtn.innerHTML = userPaused
      ? '<i class="bi bi-play-fill" aria-hidden="true"></i>'
      : '<i class="bi bi-pause-fill" aria-hidden="true"></i>'
  }

  function goTo(nextIndex) {
    setSlide(nextIndex)
    startTimer()
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { goTo(index - 1) })
  if (nextBtn) nextBtn.addEventListener('click', function () { goTo(index + 1) })

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      goTo(Number(dot.getAttribute('data-carousel-dot')) || 0)
    })
  })

  if (pauseBtn) {
    pauseBtn.addEventListener('click', function () {
      userPaused = !userPaused
      updatePauseButton()
      startTimer()
    })
  }

  root.addEventListener('keydown', function (event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    if (!event.target.closest || !event.target.closest('.brand-carousel-controls')) return
    event.preventDefault()
    goTo(event.key === 'ArrowLeft' ? index - 1 : index + 1)
  })

  root.addEventListener('mouseenter', function () { hovering = true; startTimer() })
  root.addEventListener('mouseleave', function () { hovering = false; startTimer() })
  root.addEventListener('focusin', function () { focused = true; startTimer() })
  root.addEventListener('focusout', function (event) {
    focused = Boolean(event.relatedTarget && root.contains(event.relatedTarget))
    startTimer()
  })

  document.addEventListener('visibilitychange', function () {
    pageHidden = document.hidden
    startTimer()
  })

  if (reducedQuery) {
    var onMotionPreferenceChange = function () {
      updatePauseButton()
      startTimer()
    }
    if (reducedQuery.addEventListener) reducedQuery.addEventListener('change', onMotionPreferenceChange)
    else if (reducedQuery.addListener) reducedQuery.addListener(onMotionPreferenceChange)
  }

  updatePauseButton()
  setSlide(0)
  startTimer()
})();
