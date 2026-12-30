# Handoff & Plano de Continuidade — TheBiker Blog (Top 1 Brasil & RJ)

**Última atualização:** 25/12/2026  
**Objetivo:** Levar o **TheBiker Blog** (`https://blog.thebiker.com.br/`) ao **Top 1 do Brasil e do Rio de Janeiro** no Google, Bing e assistentes de IA (ChatGPT, Perplexity, Gemini, Copilot), mantendo **foco total no blog (zero alterações na loja `thebikershop.com.br`)** e cobrindo produtos reais e lançamentos 2026/2027.

---

## 1. Repositórios & Links ao Vivo

- **Blog principal:** `marcuscapobiangomed-ai/thebikerblog` (`branch main`, HEAD anterior a este commit: `61c8ac45`)
  - URL: `https://blog.thebiker.com.br/`
  - Loja oficial: `https://thebikershop.com.br/` (Volta Redonda, RJ — envio para todo o Brasil)
- **Painel SEO do Marcus (executivo e compartilhável, `noindex,nofollow`):** `marcuscapobiangomed-ai/painel-seo-marcus` (`branch main`, atualizado em 25/12/2026 — `v11`)
  - URL ao vivo: `https://marcuscapobiangomed-ai.github.io/painel-seo-marcus/`
  - Uso: visão executiva limpa com `Antes → Agora`, resumo semanal e área técnica recolhida no rodapé.
- **Painel SEO da Aline (separado):** `marcuscapobiangomed-ai/painel-seo-aline` (`branch main`, HEAD: `0e92fcc`)

---

## 2. Contas & IDs de Monitoramento

| Plataforma | Identificador / Conta | Status (25/12/2026) |
| :--- | :--- | :--- |
| **Google Search Console** | `https://blog.thebiker.com.br/` (`marcuscapobiangomed@gmail.com`) | Ativo, **54** indexadas, `/sitemap.xml` `Processado` (56 desc.), **12** cliques / **1.069** imp. (7d) |
| **Bing Webmaster Tools** | `https://blog.thebiker.com.br/` (`marcuscapobiangomed@gmail.com`) | Ativo, **156** imp., **4** cliques, **57** indexadas, **41** citações IA em 8 páginas |
| **IndexNow** | Chave `2fca965b5f2146e18601d88d367f7baa` | Automático no deploy |
| **GA4** | Propriedade `546043157` / `G-DHD86P6XDZ` | Ativo, **38** sessões / **32** usuários (90d), **6** `store_click`, **2** `ai_referral_visit`, **5** `size_calculator_complete` |
| **Microsoft Clarity** | Projeto `xyo6bi7k8g` | Ativo, **8** sessões (7d, 0 bots), **12,5%** Quick Backs, **0%** dead clicks / erros JS |

---

## 3. Onde paramos (Resumo de Resultados — corte 25/12/2026)

- **Relatório completo da semana:** [`docs/operations/seo-weekly-2026-12-25.md`](operations/seo-weekly-2026-12-25.md)
- **Entregas de 25/12/2026 (Atualização Completa OpenSEO + Correções no Blog + Painel v11):**
  1. **Coleta 4/4 plataformas ao vivo:** GSC (**54 indexadas**, 7d: **12 cliques / 1.069 imp. / pos. 7,5º**, 90d: **18 cliques / 2.446 imp.**, sitemap `Processado`), Bing/IA (**4 cliques / 156 imp. / 41 citações IA em 8 páginas**), GA4 (**38 sessões / 32 usuários 90d**, **6 `store_click`**, **2 `ai_referral_visit`**) e Clarity (7d: **Quick Backs 44,4% → 12,5%**, **0% dead clicks**).
  2. **Auditoria Técnica OpenSEO ao vivo (57 URLs):** `57/57` `HTTP 200`, TTFB médio `221 ms`, `7/7` arquivos de descoberta/IA OK, `0` duplicatas, `0` erros JSON-LD, `46/46` `og:image` válidas. Pendências mapeadas: `0%` UTMs nos 825 links da loja, `8` hubs/calculadoras sem `og:image`, `14` títulos > 70 chars e `5` miniaturas da sidebar com `alt` vazio.
  3. **Correções aplicadas no blog (25/12):**
     - Link interno 404 corrigido em `2026-12-16-shimano-105-di2-vs-105-mecanico-12v.md` (`/2026/07/shimano-105-vs-ultegra/`).
     - **Scott Addict RC Pro Di2** migrada da URL `2026` (`HTTP 404`) para **`2027`** (`.../bicicleta-scott-addict-rc-pro-di2-2027-pre-venda/`, `InStock`, **R$ 94.999**) em `_data/products/bikes/scott-addict-rc-pro-di2-2026-thebiker-br.json`, `lancamentos/index.html` e nos 3 posts ativos (`scott-addict-rc-pro-vs-rc-20-di2-2026`, `melhores-bikes-rio-de-janeiro-por-faixa-de-preco-2026`, `review-addict-rc-20`), mantendo intacto `2026-08-21-reserva-addict-rc-pro-ficha-oficial.md`.
  4. **Revalidação read-only dos 11 lançamentos Scott (25/12):** `10/11` `HTTP 200` com preço idêntico (`7 InStock`, `3 OutOfStock`: Addict 50, Scale 910, Scale 935) + Addict RC Pro migrada para `2027` (`InStock`, R$ 94.999). Novos modelos `2027` avistados na loja (`Foil RC 20 2027` R$ 53.999, `Spark RC Team Issue 2027` R$ 81.999).
  5. **Auditoria real de IAs (25/12 — regra permanente):** **Perplexity `6/8` (75%)** no blog (**`7/8` = 88%** c/ loja, **`4× #1`!**), **Google/Vertex `6/10` (60%)** nos 10 padrão (**`8/10`** c/ loja; `6/12` c/ 2 posts novos) e **ChatGPT `1/1`** no Prompt 1 (Prompts 2–8 interrompidos por timeout MCP). SoV motores completos: **`12/20` (60%)**.
  6. **Próxima rotina semanal OpenSEO:** quinta-feira **31/12/2026**.

