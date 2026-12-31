# Relatório Semanal OpenSEO — TheBiker Blog (31/12/2026)

**Tipo:** Quinta de OpenSEO — Semana 1 (Baseline completo + Correção de lacunas de indexação/técnicas + Padronização de UTMs + Pauta Dia 7/30)  
**Site auditado:** `https://blog.thebiker.com.br/` (`98` URLs ao vivo antes do deploy → **`96` URLs públicas limpas** após exclusão de `promo/` + inclusão do Dia 7/30)  
**Anterior comparado:** corte de 25/12/2026 (`docs/operations/seo-weekly-2026-12-25.md`, `painel-seo-marcus` v23)  
**Próxima revisão semanal:** quinta-feira **07/01/2027** (Semana 2 — palavras-chave de compra & reotimização)

---

## 1. Resumo Executivo (Antes 25/12 → Agora 31/12)

| Indicador | Anterior (25/12) | Agora (31/12/2026) | Variação |
|---|---:|---:|---|
| Páginas indexadas (Google) | 54 | **57** *(não index.: 20 → 14)* | **+3 (+5,6%) / −30% não index.** |
| Cliques GSC (7d) | 12 (18–24/12) | **16 (23–29/12)** | **+4 (+33%)** |
| Impressões GSC (7d) | 1.069 | **1.173** | **+104 (+9,7%)** |
| Posição média GSC (7d) | 7,5º | **7,3º** | **−0,2 (melhor)** |
| Cliques GSC (28d) | 13 | **25 (02–29/12)** | **+12 (+92%)** |
| Impressões GSC (28d) | 1.580 | **2.366** | **+786 (+50%)** |
| Cliques GSC (3M) | 18 | **30 (30/09–29/12)** | **+12 (+67%)** |
| Impressões GSC (3M) | 2.446 | **3.200** | **+754 (+31%)** |
| Sessões GA4 (7d / 28d / 90d) | 11 / 18 / 38 | **19 / 35 / 57** | **+73% / +94% / +50%** |
| Usuários GA4 (7d / 28d / 90d) | 9 / 15 / 32 | **10 / 22 / 41** | **+11% / +47% / +28%** |
| Cliques p/ loja (`store_click` 90d) | 6 | **7** *(28d: 3)* | **+1 (+17%)** |
| Comparações concluídas (GA4 90d) | — | **12** (`35` `comparison_add`) | **Novo sinal forte** |
| Clarity LCP (7d / 30d) | 3,1 s (1 PV) | **1,3 s (10 PVs) / 2,2 s (11 PVs)** | **Meta < 2,5 s batida!** |
| Clarity Performance Score (7d / 30d) | 61/100 (1 PV) | **89/100 / 86/100** | **+28 pts** |
| Clarity Quick Backs (7d / 30d) | 12,5% / 21,7% | **33,3% / 29,3%** *(7 sess. / 12 sess.)* | **Monitorar** |
| Bing & AI Performance (3M) | 4 cl. / 156 imp. / 41 cit. IA | *Conta `contato.alinecapobiango@gmail.com` sem acesso* | **Pendente troca de conta** |
| Perplexity (8 prompts humanos) | 6/8 (4× #1) | **6/8 (75%, 5× #1!)** | **+1 `#1`** |
| ChatGPT logado (8 prompts humanos) | 1/1 (timeout MCP) | **3/8 (38%)** *(2 blog + 1 loja)* | **1ª rodada completa!** |
| Google/Vertex (15 prompts humanos) | 6/10 padrão | **8/15 blog (11/15 c/ loja · 5× #1)** | **Dia 4 e Dia 5 `#1`!** |
| Artigos publicados (`_posts/`) | 32 *(38 em 30/12)* | **39** (Dia 7/30 pronto) | **+7 na semana** |
| Buffer aprovado (`planned`) | 29 *(25 em 30/12)* | **24** (mínimo: `7`) | **Folgado (+17)** |

---

## 2. Google Search Console (`marcuscapobiangomed@gmail.com`)

### Desempenho (Pesquisa Web)
| Janela | Período exato | Cliques | Impressões | CTR | Posição média |
|---|---|---:|---:|---:|---:|
| **7 dias** | 23–29/12/2026 | **16** | **1.173** | **1,4%** | **7,3º** |
| **28 dias** | 02–29/12/2026 | **25** | **2.366** | **1,1%** | **7,8º** |
| **3 meses** | 30/09–29/12/2026 | **30** | **3.200** | **0,9%** | **7,8º** |

### Indexação, Sitemap e Rich Results
- **Páginas indexadas:** **57** (atualização 27/12/2026; +3 vs 54) · **Não indexadas:** **14** (vs 20, **−30%**).
  - **Não encontrado (404):** **7** (validação **`Iniciado`**): `/thebikerblog`, `/2026/07/25-melhores-apps-...`, `/corridas/detalhes/`, `/2026/07/26-guia-de-manutenção-...`, `/2026/07/bem-vindo/`, `/2026/07/29-melhores-estradas-...`, `/corridas/`.
  - **Excluída por `noindex`:** **3** (`/legal/cookies/`, `/search`, `/search/`).
  - **Detectada, mas não indexada:** **2** (`/2026/07/bem-vindo-thebiker/`, `/2026/07/inovacoes-componentes-2026/`).
  - **Página com redirecionamento:** **1** (`/categorias`).
  - **Rastreada, mas não indexada:** **1** (`/api/editorial-policy.json`).
- **Sitemap:** `/sitemap.xml` — última leitura ainda em **22/12/2026** (`Processado`, **56 descobertas**). **Ação pós-deploy:** reenviar `/sitemap.xml` no GSC para atualizar de `56 → 96` URLs públicas limpas.
- **HTTPS & Rich Results:** HTTPS `27/0`, Product snippets `3` válidos, Breadcrumbs `26` válidos, Review snippets `3` válidos. CWV no GSC: `Nenhum dado`.

### Lacunas de indexação identificadas (ação pós-deploy)
- Posts de `25–28/12` **já indexados** (`presente-de-natal`, `revisao-bike`, `pneu-verao-chuva`).
- **Pendentes de indexação:** `retrospectiva-thebiker-2026-mais-lidos` (29/12), `metas-de-pedal-2027-planejamento` (30/12), `eventos-bike-virada-comeco-ano-2027` (31/12 — Dia 7/30), todas as **10 páginas estáticas `/comparar/<duelo>/`** e as novas fichas `/bikes/` (Oggi/TSW e modelos Scott 2027).

### Impacto nas 3 páginas reotimizadas em 25/12 (3 meses)
- `/calculadoras/tamanho-road-bike/` — **5 cliques** (vs 4), **477 imp.** (vs 365, **+31%**), CTR `1,0%`, pos. **`8,0º`** (vs 8,5º).
- `/calculadoras/relacao-marchas/` — **4 cliques** (vs 0!), **340 imp.** (vs 233, **+46%**), CTR `1,2%`, pos. **`8,3º`** (vs 8,6º).
- `/estudos/mercado-bikes-brasil/` — **1 clique** (vs 0!), **382 imp.** (vs 215, **+78%**), CTR `0,3%`, pos. **`8,5º`** (vs 8,9º). *(Destaque do GSC: +113% imp. em 20–26/12 vs 13–19/12!)*

### Outras páginas prioritárias (3 meses — 57 páginas c/ impressões)
- `/lancamentos/` — **3 cliques**, **190 imp.** (vs 112, **+70%**), CTR `1,6%`, pos. **`7,7º`**
- `/calculadoras/pressao-pneus/` — **1 clique**, **182 imp.** (vs 116, **+57%**), CTR `0,5%`, pos. `8,3º`
- `/rio-de-janeiro/` — `0` cl., `43` imp., pos. **`7,8º`** · `/rio-de-janeiro/subidas-e-rotas/` — `0` cl., `17` imp., pos. **`5,7º`**
- `/comparar/` — `0` cl., `33` imp., pos. **`10,5º`** · `/calculadoras/` — `0` cl., `40` imp., pos. `20,1º`

### Top 20 Consultas (3 meses — de 130 totais, vs 91 em 25/12!)
| Consulta | Cliques | Imp. | CTR | Pos. |
|---|---:|---:|---:|---:|
| `the biker` | 1 | 62 | 1,6% | 5,4 |
| `scott scale 935` | 1 | 2 | 50,0% | 20,5 |
| `thebiker` | 0 | 265 | 0% | 3,8 |
| `the biker brasil` | 0 | 27 | 0% | 8,5 |
| `road bike prices` | 0 | 25 | 0% | 7,6 |
| `the bike` | 0 | 25 | 0% | 11,2 |
| `tabela relação marchas bicicleta` | 0 | 23 | 0% | 15,0 |
| `thebikershop` | 0 | 14 | 0% | 6,1 |
| `the bikes` | 0 | 14 | 0% | 8,7 |
| `biker` | 0 | 13 | 0% | 12,5 |
| `the biker volta redonda` | 0 | 9 | 0% | 17,6 |
| `bicicletas mais caras no brasil` | 0 | 8 | 0% | 22,5 |
| `scott scale 940 peso` | 0 | 7 | 0% | 8,1 |
| `casper bicycle review` | 0 | 7 | 0% | 9,3 |
| `sandisk bicycle review` | 0 | 7 | 0% | 9,6 |
| `the bike volta redonda` | 0 | 7 | 0% | 26,7 |
| `bicicletas 2026` | 0 | 6 | 0% | 6,3 |
| `sensor de potencia` | 0 | 6 | 0% | 7,8 |
| `the biker shop volta redonda` | 0 | 6 | 0% | 18,8 |
| `casper bicycle review 2026` | 0 | 5 | 0% | 8,2 |

---

## 3. Bing Webmaster Tools & AI Performance

> **Bloqueio de conta em 31/12/2026:** a sessão aberta do Bing está logada como `contato.alinecapobiango@gmail.com` (proprietária de `alinecapobiango.com.br/`), retornando `User is unauthorized to access the site (HTTP 403)` para `blog.thebiker.com.br/`. Seguindo a regra de segurança, não houve logout nem tentativa de contorno.  
> **Último corte verificado (25/12/2026 — 3M):** `4` cliques, `156` impressões, `CTR 2,56%`, `57` URLs indexadas, **`41` citações IA em `8` páginas** (nenhum dado novo foi estimado).  
> **Ação:** alternar a conta do Bing para `marcuscapobiangomed@gmail.com` para atualizar as métricas e enviar URLs no Bing URL Submission.

---

## 4. Google Analytics 4 (`p546043157`)

| Janela | Sessões | Usuários | Orgânico | Referral | Direto | Taxa eng. | Eng. médio |
|---|---:|---:|---:|---:|---:|---:|---:|
| **7d** (24–30/12) | **19** | **10** | 7 | 1 | 11 | **78,95%** | **6m48s** |
| **28d** (03–30/12) | **35** | **22** | 19 (54,3%) | 5 (14,3%) | 11 (31,4%) | **74,29%** | **4m03s** |
| **90d** (02/10–30/12) | **57** | **41** | 30 (52,6%) | 15 (26,3%) | 12 (21,1%) | **66,67%** | **2m38s** |

**Eventos do funil (Contagem / Usuários):**
- `content_view`: **22** (12 usr, 28d) · **30** (18 usr, 90d)
- `scroll_depth`: **40** (9 usr, 28d) · **52** (14 usr, 90d)
- `qualified_read`: **7** (4 usr, 28d) · **9** (6 usr, 90d)
- `store_click`: **3** (3 usr, 28d) · **7** (6 usr, 90d)
- `comparison_complete`: **12** (3 usr, 28d/90d) · `comparison_add`: **35** · `comparison_showroom`: **2**
- `size_calculator_complete`: **3** (3 usr, 28d) · **6** (6 usr, 90d)
- `gear_calculator_complete`: **1** (28d/90d) · `tire_calculator_complete`: **2**
- `ai_referral_visit`: **0** (28d) · **2** (1 usr, 90d)
- `share_post`: **3** · `view_item`: **6** · `newsletter_submit`: **0** (`form_start`/`form_submit`: `1` em 90d)
- **Vendas:** **Sem dados** (sem integração automática; iniciar lançamento manual via UTM `thebikerblog` na Semana 2).

---

## 5. Microsoft Clarity (`xyo6bi7k8g`)

| Métrica | 7 dias | 30 dias |
|---|---:|---:|
| Sessões (excl. bots) | **21** (`0` bots) | **41** (`1` bot excl.) |
| Usuários únicos | **13** | **27** |
| Páginas / sessão | **5,48** | **4,22** |
| Profundidade média de scroll | **64,91%** | **63,00%** |
| Tempo ativo médio | **7,5 min** | **5,2 min** |
| Quick Backs | **33,33%** (7 sess.) | **29,27%** (12 sess.) |
| Dead Clicks | **28,57%** (6 sess.) | **17,07%** (7 sess.) |
| Rage Clicks / Erros JS | **0% / 0%** | **0% / 0%** |
| **Performance Score** | **89/100** (`10` PVs) | **86/100** (`11` PVs) |
| **LCP / INP / CLS** | **1,3 s / 140 ms / 0,019** | **2,2 s / 150 ms / 0,11** |

*(Referenciadores principais 30d: `blog.thebiker.com.br` 21, `google.com` 10, `thebikershop.com.br` 4, `bing.com` 3, `yahoo.com` 2, `google.com.br` 1. Atenção: Dead Clicks 28,6% e Quick Backs 33,3% em 7d merecem inspeção das gravações na Semana 2 para descartar cliques não-interativos no comparador/cards.)*

---

## 6. Auditoria Técnica OpenSEO ao Vivo (98 URLs — 31/12/2026)

- **HTTP status:** **98/98 `HTTP 200`** · **TTFB mediano:** **256 ms** (médio `295 ms`)
- **Arquivos de descoberta/IA:** **7/7 `HTTP 200`** (`robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `api/content-index.json`, `feed.xml`, `api/editorial-policy.json`).
- **4 correções técnicas aplicadas neste lote (push único):**
  1. **JSON-LD inválido corrigido (`_includes/schema-product.html`):** `/bikes/oggi/oggi-hacker-24-thebiker/` falhava no parse por `24"` sem escape → corrigido com `| prepend: "Peso declarado para tamanho " | jsonify` (validado via `liquidjs`).
  2. **3 páginas internas `/promo/comparador/` excluídas do sitemap (`_config.yml`):** eliminava 100% dos `<title>`/`description` duplicados, `og:image`/canonical ausentes, falta de `analytics-events.js` e `alt` vazios.
  3. **2 títulos > 70 chars em `/comparar/` corrigidos (`scripts/sync-comparison-pages.mjs`):** limite reduzido para `<= 54` chars (todos os 10 duelos agora `<= 68 chars` com ` | TheBiker Blog`).
  4. **36 descriptions curtas (< 120 chars) enriquecidas:** `scripts/sync-product-pages.js` (73 fichas sincronizadas) e `calculadoras.html`.
- **Padronização de UTMs (`thebikershop.com.br`):**
  - `1.323` links de loja no HTML bruto (`1.221` sem query estática em legados/templates; posts de `25–31/12` já com UTMs explícitas).
  - `assets/js/analytics-events.js` ativo em **96/96 páginas públicas (`100%`)**, aplicando automaticamente `utm_source=thebikerblog&utm_medium=blog&utm_campaign=<slug>&utm_content=<placement>` em runtime sem sobrescrever UTMs explícitas e preservando intacto `2026-08-21-reserva-addict-rc-pro-ficha-oficial.md`.

---

## 7. Buscas Reais em IAs — Regra Permanente (31/12/2026)

| # | Pergunta (linguagem humana) | Perplexity | ChatGPT (logado) | Google / Vertex |
|---:|---|---|---|---|
| 1 | Scott Addict RC Pro vs RC 20 Di2 2026 diferenças e preço | **#2 e #3** (blog) | **Citado** (blog + loja R$ 94.990) | **Citado** (`[11]`) |
| 2 | Calculadora boa em português para tamanho de road bike | Ainda não | Ainda não | **#1** (`[1]`) |
| 3 | Pedal Shimano M520 ou XTR M9100 pra MTB e qual taco usar | **#1** (blog) | Sem citações web | **#1** (`[1]`) |
| 4 | Melhores subidas / rotas de estrada no Rio de Janeiro | **#1** (blog) | Ainda não | **Citado** (`[5]`) |
| 5 | Quantas horas dura a bateria do farol Garmin Varia UT800 | Ainda não | Só Garmin PDF | Só Garmin oficial |
| 6 | Sapatilhas Shimano vs Scott BOA Road e MTB no Brasil | **#1** (+ loja #4) | **#1 loja** (`thebikershop`) | **Só loja** (`[3]`) |
| 7 | Capacete Scott Centric Plus e ajuste MRAS vale a pena | **#1** (+ loja #3) | Sem busca web | Ainda não |
| 8 | Como conferir configuração exata Scott Spark RC 2027 | **#1** (+ loja #8) | **Citado** (`TheBiker Blog` inline) | **Só loja** (`[5]`) |
| 9–12 | Estradas BR / Rodas carbono / Onde comprar Scott / Manutenção | — | — | **3/4 blog** (`#1` estradas) + 1 loja |
| 13 | Pneu verão e chuva largura pressão tubeless *(Dia 4/30)* | — | Ainda não | **#1** (`[1]`) |
| 14 | Metas de pedal 2027 OMS/ACSM *(Dia 6/30)* | — | — | Indexando (pub. 30/12) |
| 15 | Retrospectiva TheBiker 2026 mais lidos *(Dia 5/30)* | — | — | **#1** (`[1]`) |

**Placar 31/12/2026:**
- **Perplexity:** **`6/8` (75%)** no blog (**`5× #1`!** — subiu de `4×` para `5× #1`)
- **ChatGPT (logado):** **`3/8` (38%)** nos 8 principais (`2/8` blog + `1/8` só loja; `0/1` bônus pneu verão)
- **Google/Vertex:** **`8/15` (53%)** no total (**`11/15` = 73%** c/ loja; **5× `#1`** incl. Dia 4 e Dia 5!) · nos 8 principais: **`4/8` blog (`6/8` c/ loja)**
- **Combinado (8 prompts × 3 motores = 24):** **`12/24` (`50%`)** no blog (**`15/24` = `62,5%`** com a loja)

---

## 8. 10 Oportunidades de Palavras-Chave & Decisões da Semana (31/12 → 07/01)

### 10 Oportunidades de Palavras-Chave
| # | Palavra-chave | Evidência / Fonte | Página alvo / nova |
|---:|---|---|---|
| 1 | `road bike prices` | GSC: **25 imp.**, pos. `7,6º`, `0` cliques | `/estudos/mercado-bikes-brasil/` |
| 2 | `tabela relação marchas bicicleta` | GSC: **23 imp.**, pos. `15,0º`, `0` cliques | `/calculadoras/relacao-marchas/` |
| 3 | `scott scale 935` | GSC: **1 clique**, 2 imp., pos. `20,5º` | `/bikes/scott/scott-scale-935-2026-thebiker/` |
| 4 | `scott scale 940 peso` | GSC: **7 imp.**, pos. `8,1º`, `0` cliques | `/bikes/scott/scott-scale-940-2026-thebiker/` |
| 5 | `bicicletas mais caras no brasil` | GSC: **8 imp.**, pos. `22,5º`, `0` cliques | `/estudos/mercado-bikes-brasil/` |
| 6 | `bicicletas 2026` | GSC: **6 imp.**, pos. `6,3º`, `0` cliques | `/lancamentos/` |
| 7 | `sensor de potencia` | GSC: **6 imp.**, pos. `7,8º`, `0` cliques | `/guias/sensores-de-potencia/` |
| 8 | `the biker volta redonda` / `the biker shop volta redonda` | GSC: **15 imp.**, pos. `17,6–18,8º` | `/rio-de-janeiro/` + Google Business Profile |
| 9 | `scott addic rc vs foil rc 2027` | Pauta #10 do plano 30d | Nova pauta (03/01) |
| 10 | `shimano 105 di2 vs ultegra di2` | Pauta #11 do plano 30d | Nova pauta (04/01) |

### Decisões Sem 1 → Sem 2 (31/12 → 07/01)
- **3 pautas a priorizar:** `Primeiro pedal do ano` (01/01), `Tabela de tamanhos com calculadora` (02/01 — ataca o miss de calculadora no Perplexity/ChatGPT!) e `Scott Addict RC vs Foil RC` (03/01) + `Shimano 105 Di2 vs Ultegra Di2` (04/01).
- **3 páginas a reotimizar:** `/estudos/mercado-bikes-brasil/` (capturar `road bike prices` e `bicicletas mais caras no brasil`), `/calculadoras/pressao-pneus/` (182 imp., CTR 0,5%) e `/rio-de-janeiro/` (local SEO Volta Redonda / RJ).
- **Correção técnica aplicada hoje:** JSON-LD `oggi-hacker-24`, remoção `promo/` do sitemap, `<title>` ≤ 68c em `/comparar/` e enrichment de 36 descriptions curtas.

---

## 9. Entrega Dia 7/30 + Higiene GitHub Actions

- **Post Dia 7/30:** `_posts/2026-12-31-eventos-bike-virada-comeco-ano-2027.md` (`1.211` palavras, `6` seções, `11` fontes verificadas, `visualDecision 100/100`, carrossel curado em `_data/carousels.yml`, `24` pautas `planned` restantes).
- **Aprendizado do Dia 7:** em categorias sazonais/acessórios, checar JSON-LD + `sharp` + `perceptualHash` antes de redigir barrou 3 ativos sub-HD (`380×540` e `380×380`), 3 itens `OutOfStock`, 1 `HTTP 404` (`capacete-scott-supra-2024-preto`) e 1 duplicata exata `sha256` (`farol-garmin-varia-ut800`). Além disso, excluir `promo/` do build limpou duplicatas, `og:image` e `alt` vazios de uma vez.
- **GitHub Actions (virada de mês):** **1 único push em `thebikerblog`** (agrupando Dia 7/30 + imagens HD + carrossel + 4 correções técnicas + relatório semanal) e **1 único push em `painel-seo-marcus`** (`v24`), com `validate:ci` verde antes do push e automações pausadas (`AUTOMATION_ENABLED != true`).
