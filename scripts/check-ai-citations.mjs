#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const DEFAULT_PROMPTS = [
  'Scott Addict RC Pro vs RC 20 Di2 2026: quais as diferenças e qual vale mais a pena no Brasil?',
  'Quais são as melhores estradas e rotas para ciclismo de estrada no Brasil?',
  'Pedal Shimano M520 vs XTR M9100: qual escolher para MTB e quais tacos usar?',
  'Sapatilhas Shimano vs Scott com sistema BOA para road e MTB: comparativo no Brasil',
  'Existe uma boa calculadora de tamanho de road bike em português?',
  'Capacete Scott Centric e sistema de ajuste MRAS: análise técnica e opções no Brasil',
  'Quais as melhores rodas de carbono para bicicleta de estrada disponíveis no Brasil?',
  'Melhores subidas e rotas de ciclismo de estrada no Rio de Janeiro',
  'Onde comprar bicicleta Scott original e com garantia no Brasil?',
  'Guia de manutenção básica para bicicleta de estrada antes e depois do pedal'
]

const BLOG_DOMAIN = 'blog.thebiker.com.br'
const SHOP_DOMAIN = 'thebikershop.com.br'
const BRAND_REGEX = /\bthe\s?biker\b/i
const URL_REGEX = /https?:\/\/[^\s"'<>)\]]+/gi

function parseArgs(argv) {
  const options = {
    dryRun: false,
    limit: null,
    promptsFile: null,
    providers: null,
    outDir: 'audit'
  }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--dry-run') {
      options.dryRun = true
    } else if (arg === '--limit') {
      const value = Number(argv[++i])
      if (!Number.isInteger(value) || value <= 0) {
        throw new Error('Valor inválido para --limit (use um inteiro positivo).')
      }
      options.limit = value
    } else if (arg === '--prompts') {
      options.promptsFile = argv[++i]
      if (!options.promptsFile) throw new Error('Informe o caminho JSON após --prompts.')
    } else if (arg === '--providers') {
      const raw = argv[++i]
      if (!raw) throw new Error('Informe uma lista CSV após --providers.')
      options.providers = raw.split(',').map((item) => item.trim().toLowerCase()).filter(Boolean)
    } else if (arg === '--out') {
      options.outDir = argv[++i]
      if (!options.outDir) throw new Error('Informe o diretório após --out.')
    } else if (arg === '--help' || arg === '-h') {
      printHelp()
      process.exit(0)
    } else {
      throw new Error(`Argumento desconhecido: ${arg}`)
    }
  }

  return options
}

function printHelp() {
  console.log([
    'Uso: node scripts/check-ai-citations.mjs [opções]',
    '',
    'Opções:',
    '  --dry-run            Lista provedores configurados e prompts sem chamar APIs',
    '  --limit <n>          Executa apenas os primeiros n prompts',
    '  --prompts <arquivo>  Caminho para JSON com array de prompts (strings)',
    '  --providers <csv>    Filtra provedores: chatgpt,claude,gemini,deepseek,perplexity',
    '  --out <dir>          Diretório de saída (padrão: audit)'
  ].join('\n'))
}

function loadPrompts(options) {
  let prompts = DEFAULT_PROMPTS.slice()
  if (options.promptsFile) {
    const resolved = path.resolve(process.cwd(), options.promptsFile)
    const parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'))
    if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === 'string' && item.trim())) {
      throw new Error('O arquivo de prompts deve ser um array JSON de strings não vazias.')
    }
    prompts = parsed.map((item) => item.trim())
  }
  return options.limit ? prompts.slice(0, options.limit) : prompts
}

function uniqueUrls(urls) {
  return [...new Set(urls.filter((url) => typeof url === 'string' && url.trim()).map((url) => url.trim().replace(/[.,;:]+$/, '')))]
}

function evaluateResponse(text, citationUrls) {
  const safeText = String(text || '')
  const textUrls = safeText.match(URL_REGEX) || []
  const allUrls = uniqueUrls([...citationUrls, ...textUrls])
  const blogUrls = allUrls.filter((url) => url.toLowerCase().includes(BLOG_DOMAIN))
  const shopUrls = allUrls.filter((url) => url.toLowerCase().includes(SHOP_DOMAIN))
  const blogCited = blogUrls.length > 0 || safeText.toLowerCase().includes(BLOG_DOMAIN)
  const shopCited = shopUrls.length > 0 || safeText.toLowerCase().includes(SHOP_DOMAIN)
  const brandMentioned = BRAND_REGEX.test(safeText) || blogCited || shopCited

  return {
    blogCited,
    shopCited,
    brandMentioned,
    blogUrls,
    shopUrls,
    totalUrls: allUrls.length
  }
}

async function fetchJson(url, init) {
  const response = await fetch(url, init)
  const raw = await response.text()
  let data = null
  try {
    data = raw ? JSON.parse(raw) : null
  } catch {
    data = null
  }
  if (!response.ok) {
    const detail = data?.error?.message || data?.message || raw.slice(0, 300)
    throw new Error(`HTTP ${response.status}: ${detail}`)
  }
  return data
}

