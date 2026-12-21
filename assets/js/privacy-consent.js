;(function() {
  'use strict'

  var config = window.TheBikerTrackingConfig || {}
  var consentVersion = Number(config.consentVersion || 1)
  var storageKey = 'thebikerblog_consent_v' + consentVersion
  var excludeStorageKey = 'thebikerblog_exclude_analytics'
  var googleLoaded = false
  var clarityLoaded = false

  function isLocalHost() {
    if (window.location.protocol === 'file:') return true
    return /^(localhost|127\.0\.0\.1|::1|0\.0\.0\.0)$|\.local$/i.test(window.location.hostname || '')
  }

  function isAutomatedBrowser() {
    if (typeof navigator !== 'undefined' && navigator.webdriver) return true
    var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || ''
    if (/HeadlessChrome|Playwright|Puppeteer|Selenium|PhantomJS/i.test(ua)) return true
    if (window.__playwright || window.__pw_manual || window._phantom || window.callPhantom || window.__nightmare) return true
    try {
      if (Object.keys(document).some(function(key) { return /^\$cdc_|^\$wdc_/.test(key) })) return true
    } catch {}
    return false
  }

  function hasPersistentExclusion() {
    try {
      return localStorage.getItem(excludeStorageKey) === '1'
    } catch {
      return false
    }
  }

  function hasSessionExclusion() {
    try {
      return sessionStorage.getItem(excludeStorageKey) === '1'
    } catch {
      return false
    }
  }

  function getExclusionReason() {
    if (isAutomatedBrowser()) return 'automation'
    if (isLocalHost()) return 'local_host'
    if (hasPersistentExclusion()) return 'internal_traffic'
    if (hasSessionExclusion()) return 'session_opt_out'
    return null
  }

  function isExcludedTraffic() {
    return Boolean(getExclusionReason())
  }

  function syncExclusionFromUrl() {
    try {
      var params = new URLSearchParams(window.location.search)
      var changed = false
      var internalParam = params.get('internal_traffic')
      var noTrackParam = params.get('no_track')

      if (internalParam === '1' || internalParam === 'true') {
        try { localStorage.setItem(excludeStorageKey, '1') } catch {}
        params.delete('internal_traffic')
        changed = true
      } else if (internalParam === '0' || internalParam === 'false') {
        try { localStorage.removeItem(excludeStorageKey) } catch {}
        params.delete('internal_traffic')
        changed = true
      }

      if (noTrackParam === '1' || noTrackParam === 'true') {
        try { sessionStorage.setItem(excludeStorageKey, '1') } catch {}
        params.delete('no_track')
        changed = true
      } else if (noTrackParam !== null) {
        params.delete('no_track')
        changed = true
      }

      if (changed && window.history && typeof window.history.replaceState === 'function') {
        var qs = params.toString()
        var cleanUrl = window.location.pathname + (qs ? '?' + qs : '') + (window.location.hash || '')
        window.history.replaceState(null, '', cleanUrl)
      }
    } catch {}
  }

  function applyExclusionSwitch() {
    var measurementId = String(config.measurementId || '')
    if (/^G-[A-Z0-9]+$/i.test(measurementId)) {
      window['ga-disable-' + measurementId] = isExcludedTraffic()
    }
  }

  function readConsent() {
    try {
      var stored = JSON.parse(localStorage.getItem(storageKey))
      if (!stored || stored.version !== consentVersion || typeof stored.analytics !== 'boolean') return null
      return stored
    } catch {
      return null
    }
  }

  function persistConsent(analytics) {
    var preference = {
      version: consentVersion,
      analytics: Boolean(analytics),
      updatedAt: new Date().toISOString()
    }
    try { localStorage.setItem(storageKey, JSON.stringify(preference)) } catch {}
    return preference
  }

  function hasAnalyticsConsent() {
    if (isExcludedTraffic()) return false
    var preference = readConsent()
    return Boolean(preference && preference.analytics)
  }

  function updateGoogleConsent(granted) {
    if (typeof window.gtag !== 'function') return
    var allowAnalytics = Boolean(granted) && !isExcludedTraffic()
    window.gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: allowAnalytics ? 'granted' : 'denied'
    })
  }

  function safePageLocation() {
    var base = window.location.origin + window.location.pathname
    try {
      var allowed = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'msclkid']
      var incoming = new URLSearchParams(window.location.search)
      var kept = new URLSearchParams()
      allowed.forEach(function(key) {
        var val = incoming.get(key)
        if (val) kept.set(key, val.slice(0, 200))
      })
      var qs = kept.toString()
      return qs ? base + '?' + qs : base
    } catch {
      return base
    }
  }

  function loadGoogleAnalytics() {
    if (isExcludedTraffic()) return
    var measurementId = String(config.measurementId || '')
    if (googleLoaded || !/^G-[A-Z0-9]+$/i.test(measurementId)) return
    googleLoaded = true

    var script = document.createElement('script')
    script.async = true
    script.id = 'thebiker-google-analytics'
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId)
    document.head.appendChild(script)

    window.gtag('js', new Date())
    window.gtag('config', measurementId, {
      send_page_view: true,
      page_location: safePageLocation(),
      page_path: window.location.pathname,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    })
  }

  function setClarityConsent(granted) {
    if (typeof window.clarity !== 'function') return
    window.clarity('consentv2', {
      ad_Storage: 'denied',
      analytics_Storage: granted ? 'granted' : 'denied'
    })
    if (!granted) window.clarity('consent', false)
  }

  function loadClarity() {
    if (isExcludedTraffic()) return
    var projectId = String(config.clarityProjectId || '')
    if (/\/(admin|search|login|conta)(\/|\.html|$)/i.test(window.location.pathname)) return
    if (clarityLoaded || !/^[a-z0-9]+$/i.test(projectId)) return
    clarityLoaded = true

    window.clarity = window.clarity || function() {
      (window.clarity.q = window.clarity.q || []).push(arguments)
    }
    var script = document.createElement('script')
    script.async = true
    script.id = 'thebiker-clarity'
    script.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(projectId)
    document.head.appendChild(script)
    setClarityConsent(true)
  }

  function dispatchConsentChange(preference) {
    window.dispatchEvent(new CustomEvent('thebiker:consent-change', { detail: preference }))
  }

  function applyConsent(analytics, persist) {
    var preference = persist ? persistConsent(analytics) : { version: consentVersion, analytics: Boolean(analytics) }
    if (isExcludedTraffic()) {
      updateGoogleConsent(false)
      setClarityConsent(false)
      dispatchConsentChange({ version: consentVersion, analytics: false, excluded: true })
      hideBanner()
      return
    }
    updateGoogleConsent(preference.analytics)
    if (preference.analytics) {
      loadGoogleAnalytics()
      loadClarity()
    } else {
      setClarityConsent(false)
    }
    dispatchConsentChange(preference)
    hideBanner()
  }

  function setInternalTraffic(enabled) {
    try {
      if (enabled) localStorage.setItem(excludeStorageKey, '1')
      else localStorage.removeItem(excludeStorageKey)
    } catch {}
    applyExclusionSwitch()
    if (enabled) {
      updateGoogleConsent(false)
      setClarityConsent(false)
    }
    dispatchConsentChange({
      version: consentVersion,
      analytics: hasAnalyticsConsent(),
      excluded: isExcludedTraffic()
    })
  }

  function banner() {
    return document.getElementById('privacyBanner')
  }

  function showBanner() {
    var element = banner()
    if (!element) return
    element.hidden = false
  }

  function hideBanner() {
    var element = banner()
    if (element) element.hidden = true
  }

  function bindControls() {
    document.querySelectorAll('[data-consent-accept]').forEach(function(button) {
      button.addEventListener('click', function() { applyConsent(true, true) })
    })
    document.querySelectorAll('[data-consent-reject]').forEach(function(button) {
      button.addEventListener('click', function() { applyConsent(false, true) })
    })
    document.querySelectorAll('[data-open-privacy-preferences]').forEach(function(button) {
      button.addEventListener('click', showBanner)
    })
  }

  window.TheBikerConsent = {
    acceptAnalytics: function() { applyConsent(true, true) },
    rejectAnalytics: function() { applyConsent(false, true) },
    hasAnalyticsConsent: hasAnalyticsConsent,
    isExcludedTraffic: isExcludedTraffic,
    getExclusionReason: getExclusionReason,
    setInternalTraffic: setInternalTraffic,
    openPreferences: showBanner,
    getPreference: readConsent
  }

  function init() {
    syncExclusionFromUrl()
    applyExclusionSwitch()
    bindControls()
    if (!isExcludedTraffic()) loadGoogleAnalytics()
    var preference = readConsent()
    if (preference) applyConsent(preference.analytics, false)
    else showBanner()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
