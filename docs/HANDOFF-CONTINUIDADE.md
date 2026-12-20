# Handoff & Plano de Continuidade — TheBiker Blog (Top 1 Brasil & RJ)

**Última atualização:** 20/12/2026  
**Objetivo:** Levar o **TheBiker Blog** (`https://blog.thebiker.com.br/`) ao **Top 1 do Brasil e do Rio de Janeiro** no Google, Bing e assistentes de IA (ChatGPT, Perplexity, Gemini, Copilot), convertendo tráfego qualificado em vendas na loja oficial **`https://thebikershop.com.br/`** (foco total em produtos reais em estoque e lançamentos 2026/2027).

---

## 1. Repositórios & Links ao Vivo

- **Blog principal:** `marcuscapobiangomed-ai/thebikerblog` (`branch main`, HEAD antes deste commit: `a7c83ef2`)
  - URL: `https://blog.thebiker.com.br/`
  - Loja oficial: `https://thebikershop.com.br/` (Volta Redonda, RJ — envio para todo o Brasil)
- **Painel SEO do Marcus (executivo e compartilhável, `noindex,nofollow`):** `marcuscapobiangomed-ai/painel-seo-marcus` (`branch main`, HEAD: `0783695`)
  - URL ao vivo: `https://marcuscapobiangomed-ai.github.io/painel-seo-marcus/`
  - Uso: visão executiva limpa com `Antes → Agora`, resumo semanal e área técnica recolhida no rodapé.
- **Painel SEO da Aline (separado):** `marcuscapobiangomed-ai/painel-seo-aline` (`branch main`, HEAD: `0e92fcc`)

---

## 2. Contas & IDs de Monitoramento

| Plataforma | Identificador / Conta | Status |
| :--- | :--- | :--- |
| **Google Search Console** | `https://blog.thebiker.com.br/` (`marcuscapobiangomed@gmail.com`) | Verificado (`mkJNzb9AFu9YfOskVdsxIUVSgjkZKqkR9vlgVdrpuuc`) |
| **Bing Webmaster Tools** | `https://blog.thebiker.com.br/` (`marcuscapobiangomed@gmail.com`) | Ativo, `sitemap.xml` em `Success` (0 erros) |
| **IndexNow** | Chave `2fca965b5f2146e18601d88d367f7baa` | Automático no deploy (`HTTP 200`, **52 URLs**) |
| **GA4** | Propriedade `546043157` / `G-DHD86P6XDZ` | Consent Mode v2 + `17/17` dimensões personalizadas |
| **Microsoft Clarity** | Projeto `xyo6bi7k8g` | Ativo, `0%` erros de JS |

---

## 3. Onde paramos (Resumo de Resultados — corte 18/12/2026)

- **Artigos publicados:** **27 artigos ativos** (100% com `author: "Equipe TheBiker"`, fotos oficiais em HD da loja, `direct_answer`, FAQs estruturadas e zero marcas concorrentes fora de cobertura).
- **Novos pilares publicados entre 15 e 18/12/2026:**
  1. `scott-scale-2026-910-vs-920-vs-935-vs-940`
  2. `scott-addict-30-vs-addict-50-vs-gravel-30-2026`
  3. `scott-addict-rc-pro-vs-rc-20-di2-2026`
  4. `melhores-bikes-rio-de-janeiro-por-faixa-de-preco-2026`
  5. `onde-comprar-bike-alta-performance-rio-de-janeiro`
  6. `shimano-105-di2-vs-105-mecanico-12v`
  7. `guia-pneus-estrada-gravel-mtb-brasil-2026`
  8. `scott-scale-910-vs-spark-rc-expert-2027-hardtail-ou-full`
  9. `selim-syncros-belcarra-vs-fizik-vento-argo-2026`
  10. `pedal-shimano-m520-vs-xtr-m9100-e-tacos-2026`