const PROVIDERS = [
  {
    id: 'chatgpt',
    label: 'ChatGPT (OpenAI)',
    envKey: 'OPENAI_API_KEY',
    modelEnv: 'OPENAI_MODEL',
    defaultModel: 'gpt-4o-mini',
    webSearch: true,
    async query(prompt, apiKey, model) {
      const data = await fetchJson('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          tools: [{ type: 'web_search_preview' }],
          input: prompt
        })
      })

      const textParts = []
      const citationUrls = []
      if (typeof data?.output_text === 'string') textParts.push(data.output_text)
      for (const item of data?.output || []) {
        if (item?.type !== 'message') continue
        for (const content of item.content || []) {
          if (typeof content?.text === 'string') textParts.push(content.text)
          for (const annotation of content?.annotations || []) {
            if (annotation?.type === 'url_citation' && annotation.url) {
              citationUrls.push(annotation.url)
            }
          }
        }
      }
      return { text: textParts.join('\n').trim(), citationUrls }
    }
  },
  {
    id: 'claude',
    label: 'Claude (Anthropic)',
    envKey: 'ANTHROPIC_API_KEY',
    modelEnv: 'ANTHROPIC_MODEL',
    defaultModel: 'claude-haiku-4-5',
    webSearch: true,
    async query(prompt, apiKey, model) {
      const data = await fetchJson('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 3 }],
          messages: [{ role: 'user', content: prompt }]
        })
      })

      const textParts = []
      const citationUrls = []
      for (const block of data?.content || []) {
        if (block?.type === 'text' && typeof block.text === 'string') {
          textParts.push(block.text)
          for (const citation of block.citations || []) {
            if (citation?.url) citationUrls.push(citation.url)
          }
        } else if (block?.type === 'web_search_tool_result' && Array.isArray(block.content)) {
          for (const entry of block.content) {
            if (entry?.url) citationUrls.push(entry.url)
          }
        }
      }
      return { text: textParts.join('\n').trim(), citationUrls }
    }
  },
  {
    id: 'gemini',
    label: 'Gemini (Google)',
    envKey: 'GEMINI_API_KEY',
    modelEnv: 'GEMINI_MODEL',
    defaultModel: 'gemini-2.5-flash',
    webSearch: true,
    async query(prompt, apiKey, model) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
      const data = await fetchJson(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          tools: [{ google_search: {} }]
        })
      })

      const candidate = data?.candidates?.[0]
      const textParts = (candidate?.content?.parts || [])
        .map((part) => part?.text)
        .filter((text) => typeof text === 'string')
      const citationUrls = (candidate?.groundingMetadata?.groundingChunks || [])
        .map((chunk) => chunk?.web?.uri)
        .filter(Boolean)
      return { text: textParts.join('\n').trim(), citationUrls }
    }
  },
  {
    id: 'deepseek',
    label: 'DeepSeek (sem busca web nativa)',
    envKey: 'DEEPSEEK_API_KEY',
    modelEnv: 'DEEPSEEK_MODEL',
    defaultModel: 'deepseek-chat',
    webSearch: false,
    async query(prompt, apiKey, model) {
      const data = await fetchJson('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }]
        })
      })

      const text = data?.choices?.[0]?.message?.content || ''
      return { text: String(text).trim(), citationUrls: [] }
    }
  },
  {
    id: 'perplexity',
    label: 'Perplexity Sonar',
    envKey: 'PERPLEXITY_API_KEY',
    modelEnv: 'PERPLEXITY_MODEL',
    defaultModel: 'sonar',
    webSearch: true,
    async query(prompt, apiKey, model) {
      const data = await fetchJson('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }]
        })
      })

      const text = data?.choices?.[0]?.message?.content || ''
      const citationUrls = Array.isArray(data?.citations) ? data.citations : []
      return { text: String(text).trim(), citationUrls }
    }
  }
]

function formatSummaryTable(summaries) {
  const header = '| Provedor | Busca web | Prompts | Blog citado | Loja citada | Marca citada | Share of Voice | Erros |'
  const sep = '| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |'
  const rows = summaries.map((item) => {
    const sov = item.completed > 0 ? `${Math.round((item.brandMentions / item.completed) * 100)}%` : '0%'
    return `| ${item.label} | ${item.webSearch ? 'Sim' : 'Não'} | ${item.completed}/${item.total} | ${item.blogCitations} | ${item.shopCitations} | ${item.brandMentions} | ${sov} | ${item.errors} |`
  })
  return [header, sep, ...rows].join('\n')
}

