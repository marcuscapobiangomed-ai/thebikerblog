# Especificação: Comparador v5 — Atelier Técnico, Showroom 3D/X-Ray & Hub SEO Programático

## Objetivo
Evoluir o comparador do **TheBiker Blog** (`/comparar/`) de uma ferramenta isolada client-side com 8 critérios básicos para um ecossistema completo de decisão técnica, conversão (CRO) e aquisição orgânica (SEO + AI-SEO), mantendo o **White Mode Editorial (`.comparator-studio`)** e 100% de fidelidade factual.

## Descrição Geral
O Comparador v5 expõe os 14 critérios técnicos já auditados na base de bicicletas verificadas (33 modelos Scott, Oggi e TSW), adiciona leitura executiva automática ("Quando escolher cada modelo"), escala visual de nível de grupo (*Spec Tier 1–5*), pontes contextuais para calculadoras e fichas completas, Showroom interativo em 3D CSS Perspective + Lupa 2.5x + Sobreposição Silhueta (X-Ray), e uma arquitetura Hub & Spoke com 10 páginas estáticas de duelos curados em `/comparar/<slug>/` indexadas em `sitemap.xml`, JSON-LD e `llms.txt`.

## Requisitos Indispensáveis

### Frente A — Dados & Pipeline (`build-public-catalog.js`)
1. Preservar integralmente a função `eligible(product, now)` e todos os campos existentes em `_data/catalog-public.json`.
2. Exportar os campos técnicos já validados para cada modelo: `frameTechnology`, `forkModel`, `drivetrainBrand`, `chainrings`, `cassette`, `brakeModel`, `wheelsModel`, `wheelsMaterial`, `tiresModel`, `tireWidthMm` e `tubelessReady`.

### Frente B — Motor do Comparador (`comparator.js` & `comparar.html`)
1. Ampliar `CATEGORY_LABELS` (`mtb-infantil`, `road-aero`) e `PRESET_DUELS` para cobrir Scott, Oggi e TSW.
2. Expandir a matriz comparativa para **14 critérios em 3 grupos**:
   - **01 · Quadro & Rodagem:** Categoria, Material do quadro, Tecnologia do quadro, Garfo / Suspensão, Rodas (com badge de material), Pneus (largura + Tubeless Ready + link para calculadora de pressão).
   - **02 · Transmissão & Freios:** Grupo (com Spec Tier 1–5 visual + rótulo textual), Velocidades, Transmissão, Relação (com índice de marcha mais leve + link para calculadora de marchas), Tipo de freio, Modelo de freio.
   - **03 · Números:** Peso declarado e Preço observado.
3. Bloco executivo factual **"Quando escolher cada modelo"** gerado determinística e exclusivamente a partir das diferenças confirmadas (sem clichês promocionais).
4. Link direto para a ficha documental (`/bikes/<slug>/`) ao lado do CTA da TheBiker Shop com UTM padronizada.
5. Glossário técnico expandido com termos das novas linhas (AXS, T-Type, UDH, Tubeless, HMX, HMF, Avinox, Deore, XT Di2, SLX).

### Frente C — Motion (`animate`) & Showroom 3D/X-Ray (`overdrive` 1A)
1. Envolver atualizações de duelo e filtro `"Só diferenças"` com `document.startViewTransition` (com fallback imediato e respeito a `prefers-reduced-motion`).
2. Evoluir `#bike-zoom-dialog` com 3 modos:
   - **Vista 3D** (`perspective: 1100px`, inclinação física suave via `requestAnimationFrame`, sombra dinâmica e brilho especular sutil; desativado em `pointer: coarse` e `prefers-reduced-motion`).
   - **Lupa 2.5x** (ampliação `2.35x` seguindo ponteiro/toque com reset em 1 clique).
   - **Sobreposição X-Ray** (sobreposição 16:10 de 2 bikes com `<input type="range">` acessível para opacidade, seletor de par quando houver 3 bikes, botão inverter e aviso honesto de enquadramento ilustrativo).

### Frente D — SEO Programático, Sitemap, Schema, Linkagem Interna & AI-SEO (2A)
1. Curadoria de 10 duelos de alta intenção em `_data/comparison-duels.json`.
2. Gerador determinístico `scripts/sync-comparison-pages.mjs` (suporta `--check`) com trava anti-thin-content (ambas as bikes elegíveis no catálogo público e ≥ 3 critérios diferentes confirmados).
3. Gerar 10 páginas estáticas em `comparar/<slug>/index.html` com breadcrumbs, Hero editorial, Answer Block (40–60 palavras), bloco "Quando escolher cada modelo", tabela completa de 14 critérios em HTML puro, CTA para `/comparar/?bikes=a,b`, duelos relacionados e JSON-LD `@graph` (`BreadcrumbList` + `ItemList` + `WebPage`).
4. Gerar `/api/comparisons.json` e referenciá-lo em `llms.txt`.
5. Atualizar `comparar.html` com JSON-LD `@graph` (`BreadcrumbList` + `WebApplication` + `ItemList`), bloco estático de metodologia e grid HTML dos 10 duelos indexáveis.
6. Atualizar `_layouts/product/bike.html` para exibir link `"Comparar →"` nas alternativas da sidebar.
7. Atualizar `scripts/dev-server.js` para servir automaticamente todas as rotas `/comparar/<slug>/` e `/api/comparisons.json`.

## Casos Extremos
- Modelos sem `chainrings`/`cassette` detalhados exibem `"Não informado"` sem falhar no cálculo nem gerar bullets falsos.
- Comparação entre categorias distintas exibe aviso neutro de proposta distinta no bloco executivo.
- Deep link `?bikes=` com ID inválido/removido ignora apenas o ID inválido.
- Em dispositivos touch ou `prefers-reduced-motion`, tilt 3D é desativado mantendo Lupa e X-Ray totalmente operáveis via toque/teclado.

## Fora de Escopo
- Publicação de `"offers"` em Schema JSON-LD enquanto `commerceEnabled: false`.
- Qualquer frase proibida de `forbiddenEditorialBackstage` (`validate-public-artifact.mjs`).
- Geração combinatória em massa (`33 × 32 / 2` páginas) — apenas os 10 duelos curados.
- Bibliotecas externas de 3D/animação (Three.js, GSAP).

## Critérios de Aceitação
- [ ] `docs/specs/comparador-v5-atelier-seo.md` criado.
- [ ] `npm run prepare:derived`, `npm run sync:comparisons`, `npm run check:comparisons`, `npm run check:publication-boundaries`, `npm run audit:seo`, `npm run check:brand`, `npm run validate:data` e `npm test` passam com exit code 0.
- [ ] Inspeção ao vivo no Chrome (desktop `1440×900` e mobile `390×844`) valida `/comparar/`, 14 critérios, Spec Tier, takeaways, Showroom 3D/Lupa/X-Ray e `/comparar/oggi-cattura-pro-vs-scott-spark-rc-comp/`.
