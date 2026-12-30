# Padrão Permanente de Qualidade Visual, Contraste e Imagens HD — TheBiker Blog

Este padrão é obrigatório para todos os posts, comparativos, hubs e páginas de catálogo do **TheBiker Blog** (`https://blog.thebiker.com.br/`).

## 1. Imagens oficiais em Alta Definição (HD)
- **Origem obrigatória:** 100% fotos reais de produtos oficiais presentes em `https://thebikershop.com.br/` (ou do fabricante oficial para o mesmo produto ativo na loja).
- **Resolução mínima da fonte:** mínimo `800×800 px` (preferência absoluta pelo master `-1024-1024.webp` do CDN da loja). Miniaturas `-480-0` e `-640-0` são proibidas.
- **Processamento padrão:** redimensionamento Lanczos3 (`sharp.kernel.lanczos3` / `ffmpeg flags=lanczos`) com leve nitidez (`unsharp`), fundo branco puro `#ffffff` sem moldura cinza e exportação WebP de alta qualidade (`quality: 90` hero / `88` mobile / `86` card).
- **Cobertura:** todo artigo novo e toda vitrine de lançamentos deve conter fotos reais dos produtos citados.

## 2. Identidade Visual e Acessibilidade (WCAG AA+)
- **Zero links azuis padrão de navegador (`#0000EE`):** todo link editorial deve usar `var(--accent-dark)` (`#990000`) com sublinhado limpo e hover em `var(--text)`.
- **Contraste de botões e badges (mínimo 4,5:1):** todo elemento com fundo vermelho `var(--accent)` (`#c80000`) ou `var(--accent-dark)` (`#990000`) deve usar texto branco `#ffffff` (contraste `6,13:1`).
- **Autoria institucional:** manter `author: "Equipe TheBiker"` nos artigos do blog.

## 3. Protocolo obrigatório de Skills antes de concluir qualquer publicação
1. **`brand-voice-guidelines` + `copy-editing`:** tipografia oficial, zero marcas concorrentes fora de cobertura esportiva e preços/URLs conferidos ao vivo na `thebikershop.com.br`.
2. **`a11y-debugging`:** validação de contraste WCAG AA+, hierarquia de headings e alvos de clique.
3. **`chrome-devtools`:** inspeção visual e de estilos computados ao vivo no navegador após deploy.
4. **`seo-audit` + `ai-seo` + `cro`:** `direct_answer`, FAQs estruturadas, `npm run links:thebiker`, `npm run validate:ci` (0 erros/avisos) e disparo automático do **IndexNow**.

## 4. Padrão Obrigatório de Carrossel Instagram & Story (`_data/carousels.yml`)
- **Cobertura obrigatória:** todo post publicado a partir de `2026-12-25` deve possuir entrada curada em `_data/carousels.yml` (validado automaticamente por `npm run test:carousels` no CI e em `validate:artifacts`).
- **Capa editorial:** usar foto de cena/editorial de `assets/img/brand/` (ou imagem escura HD) na capa e no `backdrop` — nunca depender de packshot em fundo branco ampliado.
- **Zero slide só-texto corrido:** priorizar cards escaneáveis (`type: "list"` com tags curtas de até 14 chars). Slides `type: "text"` são limitados a no máximo 1 por carrossel e `<= 320` caracteres.
- **Fotos reais dos produtos:** todo post com 2 ou mais fotos no corpo deve incluir ao menos 1 slide `list` exibindo fotos reais dos produtos (`item_bg: "light"` para packshots em fundo branco, preços conferidos em `R$`).
- **Fluxo para novos posts:** gerar o rascunho base com `npm run carousel:scaffold -- <slug> [--write]`, revisar copy/legenda e validar com `npm run test:carousels`.