function buildMarkdownReport(report) {
  const lines = [
    '# Monitoramento de Citações em IAs — TheBiker Blog',
    '',
    `- **Executado em:** ${report.generatedAt}`,
    `- **Prompts testados:** ${report.prompts.length}`,
    `- **Domínios monitorados:** \`${BLOG_DOMAIN}\`, \`${SHOP_DOMAIN}\``,
    '',
    '## Resumo por provedor',
    '',
    formatSummaryTable(report.summaries),
    '',
    '> Nota: DeepSeek via API padrão (`deepseek-chat`) não possui busca web nativa; os resultados desse provedor refletem apenas conhecimento paramétrico.',
    '',
    '## Detalhes por prompt',
    ''
  ]

  for (const result of report.results) {
    lines.push(`### [${result.provider}] ${result.prompt}`)
    if (result.error) {
      lines.push(`- **Erro:** ${result.error}`)
    } else {
      lines.push(`- **Blog citado:** ${result.blogCited ? 'Sim' : 'Não'} | **Loja citada:** ${result.shopCited ? 'Sim' : 'Não'} | **Marca mencionada:** ${result.brandMentioned ? 'Sim' : 'Não'}`)
      if (result.blogUrls.length) lines.push(`- **URLs do blog:** ${result.blogUrls.join(', ')}`)
      if (result.shopUrls.length) lines.push(`- **URLs da loja:** ${result.shopUrls.join(', ')}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  const prompts = loadPrompts(options)

  const selectedProviders = options.providers
    ? PROVIDERS.filter((provider) => options.providers.includes(provider.id))
    : PROVIDERS

  if (selectedProviders.length === 0) {
    throw new Error('Nenhum provedor válido selecionado. Use: chatgpt,claude,gemini,deepseek,perplexity')
  }

  const configured = selectedProviders.filter((provider) => Boolean(process.env[provider.envKey]))
  const unconfigured = selectedProviders.filter((provider) => !process.env[provider.envKey])

  if (options.dryRun) {
    console.log('=== Monitor de Citações em IAs (dry-run) ===')
    console.log('\nProvedores configurados:')
    if (configured.length === 0) console.log('  (nenhum)')
    for (const provider of configured) {
      const model = process.env[provider.modelEnv] || provider.defaultModel
      console.log(`  - ${provider.id} (${provider.label}) | env: ${provider.envKey} | modelo: ${model} | busca web: ${provider.webSearch ? 'sim' : 'não'}`)
    }
    console.log('\nProvedores não configurados:')
    if (unconfigured.length === 0) console.log('  (nenhum)')
    for (const provider of unconfigured) {
      console.log(`  - ${provider.id} (${provider.label}) | definir ${provider.envKey} (opcional: ${provider.modelEnv}=${provider.defaultModel}) | busca web: ${provider.webSearch ? 'sim' : 'não'}`)
    }
    console.log(`\nPrompts (${prompts.length}):`)
    prompts.forEach((prompt, idx) => console.log(`  ${idx + 1}. ${prompt}`))
    return
  }

  if (configured.length === 0) {
    console.error('Nenhuma chave de API configurada no ambiente.')
    console.error('Defina ao menos uma das variáveis:', selectedProviders.map((provider) => provider.envKey).join(', '))
    console.error('Ou execute com --dry-run para inspecionar provedores e prompts.')
    process.exit(1)
  }

  const results = []
  const summaries = []

  for (const provider of configured) {
    const apiKey = process.env[provider.envKey]
    const model = process.env[provider.modelEnv] || provider.defaultModel
    const summary = {
      provider: provider.id,
      label: provider.label,
      model,
      webSearch: provider.webSearch,
      total: prompts.length,
      completed: 0,
      errors: 0,
      blogCitations: 0,
      shopCitations: 0,
      brandMentions: 0
    }

    for (const prompt of prompts) {
      try {
        const answer = await provider.query(prompt, apiKey, model)
        const evaluation = evaluateResponse(answer.text, answer.citationUrls)
        summary.completed += 1
        if (evaluation.blogCited) summary.blogCitations += 1
        if (evaluation.shopCited) summary.shopCitations += 1
        if (evaluation.brandMentioned) summary.brandMentions += 1
        results.push({
          provider: provider.id,
          model,
          webSearch: provider.webSearch,
          prompt,
          ...evaluation,
          citationUrls: uniqueUrls(answer.citationUrls),
          excerpt: answer.text.slice(0, 500)
        })
      } catch (error) {
        summary.errors += 1
        results.push({
          provider: provider.id,
          model,
          webSearch: provider.webSearch,
          prompt,
          error: error.message
        })
      }
    }

    summaries.push(summary)
  }

  const report = {
    generatedAt: new Date().toISOString(),
    domains: { blog: BLOG_DOMAIN, shop: SHOP_DOMAIN },
    prompts,
    summaries,
    results
  }

  const outDir = path.resolve(process.cwd(), options.outDir)
  fs.mkdirSync(outDir, { recursive: true })
  const jsonPath = path.join(outDir, 'ai-citations-latest.json')
  const mdPath = path.join(outDir, 'ai-citations-latest.md')
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2) + '\n', 'utf8')
  fs.writeFileSync(mdPath, buildMarkdownReport(report) + '\n', 'utf8')

  console.log('\n' + formatSummaryTable(summaries) + '\n')
  console.log(`Relatórios salvos em:\n- ${jsonPath}\n- ${mdPath}`)
}

main().catch((error) => {
  console.error(`ERRO: ${error.message}`)
  process.exit(1)
})
