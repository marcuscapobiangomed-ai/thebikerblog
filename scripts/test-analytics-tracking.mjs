import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import vm from 'node:vm'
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

const config = read('_config.yml')
const analyticsInclude = read('_includes/analytics.html')
const defaultLayout = read('_layouts/default.html')
const footer = read('_includes/footer.html')
const consent = read('assets/js/privacy-consent.js')
const events = read('assets/js/analytics-events.js')
const affiliateLinks = read('_includes/affiliate-links.html')
const newsletter = read('newsletter.html')
const search = read('search.html')
const privacyPolicy = read('legal/privacy-policy.md')
const cookiePolicy = read('legal/cookie-policy.md')
const audience = JSON.parse(read('_data/audience.json'))
const audiencePlan = read('docs/AUDIENCE_OPERATING_SYSTEM.md')
const customDomain = read('CNAME').trim()
const domainRunbook = read('docs/operations/custom-domain-nuvemshop-github-pages.md')
const machineReadableProducts = read('api/products.json')
const editorialWorkflow = read('.github/workflows/editorial-intelligence.yml')

expect(/google_analytics:\s*G-[A-Z0-9]+/i.test(config), 'Measurement ID GA4 ausente')
expect(/clarity_project_id:\s*"[a-z0-9]+"/i.test(config), 'Project ID real do Clarity ausente')
expect(customDomain === 'blog.thebiker.com.br', 'CNAME não corresponde ao domínio publicado')
expect(config.includes(`url: "https://${customDomain}"`), 'URL canônica não corresponde ao CNAME')
expect(domainRunbook.includes(`https://${customDomain}/`), 'Runbook não corresponde ao domínio publicado')
expect(!machineReadableProducts.includes('insights.thebikershop.com.br'), 'Produtos estruturados usam o domínio antigo')
expect(!editorialWorkflow.includes('insights.thebikershop.com.br'), 'Workflow editorial usa o domínio antigo')
for (const consentType of ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage']) {
  expect(new RegExp(`${consentType}:\\s*'denied'`).test(analyticsInclude), `Consentimento padrão não negado: ${consentType}`)
}
expect(defaultLayout.includes('{% include consent-banner.html %}'), 'Banner de consentimento não incluído no layout')
expect(footer.includes('data-open-privacy-preferences'), 'Rodapé não reabre preferências')
expect(consent.includes('thebiker:consent-change'), 'Evento de alteração de consentimento ausente')
expect(consent.includes("analytics_Storage: granted ? 'granted' : 'denied'"), 'Clarity Consent API v2 ausente')
expect(!events.includes('G-DHD86P6XDZ'), 'Measurement ID não deve estar duplicado no coletor de eventos')
expect(!events.includes('localStorage'), 'Eventos de navegação não devem persistir no navegador')
expect(!affiliateLinks.includes('onclick='), 'Clique de afiliado possui tracking inline duplicado')
expect(newsletter.includes("'newsletter_interest'"), 'Evento de interesse em newsletter ausente')
expect(!/TheBikerBlog\.track\([\s\S]{0,300}(email:|name:)/.test(newsletter), 'Newsletter envia PII ao analytics')
expect(newsletter.includes('data-clarity-mask="true"'), 'Formulário sensível sem máscara explícita do Clarity')
expect(search.includes("'search_results'"), 'Busca interna sem evento agregado')
expect(!search.includes('search_term:'), 'Termo digitado não deve ser enviado ao analytics')
expect(consent.includes('page_location: safePageLocation()') && consent.includes("'utm_source'"), 'GA4 deve preservar UTMs permitidas sem vazar parâmetros sensíveis da URL')
expect(consent.includes('(admin|search|login|conta)'), 'Clarity não exclui páginas sensíveis')
for (const eventName of ['content_view', 'scroll_depth', 'qualified_read', 'view_item', 'comparison_complete', 'comparison_showroom', 'comparison_diff_toggle', 'comparison_intent_select', 'store_click', 'internal_link_click', 'external_link_click', 'button_click', 'race_calendar_view', 'race_detail_open', 'race_outbound_click']) {
  expect(events.includes(`'${eventName}'`), `Evento obrigatório ausente: ${eventName}`)
}
for (const parameter of ['element_type', 'element_name', 'link_type', 'destination_host', 'destination_path', 'button_type']) {
  expect(events.includes(parameter), `Parâmetro de clique ausente: ${parameter}`)
}
expect(events.includes("url.pathname"), 'Destino de clique deve usar caminho sem query string')
expect(events.includes("form')"), 'Botões de formulário devem ser excluídos do tracking genérico')
expect(events.includes('data-analytics-ignore'), 'Elementos precisam permitir exclusão explícita do tracking')
expect(events.includes('data-consent-accept'), 'Controles de consentimento não podem gerar tracking genérico')
expect(events.includes("'ai_referral_visit'"), 'Evento de referência por assistente de IA ausente')
for (const assistant of ['chatgpt', 'perplexity', 'claude', 'deepseek', 'gemini', 'microsoft_copilot', 'grok', 'mistral']) {
  expect(events.includes(`'${assistant}'`), `Classificação de assistente ausente: ${assistant}`)
}
for (const marker of ['navigator.webdriver', 'thebikerblog_exclude_analytics', 'internal_traffic', 'no_track', 'ga-disable-', 'isExcludedTraffic']) {
  expect(consent.includes(marker), `Exclusão de tráfego interno/automação ausente: ${marker}`)
}
for (const parameter of ['traffic_source_type', 'ai_assistant_source']) {
  expect(events.includes(parameter), `Parâmetro de aquisição por IA ausente: ${parameter}`)
}
for (const parameter of ['audience_segment', 'audience_intent', 'experience_level_target']) {
  expect(events.includes(parameter), `Parâmetro de público ausente: ${parameter}`)
  expect(analyticsInclude.includes(parameter.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())), `Configuração Liquid ausente: ${parameter}`)
}
expect(events.includes("window.clarity('set'"), 'Custom tags do Clarity ausentes')
expect(audience.segments.length === 3, 'Contrato precisa ter três segmentos de público')
expect(audience.privacy.inferOccupation === false, 'Ocupação não pode ser inferida')
expect(audience.privacy.inferPersonalExperienceLevel === false, 'Nível pessoal não pode ser inferido')
expect(audiencePlan.includes('Três KPIs primários'), 'Plano de público sem KPIs primários')
expect(privacyPolicy.includes('Microsoft Clarity'), 'Política de privacidade não declara Clarity')
expect(cookiePolicy.includes('Desativada'), 'Política de cookies não informa estado inicial')