- **Catálogo público `/bikes/` e `/api/products.json`:** **11 lançamentos Scott 2026/2027** ativos e revalidados em **18/12/2026** (próxima renovação obrigatória antes de **25/12/2026**, regra de 7 dias).
- **Hubs e ferramentas no ar:** `/lancamentos/`, `/rio-de-janeiro/`, `/rio-de-janeiro/subidas-e-rotas/`, `/estudos/mercado-bikes-brasil/`, `/calculadoras/tamanho-road-bike/`, `/calculadoras/relacao-marchas/`, `/calculadoras/pressao-pneus/`, `/comparar/`, `llms.txt`, `llms-full.txt` e `feed.xml` (`posts_limit: 50`).
- **Métricas reais (evolução até 18/12/2026):**
  - **GSC:** páginas indexadas `11 → 16 (+45%)`; `238` impressões (7d) / `522` (28d) / `1.370` (90d); `404` antigos caindo `9 → 7` (validação ativa, `0` falhas). **100% dos 27 artigos e 11 bikes já foram submetidos à fila prioritária do GSC.**
  - **Bing & IAs (Copilot/Partners):** **`0 → 8` citações de IA** (`3` páginas citadas em média); `33` impressões e `14` keywords já em **Top 1–5**; `52` URLs enviadas via IndexNow.
  - **Clarity:** Quick Backs caiu de `25,0% → 7,69%`; `0%` erros de JS; `3,3 min` de tempo ativo médio.
  - **Core Web Vitals:** LCP `3.120 ms → 796 ms`, FCP `2.572 ms → 532 ms`, CLS/FOUC corrigido (`style.css?v=12` síncrono + `aspect-ratio` nas imagens), contraste WCAG AA+ (`6,13:1` branco `#ffffff` sobre vermelho `#c80000`) e zero links azuis.

---

## 4. Regras Permanentes (Não quebrar!)

Consulte sempre [docs/padrao-editorial-visual-hd.md](padrao-editorial-visual-hd.md):
- **Imagens 100% HD oficiais da `thebikershop.com.br`** (mínimo `800×800 px`, preferência `-1024-1024.webp`; Lanczos3 + WebP `90/88/86` sobre fundo branco `#ffffff`). Já travado em `bot/src/images/official-campaign-image.js`, `bot/src/images/prepare-variants.js` e `bot/config/official-image-sources.json`.
- **Contraste WCAG AA+ e zero links azuis:** botões vermelhos com texto `#ffffff` e links editoriais em `#990000`.
- **Autoria:** manter sempre `author: "Equipe TheBiker"`.
- **Validação obrigatória antes de todo push:**
  ```bash
  npm run links:thebiker && npm run validate:ci
  ```
- **Nunca modificar** `_posts/2026-08-21-reserva-addict-rc-pro-ficha-oficial.md` sem atualizar seu recibo editorial (`receipts:check`).

---

## 5. Próximos Passos Prioritários (Para retomar no novo PC)

1. **[URGENTE — até 25/12/2026] Revalidar preços e HTTP 200 dos 11 lançamentos Scott 2026/2027:**
   - Atualizar `portfolioVerifiedAt` e `updatedAt` nos JSONs em `_data/products/bikes/` para evitar que o catálogo público expire após 7 dias.
   - Rodar `npm run prepare:derived && npm run sync:product-pages && npm run validate:ci`, commitar e dar push.
2. **Coletar nova rodada de métricas (GSC + Bing/IA + Clarity + GA4 `store_click`):**
   - Checar avanço de cliques/CTR, queda dos 7 antigos 404 até `0` e crescimento das citações de IA no Bing/Copilot.
   - Atualizar `marcuscapobiangomed-ai/painel-seo-marcus/index.html` com os números novos e dar push.
3. **Próximo artigo da onda de peças & acessórios em estoque na loja oficial:**
   - **Capacetes Scott & Suportes de Cockpit Syncros:** `Capacete Scott Centric`, ajuste `MRAS`, espuma interna e suportes integrados `Syncros` para Garmin.
   - Após isso: reforçar guias antigos de **rodas de carbono** e **grupos eletrônicos Di2/AXS** com preços/links atualizados de `thebikershop.com.br`.
4. **Autoridade externa (Local SEO RJ & Off-page):**
   - Apontar o **Google Business Profile** da loja (Volta Redonda, RJ) para `/rio-de-janeiro/` e `/lancamentos/`.
   - Divulgar `/rio-de-janeiro/subidas-e-rotas/`, `/calculadoras/pressao-pneus/` e `/estudos/mercado-bikes-brasil/` em grupos de pedal do RJ e Instagram da loja.
5. **Automação semanal (opcional):** configurar rotina via `/schedule` para checar frescor do catálogo, 404s, posições 4–10 no GSC e citações em IAs toda semana.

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
