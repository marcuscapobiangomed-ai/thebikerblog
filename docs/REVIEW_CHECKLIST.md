# Checklist de Revisão — TheBikerBlog

## Artigo

- [ ] Título claro e informativo
- [ ] Meta description entre 140–160 caracteres
- [ ] Tags usam o vocabulário controlado
- [ ] Status definido (`draft`, `reviewed` ou `published`)

## Conteúdo

- [ ] Nenhuma alegação não verificada ("testamos" em desk research)
- [ ] Preços têm data e fonte
- [ ] Especificações citam modelo, ano, mercado
- [ ] Comparativos usam fontes equivalentes
- [ ] Nenhuma informação inventada

## Imagens

- [ ] image-manifest.json presente
- [ ] Hero image 1600×900 WebP < 200 KB
- [ ] Alt text preenchido e descritivo
- [ ] Crédito e licença registrados

## Carrossel Instagram & Story

- [ ] Entrada curada criada em `_data/carousels.yml` (`npm run carousel:scaffold -- <slug> --write`)
- [ ] Capa editorial sem packshot branco estourado e primeiro/último slide sendo `cover` / `cta`
- [ ] Fotos reais dos produtos incluídas com preços conferidos (`R$`) quando o post cita 2+ produtos
- [ ] Zero slide de texto corrido longo; `npm run test:carousels` passando sem erros

## Fontes

- [ ] Ficha de pesquisa completa
- [ ] Pelo menos uma fonte oficial (fabricante ou distribuidor)
- [ ] Preço com URL e data de consulta

## Técnico

- [ ] Build Jekyll passa sem erros
- [ ] Frontmatter YAML válido
- [ ] Links funcionando
- [ ] Nenhum placeholder (logo.svg) como imagem principal