for (const file of ['assets/js/privacy-consent.js', 'assets/js/analytics-events.js']) {
  const result = spawnSync(process.execPath, ['--check', path.join(ROOT, file)], { encoding: 'utf8' })
  if (result.status !== 0) failures.push(`${file}: JavaScript inválido\n${result.stderr}`)
}

function createStorage() {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => { data.set(String(key), String(value)) },
    removeItem: (key) => { data.delete(String(key)) }
  }
}

function runBrowserScenario({ url, referrer = '', webdriver = false, userAgent = 'Mozilla/5.0', links = [] }) {
  const parsed = new URL(url)
  const appendedScripts = []
  const gtagCalls = []
  const listeners = new Map()
  const historyCalls = []
  const localStorage = createStorage()
  const sessionStorage = createStorage()
  const banner = { hidden: true }

  const location = {
    href: parsed.href,
    protocol: parsed.protocol,
    hostname: parsed.hostname,
    origin: parsed.origin,
    pathname: parsed.pathname,
    search: parsed.search,
    hash: parsed.hash
  }

  const history = {
    replaceState(_state, _title, nextUrl) {
      historyCalls.push(nextUrl)
      const updated = new URL(nextUrl, location.origin)
      location.href = updated.href
      location.pathname = updated.pathname
      location.search = updated.search
      location.hash = updated.hash
    }
  }

  const document = {
    readyState: 'complete',
    referrer,
    title: 'Teste',
    documentElement: { scrollHeight: 1000 },
    head: {
      appendChild(el) {
        appendedScripts.push(el)
        return el
      }
    },
    createElement(tag) {
      return { tagName: String(tag).toUpperCase(), async: false, id: '', src: '' }
    },
    getElementById(id) {
      return id === 'privacyBanner' ? banner : null
    },
    querySelector() { return null },
    querySelectorAll(selector) { return selector === 'a[href]' ? links : [] },
    addEventListener() {}
  }

  class MockCustomEvent {
    constructor(type, init = {}) {
      this.type = type
      this.detail = init.detail
    }
  }

  const windowObj = {
    location,
    history,
    document,
    localStorage,
    sessionStorage,
    dataLayer: [],
    gtag(...args) {
      gtagCalls.push(args)
      windowObj.dataLayer.push(args)
    },
    TheBikerTrackingConfig: {
      measurementId: 'G-DHD86P6XDZ',
      clarityProjectId: 'xyo6bi7k8g',
      consentVersion: 1,
      pageType: 'post',
      contentId: 'teste',
      contentTitle: 'Teste',
      contentType: 'guia-tecnico',
      contentCategory: 'guias-tecnicos',
      audienceSegment: 'core_technical_cyclists',
      experienceLevelTarget: 'intermediate_advanced'
    },
    innerHeight: 800,
    scrollY: 0,
    addEventListener(type, fn) {
      const list = listeners.get(type) || []
      list.push(fn)
      listeners.set(type, list)
    },
    dispatchEvent(event) {
      for (const fn of listeners.get(event.type) || []) fn(event)
      return true
    },
    CustomEvent: MockCustomEvent
  }

  const navigator = { webdriver, userAgent }
  const context = vm.createContext({
    window: windowObj,
    document,
    navigator,
    localStorage,
    sessionStorage,
    history,
    location,
    URL,
    URLSearchParams,
    CustomEvent: MockCustomEvent,
    console
  })

  vm.runInContext(consent, context, { filename: 'assets/js/privacy-consent.js' })
  vm.runInContext(events, context, { filename: 'assets/js/analytics-events.js' })

  return { window: windowObj, localStorage, sessionStorage, appendedScripts, gtagCalls, historyCalls, banner }
}