- **Artigos publicados:** **32 artigos ativos** (100% com `author: "Equipe TheBiker"`, fotos oficiais em HD da loja, `direct_answer`, FAQs estruturadas e zero marcas concorrentes fora de cobertura — incluindo `2026-12-23-como-conferir-configuracao-exata-bike-antes-de-comprar`).
- **Entregas de 24/12/2026 (Identidade Oficial + Auditoria Visual 20/20 + Rodapé Compacto — loja intocada):**
  1. **Logo e favicon 100% alinhados à loja oficial (`thebikershop.com.br`):** preservado o wordmark oficial (`the` fino + `biker` bold + linha horizontal) adaptado para **`B L O G`** sem caixa vermelha (`the-biker-blog-logo-light.png` no cabeçalho `#9d2336` e menu mobile; `the-biker-blog-logo.png` no rodapé e JSON-LD; SVGs espelhados atualizados) + favicon oficial `tb` vermelho com traço preto (`favicon.png` + `logo.svg`).
  2. **Redesign editorial de `/sobre/`:** hero vinho/carbono com foto de serra, grade 2×2 de compromissos, faixa regional RJ/Brasil, painel de contato direto e CTA institucional.
  3. **Auditoria visual completa (20 rotas públicas em Chrome real) e correções das 3 ondas (P0/P1/P2):**
     - *P0:* recompostas `hero-1600.webp`, `hero-800.webp` e `card-640.webp` da Spark RC World Cup 2027 sobre fundo `#FFFFFF` puro (sem quadrado preto); criado `_layouts/legal.html` editorial aplicado às 7 páginas `legal/*.md`.
     - *P1:* `.page-header` unificado no gradiente vinho/carbono em 12+ páginas (`style.css?v=16`), hero mobile ajustado para não cortar `CONHECIMENTO`, categorias desduplicadas em `_includes/sidebar.html` e `categorias.md` (6 grupos canônicos), checkbox `Piso molhado` corrigido em `/calculadoras/pressao-pneus/`, botão mobile `FILTRAR MODELOS` com chevron em `/comparar/` e dica visual de scroll horizontal em tabelas mobile.
     - *P2:* foto oficial principal + tradução PT-BR nas 60 fichas de bike (`_layouts/product/bike.html` + `_includes/product-specs.html`), pills editoriais em `.catalog-spec-tag`, newsletter com Bootstrap Icons e feedback inline (sem emojis/`alert()`), atalhos rápidos em `/search/` e **rodapé compacto** (3 colunas no desktop, 2 colunas lado a lado no mobile e barra legal horizontal).
  4. **Checagem de buscas reais em IA (24/12/2026 — regra permanente):** Google/Vertex web grounding (5 prompts humanos): **`2/5`** citando `blog.thebiker.com.br` como fonte primária `[1]` (`Scott Addict RC Pro vs RC 20 Di2 2026` — fonte única `[1]` — e `calculadora tamanho bike estrada altura cavalo` — fonte `[1]`); artigo novo de 23/12 (`Spark RC World Cup`) ainda em indexação. Perplexity (`4/5`) e ChatGPT (`1/5`) mantêm o corte verificado em 22/12/2026.