// Cenário 1: navegador automatizado (navigator.webdriver = true)
{
  const sim = runBrowserScenario({ url: 'https://blog.thebiker.com.br/', webdriver: true })
  expect(sim.window.TheBikerConsent.isExcludedTraffic() === true, 'Automação deve ser excluída')
  expect(sim.window.TheBikerConsent.getExclusionReason() === 'automation', 'Motivo de exclusão deve ser automation')
  expect(sim.window['ga-disable-G-DHD86P6XDZ'] === true, 'Flag ga-disable deve ser ativada para automação')
  expect(sim.appendedScripts.length === 0, 'Automação não deve carregar scripts GA4/Clarity')
  sim.window.TheBikerConsent.acceptAnalytics()
  expect(sim.window.TheBikerConsent.hasAnalyticsConsent() === false, 'Automação não deve conceder consentimento efetivo')
  expect(sim.appendedScripts.length === 0, 'Automação não deve carregar scripts mesmo após aceitar banner')
  expect(sim.gtagCalls.filter((call) => call[0] === 'event').length === 0, 'Automação não deve disparar eventos gtag')
}

// Cenário 2: opt-out manual via ?internal_traffic=1
{
  const sim = runBrowserScenario({ url: 'https://blog.thebiker.com.br/?internal_traffic=1', webdriver: false })
  expect(sim.localStorage.getItem('thebikerblog_exclude_analytics') === '1', 'internal_traffic=1 deve persistir no localStorage')
  expect(sim.historyCalls.length === 1 && !sim.window.location.search.includes('internal_traffic'), 'internal_traffic deve ser removido da URL via replaceState')
  expect(sim.window.TheBikerConsent.isExcludedTraffic() === true, 'Tráfego interno deve ser excluído')
  expect(sim.appendedScripts.length === 0, 'Tráfego interno não deve carregar scripts GA4/Clarity')
  expect(sim.gtagCalls.filter((call) => call[0] === 'event').length === 0, 'Tráfego interno não deve disparar eventos gtag')
}

// Cenário 3: localhost
{
  const sim = runBrowserScenario({ url: 'http://localhost:4000/', webdriver: false })
  expect(sim.window.TheBikerConsent.isExcludedTraffic() === true, 'localhost deve ser excluído')
  expect(sim.window.TheBikerConsent.getExclusionReason() === 'local_host', 'Motivo de exclusão deve ser local_host')
  expect(sim.appendedScripts.length === 0, 'localhost não deve carregar scripts GA4/Clarity')
}

// Cenário 4: visitante real vindo do DeepSeek
{
  const sim = runBrowserScenario({
    url: 'https://blog.thebiker.com.br/2026/12/teste/',
    referrer: 'https://chat.deepseek.com/',
    webdriver: false
  })
  expect(sim.window.TheBikerConsent.isExcludedTraffic() === false, 'Visitante real não deve ser excluído')
  expect(sim.window.TheBikerBlog.getAiAssistantSource() === 'deepseek', 'Referrer DeepSeek deve ser identificado')
  sim.window.TheBikerConsent.acceptAnalytics()
  expect(sim.appendedScripts.some((s) => s.id === 'thebiker-google-analytics'), 'Visitante real deve carregar GA4 após aceitar')
  expect(sim.appendedScripts.some((s) => s.id === 'thebiker-clarity'), 'Visitante real deve carregar Clarity após aceitar')
  const aiEvent = sim.gtagCalls.find((call) => call[0] === 'event' && call[1] === 'ai_referral_visit')
  expect(Boolean(aiEvent), 'Visitante real vindo do DeepSeek deve disparar ai_referral_visit')
  expect(aiEvent && aiEvent[2].ai_assistant_source === 'deepseek', 'ai_referral_visit deve registrar ai_assistant_source=deepseek')
  expect(aiEvent && aiEvent[2].traffic_source_type === 'ai_assistant', 'ai_referral_visit deve registrar traffic_source_type=ai_assistant')
}