- **Entregas de 22/12/2026 (foco exclusivo no blog — loja intocada):**
  1. **Correção factual do Garmin Varia UT800 (`cdec1d0a`):** substituída a informação incorreta de `até 4 horas no modo máximo` pelas autonomias nominais oficiais do [manual Garmin Varia UT800 (PT-BR)](https://www8.garmin.com/manuals/webhelp/variaut/PT-BR/GUID-2623BAA1-3BE7-46E0-850A-B9886C07FD15.html) (fixos: 800 lm até 1h30, 400 lm até 3 h, 200 lm até 6 h; flash: 100–300 lm até 6 h, 700 lm até 25 h), com `last_modified_at: 2026-12-22` e fonte oficial incluída. Deploy `51086690540` verde e verificado ao vivo (`HTTP 200`).
  2. **Novo guia técnico (`61c8ac45`):** `autonomia-farol-bike-trajeto-real` (*Como escolher a autonomia de um farol de bike para o trajeto real*), com cenários urbano, longo e noturno, fórmula de margem de bateria, separação fixo vs flash, aviso de autonomia nominal, imagem oficial HD (`1024×630` + manifesto v2) e links para o manual Garmin e o comparativo existente sem duplicação. Deploy `51088036810` verde e verificado ao vivo (`HTTP 200`, `hero-1600.webp` e `sitemap.xml`).
  3. **Revalidação read-only dos 11 lançamentos Scott 2026/2027 (22/12/2026):** **11/11 `HTTP 200`** e **11/11 preços idênticos** ao JSON-LD `mainEntity.offers.price`. **Atenção editorial:** `8` modelos constam `InStock` e **`3` constam `OutOfStock`** em 22/12/2026 (**Addict 50**, **Scale 910** e **Scale 935**) — evitar promessas de estoque no blog para esses três.
  4. **GSC — 6/6 URLs enviadas para indexação prioritária (22/12/2026):** `autonomia-farol-bike-trajeto-real` (nova), `garmin-edge-varia-e-hrm200-2026` (pós-correção UT800) e as 4 URLs otimizadas em `fe92c628` (`sapatilhas-shimano-vs-scott-boa-road-mtb-2026`, `capacete-scott-centric-mras-e-suportes-garmin-syncros-2026`, `onde-comprar-bike-alta-performance-rio-de-janeiro`, `guia-manutencao-basica-bike-estrada`). *(Atenção: 3 URLs exibiram `Erro temporário de processamento` na leitura de sitemap no GSC; checar `sitemap.xml` na próxima revisão.)*
  5. **Auditoria de citações em IAs com prompts humanos (22/12/2026):**
     - **Perplexity (`Pesquisa` ON, 5 prompts humanos):** **`4/5`** citando `blog.thebiker.com.br` (`#1` em M520/XTR, `#1–#3` com 4 URLs em Addict RC Pro vs RC 20, `#2` em calculadora road e `#2` em subidas RJ).
     - **ChatGPT (`chatgpt.com`, busca automática, 5 prompts humanos):** **`1/5`** (`TheBiker +3` primário em Addict RC Pro vs RC 20 Di2 2026, citando blog + `thebikershop.com.br`).
     - **Google/Vertex web grounding (`search_web`, 10 prompts):** **`6/10`** citando `blog.thebiker.com.br` (`8/10` somando a loja).
     - **Copilot e Claude:** exigiriam login / hCaptcha (pulados sem bypass).
  6. **Monitor de citações via API (`check-ai-citations.mjs --dry-run`):** pronto com 10 prompts, porém **0 provedores configurados neste ambiente** (requer chaves de API).
- **Entregas anteriores (20 e 21/12/2026):**
  1. **Revalidação do catálogo 2026/2027 (`86b4ff8f`):** todos os **11 lançamentos Scott** conferidos ao vivo (`HTTP 200` e preços idênticos em 20/12/2026). **Próxima renovação obrigatória antes de 27/12/2026.**
  2. **Novo guia (`7df2cbdc`):** `capacete-scott-centric-mras-e-suportes-garmin-syncros-2026` (Centric, Cadence RC MIPS, MRAS/MRAS Solo, espumas e 7 suportes Syncros Garmin + inserto).
  3. **Guias antigos atualizados (`7df2cbdc`):** `melhores-rodas-de-carbono` (Syncros Capital/Silverton e Zipp 454 NSW) e `cambio-eletronico-ajuste-diagnostico` (tabela Di2/AXS em estoque).
  4. **Novo comparativo (`a76416f9`):** `sapatilhas-shimano-vs-scott-boa-road-mtb-2026` (11 sapatilhas MTB SPD e Estrada SPD-SL em estoque, incluindo linha Shimano/Scott 2027 e BOA L6 vs Li2).
  5. **Correções técnicas Shimano SM-SH12 & SPD-SL/SPD-SLR (`d1eab416`, `57017466`, `ba62bdfd`):** float do taco SH12 corrigido de `3°` para `2°`, URL canônica Shimano PDP e tabelas oficiais SPD-SL vs SPD-SLR + specs RC810/RC910.
  6. **Monitoramento limpo de IA e tráfego (`ac16d29e`, `2679decd`):** exclusão de tráfego interno/testes (`?internal_traffic=1`), expansão de detecção de assistentes de IA e rotina semanal de citações (`npm run check:ai-citations`).
  7. **Novo guia Garmin (`b84a903f`):** `garmin-edge-varia-e-hrm200-2026` (`Edge 1050`, `550`, `540 Solar`, `MTB`, radares `RearVue 820` e `RTL515`, farol `UT800` e cinta `HRM-200` — ao vivo, `HTTP 200`).
  8. **Correções de UI/UX em produção:**
     - `6779c231` — contraste WCAG AA+ corrigido no botão CTA `.btn` dentro de `.post-content` (`style.css?v=13`, branco `rgb(255,255,255)` sobre vermelho `rgb(200,0,0)`).
     - `ae4f4c31` — normalização das categorias dos posts para **6 slugs únicos** sem duplicatas na barra lateral (`Comparativos`, `Guias de Compra`, `Guias Técnicos`, `Rotas e Estradas`, `Notícias`, `Reviews`).
- **Métricas ao vivo (20/12/2026 — 4/4 plataformas sincronizadas):**
  - **GSC:** **42 páginas indexadas** (`11 → 16 → 42`, **+162%** desde 18/12); **7d (`13–19/12`):** `3` cliques / `560` imp. / pos. `7,6º`; **28d:** `3` cliques / `859` imp. / pos. `8,4º`; **90d:** `8` cliques / `1.730` imp. / pos. `8,2º`; **404s antigos:** `9 → 7 → 6` (todos já retornam `HTTP 200` com `<meta refresh>` para as URLs novas; validação ativa com `0` falhas). Destaque: `/calculadoras/tamanho-road-bike/` cresceu **+450%** em impressões na semana.
  - **Bing & IAs (Copilot/Partners, 3M):** `83` impressões (`33 → 83`, **+152%**), **1º clique orgânico** (`18/12`, pos. `9º`), **CTR `1,2%`**, **`8` citações de IA** em `3` páginas (`scott-addict-rc-pro-vs-rc-20-di2-2026` ×4, `melhores-estradas-rotas-ciclismo-brasil` ×3, `guia-manutencao-basica-bike-estrada` ×1).
  - **GA4 (`546043157`):** `store_click` = `1` (7d) · `1` (28d) · `5` (90d); `ai_referral_visit` = `2`; `size_calculator_complete` = `4`; `gear_calculator_complete` = `1`; `qualified_read` = `5`.
  - **Clarity (`xyo6bi7k8g`):** **7d:** `9` sessões (`1` bot excl.), `0%` erros de JS, **`5,1 min`** de tempo ativo médio (`4,0` págs/sessão), `11,11%` dead clicks, `44,44%` quick backs; **30d:** `17` sessões, `2,9 min` ativos, `23,53%` quick backs.

---

## 4. Regras Permanentes (Não quebrar!)

Consulte sempre [docs/padrao-editorial-visual-hd.md](padrao-editorial-visual-hd.md):
- **Imagens 100% HD oficiais da `thebikershop.com.br`** (mínimo `800×800 px`, preferência `-1024-1024.webp`; Lanczos3 + WebP `90/88/86` sobre fundo branco `#ffffff`).
- **Carrosséis Instagram & Story obrigatórios (`_data/carousels.yml`):** todo post publicado a partir de `2026-12-25` exige entrada curada com capa editorial, fotos reais dos produtos (quando houver 2+ imagens no corpo) e zero paredão de texto corrido. Use `npm run carousel:scaffold -- <slug>` e valide com `npm run test:carousels` (integrado a `npm run validate:artifacts`, `npm test` e `pr-validate.yml`).
- **Contraste WCAG AA+ e zero links azuis:** botões vermelhos com texto `#ffffff` (`.post-content a:not(.btn)`) e links editoriais em `#990000`.
- **Regra permanente do painel de métricas (22/12/2026):** **toda vez** que formos atualizar o painel de métricas (`painel-seo-marcus`), rodar **obrigatoriamente** as buscas com IA (prompts simples e naturais, como um humano escreveria) para comprovar e atualizar onde `blog.thebiker.com.br` está aparecendo/sendo citado.
- **Geração de pautas e posts (24/12/2026):** pautas e artigos são gerados diretamente aqui no chat/assistente (sem usar APIs externas como DeepSeek/Groq/Gemini via GitHub Actions). Manter `AUTOMATION_ENABLED=false` e `replenish-buffer.yml` desabilitado; não pedir recarga de API para compor buffer.
- **Autoria:** manter sempre `author: "Equipe TheBiker"`.
- **Validação obrigatória antes de todo push:**
  ```bash
  npm run links:thebiker && npm run validate:ci
  ```
- **Nunca modificar** `_posts/2026-08-21-reserva-addict-rc-pro-ficha-oficial.md` sem atualizar seu recibo editorial (`receipts:check`).
- **Nunca rodar** `npm run catalog:revalidate` indiscriminadamente (ele itera sobre JSONs legados com 404). Valide apenas os 11 lançamentos ativos em `_data/products/bikes/`.

---

## 5. Próximos Passos Prioritários

1. **Acompanhar indexação e sinalizar os 3 `OutOfStock` (Addict 50, Scale 910, Scale 935):**
   - Solicitar indexação prioritária no GSC para `/2026/12/autonomia-farol-bike-trajeto-real/` e reindexação de `/2026/12/garmin-edge-varia-e-hrm200-2026/` (pós-correção `cdec1d0a`) e `/2026/12/sapatilhas-shimano-vs-scott-boa-road-mtb-2026/`.
   - **Próxima revalidação semanal dos 11 lançamentos Scott:** até **29/12/2026** (última leitura completa read-only feita em **22/12/2026** — 11/11 `HTTP 200` e preços idênticos).
2. **Próxima onda de conteúdo de alto impacto no blog:**
   - Cluster de **segurança ativa** (radar traseiro no trânsito + integração com farol, completando o trio com os 2 posts Garmin/UT800), **óculos Shimano Ridescape**, **vestuário/bretelles** ou **manutenção e lubrificação**.
3. **Acompanhar queda dos 6 antigos 404s, quick backs e KPI de Citações em IAs:**
   - Checar em ~7 dias se os 6 redirects `<meta refresh>` já zeraram no GSC, se o CTR/cliques das páginas 4–10 subiram, conferir `ai_referral_visit` por `ai_assistant_source` no GA4 e citações no Bing/Copilot, rodar `npm run check:ai-citations` e atualizar o KPI **Citações em IAs** em `painel-seo-marcus/index.html`.
4. **Autoridade externa (Local SEO RJ & Off-page):**
   - Apontar o **Google Business Profile** da loja (Volta Redonda, RJ) para `/rio-de-janeiro/` e `/lancamentos/`.
   - Divulgar `/rio-de-janeiro/subidas-e-rotas/`, `/calculadoras/tamanho-road-bike/` (+450% em impressões!) e `/estudos/mercado-bikes-brasil/` em grupos de pedal do RJ e Instagram da loja.
5. **Automação semanal (opcional):** configurar rotina via `/schedule` para checar frescor do catálogo, 404s, posições 4–10 no GSC, `ai_referral_visit` por `ai_assistant_source` no GA4, citações no Bing/Copilot, rodar `npm run check:ai-citations` (Share of Voice) e atualizar o KPI **Citações em IAs** em `painel-seo-marcus/index.html` toda semana.

---

## 6. Como retomar no novo PC (comandos prontos)

```bash
# 1. Clonar os repositórios
gh repo clone marcuscapobiangomed-ai/thebikerblog
gh repo clone marcuscapobiangomed-ai/painel-seo-marcus

# 2. Instalar dependências do blog
cd thebikerblog
npm ci
npm --prefix bot ci

# 3. Validar que tudo está verde
npm run validate:ci
```

**Prompt rápido para colar no chat do novo PC:**
> *"Leia `docs/HANDOFF-CONTINUIDADE.md` e `docs/padrao-editorial-visual-hd.md` no repo `thebikerblog`. Vamos continuar do próximo passo prioritário mantendo 100% do padrão visual HD e foco nos produtos da `thebikershop.com.br`."*