// Cenário 5: decorateStoreLink padroniza UTMs por página sem sobrescrever UTMs explícitas
{
  const plainLink = {
    href: 'https://thebikershop.com.br/produtos/bicicleta-scott-addict-30/',
    dataset: { placement: 'article_body' },
    closest: () => null,
    getAttribute: (name) => (name === 'href' ? 'https://thebikershop.com.br/produtos/bicicleta-scott-addict-30/' : null)
  }
  const explicitLink = {
    href: 'https://thebikershop.com.br/produtos/capacete/?utm_source=thebikerblog&utm_medium=blog&utm_campaign=custom-camp',
    dataset: { placement: 'article_body' },
    closest: () => null,
    getAttribute: (name) => (name === 'href' ? explicitLink.href : null)
  }
  const parsed = new URL('https://blog.thebiker.com.br/2026/12/teste/')
  const doc = {
    readyState: 'complete',
    referrer: '',
    title: 'Teste',
    documentElement: { scrollHeight: 1000 },
    head: { appendChild: (el) => el },
    createElement: (tag) => ({ tagName: String(tag).toUpperCase() }),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: (sel) => (sel === 'a[href]' ? [plainLink, explicitLink] : []),
    addEventListener: () => {}
  }
  class MockCustomEvent { constructor(type, init = {}) { this.type = type; this.detail = init.detail } }
  const win = {
    location: { href: parsed.href, protocol: parsed.protocol, hostname: parsed.hostname, origin: parsed.origin, pathname: parsed.pathname, search: '', hash: '' },
    history: { replaceState() {} },
    document: doc,
    localStorage: createStorage(),
    sessionStorage: createStorage(),
    dataLayer: [],
    gtag() {},
    TheBikerTrackingConfig: { measurementId: 'G-DHD86P6XDZ', clarityProjectId: 'xyo6bi7k8g', consentVersion: 1, pageType: 'post', contentId: 'scott-addict-30-guia' },
    innerHeight: 800,
    scrollY: 0,
    addEventListener() {},
    dispatchEvent() { return true },
    CustomEvent: MockCustomEvent
  }
  const ctx = vm.createContext({ window: win, document: doc, navigator: { webdriver: false, userAgent: 'Mozilla/5.0' }, localStorage: win.localStorage, sessionStorage: win.sessionStorage, history: win.history, location: win.location, URL, URLSearchParams, CustomEvent: MockCustomEvent, console })
  vm.runInContext(consent, ctx, { filename: 'assets/js/privacy-consent.js' })
  vm.runInContext(events, ctx, { filename: 'assets/js/analytics-events.js' })
  const plainUrl = new URL(plainLink.href)
  expect(plainUrl.searchParams.get('utm_source') === 'thebikerblog', 'UTM utm_source deve ser thebikerblog')
  expect(plainUrl.searchParams.get('utm_medium') === 'blog', 'UTM utm_medium deve ser blog')
  expect(plainUrl.searchParams.get('utm_campaign') === 'scott-addict-30-guia', 'UTM utm_campaign deve usar slug da página')
  expect(plainUrl.searchParams.get('utm_content') === 'article_body', 'UTM utm_content deve preservar placement')
  const explicitUrl = new URL(explicitLink.href)
  expect(explicitUrl.searchParams.get('utm_campaign') === 'custom-camp', 'UTM explícita não deve ser sobrescrita')
}

// Cenário 5: padronização de UTMs para links da loja
{
  const defaultLink = {
    href: 'https://thebikershop.com.br/produtos/teste/',
    dataset: {},
    closest(sel) {
      return sel.includes('post-content') ? {} : null
    },
    getAttribute() { return null }
  }
  const explicitLink = {
    href: 'https://thebikershop.com.br/produtos/outro/?utm_source=thebikerblog&utm_medium=blog&utm_campaign=manual',
    dataset: {},
    closest(sel) {
      return sel.includes('post-content') ? {} : null
    },
    getAttribute() { return null }
  }
  runBrowserScenario({
    url: 'https://blog.thebiker.com.br/2026/12/teste/',
    webdriver: false,
    links: [defaultLink, explicitLink]
  })
  const dUrl = new URL(defaultLink.href)
  expect(dUrl.searchParams.get('utm_source') === 'thebikerblog', 'UTM padrão: utm_source deve ser thebikerblog')
  expect(dUrl.searchParams.get('utm_medium') === 'blog', 'UTM padrão: utm_medium deve ser blog')
  expect(dUrl.searchParams.get('utm_campaign') === 'teste', 'UTM padrão: utm_campaign deve usar o slug do post')
  expect(Boolean(dUrl.searchParams.get('utm_content')), 'UTM padrão: utm_content deve ser preenchido')
  const eUrl = new URL(explicitLink.href)
  expect(eUrl.searchParams.get('utm_campaign') === 'manual', 'UTM explícita não deve ser sobrescrita')
}

if (failures.length > 0) {
  failures.forEach((failure) => console.error(`ERRO: ${failure}`))
  process.exit(1)
}

console.log('✓ Analytics, consentimento, eventos e políticas validados')
