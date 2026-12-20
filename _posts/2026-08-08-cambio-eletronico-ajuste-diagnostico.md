---
image_subject_id: "grupo-shimano-105-di2"
layout: post
published: true
editorial_status: "published"
status: "published"
title: "Câmbio eletrônico Shimano Di2: ajuste e diagnóstico"
slug: "cambio-eletronico-ajuste-diagnostico"
date: 2026-08-08
last_modified_at: 2026-12-20
author: "Equipe TheBiker"
reviewed_by: "Equipe TheBiker"
content_type: "guia-tecnico"
audience_segment: "core_technical_cyclists"
audience_intent: "solve_problem"
experience_level_target: "intermediate_advanced"
review_method: "desk-research"
tested_by_thebikerblog: false
ai_assisted: true
brand: "Shimano"
product_name: "Sistema Di2"
model_year: 2024
market: "Brasil"
weight: "Não informado"
weight_source: "Fabricante"
price_min: 579
price_max: 18999
price_currency: "BRL"
price_checked_at: "2026-12-20"
category: "guia-tecnico"
tags: ["ciclismo", "cambio-eletronico", "shimano-di2", "ajuste", "diagnostico"]
description: "Como ajustar e diagnosticar câmbio eletrônico Shimano Di2 sob carga: leitura de LEDs, parafuso B, proteção RD, gancheira e microajuste passo a passo."
direct_answer: "Falhas no Shimano Di2 sob carga devem ser investigadas em ordem: carga da bateria e conexões, alinhamento da gancheira, desgaste de corrente e cassete, parafuso B, batentes e microajuste no modo LED amarelo. Mexer no ajuste eletrônico antes de checar a gancheira mascara desvios mecânicos."
image: "/assets/img/posts/cambio-eletronico-ajuste-diagnostico/hero-1600.webp"
image_mobile: "/assets/img/posts/cambio-eletronico-ajuste-diagnostico/hero-800.webp"
thumbnail: "/assets/img/posts/cambio-eletronico-ajuste-diagnostico/card-640.webp"
image_manifest_version: 2
image_asset_type: "official-product-photo"
image_status: "approved"
image_alt: "Grupo Shimano 105 Di2 em fotografia oficial da TheBiker Shop"
image_caption: "Grupo Shimano 105 Di2, disponível no catálogo da TheBiker Shop."
image_credit: "TheBiker Shop"
image_license: "Uso editorial no blog oficial TheBiker"
affiliate_links: false
editorial_scope: "portfolio"
promoted_brands: ["Shimano", "SRAM"]
context_only_brands: []
portfolio_evidence_url: "https://thebikershop.com.br/componentes/cambio-traseiro/"
portfolio_verified_at: "2026-12-20"
sources:
  - name: "Shimano Di2 Rear Derailleur Dealer's Manual (DM-RARD010-04-ENG)"
    type: "manufacturer"
    url: "https://si.shimano.com/en/pdfs/dm/RARD010/DM-RARD010-04-ENG.pdf"
    accessed_at: "2026-12-14"
  - name: "Shimano E-TUBE Project — Software de Configuração e Firmware"
    type: "manufacturer"
    url: "https://bike.shimano.com/e-tube/project.html"
    accessed_at: "2026-12-14"
  - name: "TheBiker Shop — Câmbios Traseiros"
    type: "store"
    url: "https://thebikershop.com.br/componentes/cambio-traseiro/"
    accessed_at: "2026-12-20"
  - name: "TheBiker Shop — Grupo Shimano 105 Di2"
    type: "store"
    url: "https://thebikershop.com.br/produtos/grupo-shimano-105-di2/"
    accessed_at: "2026-12-20"
  - name: "TheBiker Shop — Grupo Shimano GRX RX820/825 Di2"
    type: "store"
    url: "https://thebikershop.com.br/produtos/grupo-shimano-grx-rx820-825-di2/"
    accessed_at: "2026-12-20"
  - name: "TheBiker Shop — Bateria Shimano Interna BT-DN300 Di2"
    type: "store"
    url: "https://thebikershop.com.br/produtos/bateria-shimano-interna-bt-dn300-di2/"
    accessed_at: "2026-12-20"
  - name: "TheBiker Shop — Carregador Shimano Di2 EC300"
    type: "store"
    url: "https://thebikershop.com.br/produtos/carregador-shimano-di2-ec300/"
    accessed_at: "2026-12-20"
  - name: "TheBiker Shop — Bateria SRAM AXS"
    type: "store"
    url: "https://thebikershop.com.br/produtos/bateria-sram-axs/"
    accessed_at: "2026-12-20"
  - name: "TheBiker Shop — Carregador de Bateria SRAM AXS"
    type: "store"
    url: "https://thebikershop.com.br/produtos/carregador-de-bateria-sram-axs/"
    accessed_at: "2026-12-20"
  - name: "TheBiker Shop — Controle SRAM Pod AXS"
    type: "store"
    url: "https://thebikershop.com.br/produtos/controle-sram-pod-axs/"
    accessed_at: "2026-12-20"
faq:
  - question: "Posso ajustar o câmbio Shimano Di2 sem o aplicativo E-TUBE PROJECT?"
    answer: "Sim. O microajuste de indexação é feito diretamente pelos trocadores após ativar o modo de ajuste (LED amarelo) no botão de função do câmbio. O E-TUBE PROJECT fica para atualização de firmware, leitura de códigos de erro e personalização do Synchro Shift."
  - question: "Por que o câmbio Di2 para de responder após uma queda ou batida?"
    answer: "Provavelmente a proteção RD (Rear Derailleur Protection) desacoplou o motor para evitar danos às engrenagens internas. Para reativar, gire o pedivela em movimento e acione a troca de marcha em modo de ajuste até o sistema realinhar."
  - question: "Com que frequência devo checar corrente e indexação no Di2?"
    answer: "Verifique o desgaste da corrente a cada 500 km e revise a indexação após quedas, transporte da bike ou substituição de corrente e cassete. Com carga baixa (LED vermelho, 1% a 25%), o câmbio pode hesitar sob carga máxima."
---

## Por que o ajuste no cavalete falha quando você sobe em pé

O ajuste fino do <a href="https://thebikershop.com.br/componentes/cambio-traseiro/" class="thebiker-product-link" target="_blank" rel="noopener">câmbio traseiro</a> Shimano Di2 alinha eletronicamente a roldana guia exatamente sob cada pinhão, mas a indexação eletrônica não compensa folgas físicas nem gancheira torta. No cavalete, sem tensão, a <a href="https://thebikershop.com.br/componentes/corrente/" class="thebiker-product-link" target="_blank" rel="noopener">corrente</a> sobe e desce mesmo com pequenos desvios; em uma rampa íngreme ou sprint, a torção do quadro e do triângulo traseiro revela qualquer erro de parafuso B, batente ou alinhamento.

Antes de alterar cliques eletrônicos, confirme o escalonamento da sua bike na [calculadora de relação de marchas](/calculadoras/relacao-marchas/) e compare o comportamento entre grupos no guia [Shimano 105 vs Ultegra](/2026/07/shimano-105-vs-ultegra/).

## Leitura rápida do LED de diagnóstico do câmbio Di2

O LED integrado ao câmbio traseiro funciona como painel de estado da bateria, modo de calibração e proteção contra impactos:

| Cor e padrão do LED | Significado operacional | Ação recomendada |
|---|---|---|
| Verde contínuo | Bateria entre 51% e 100% | Operação normal |
| Verde piscante | Bateria entre 26% e 50% | Programar recarga em breve |
| Vermelho contínuo | Bateria entre 1% e 25% | Recarregar antes de pedais longos; o sistema prioriza o câmbio traseiro perto do fim da carga |
| Amarelo contínuo | Modo de microajuste ativo | Usar os passadores para corrigir a indexação em incrementos finos |
| Vermelho piscante após impacto | Proteção RD ativada ou falha de comunicação | Girar o <a href="https://thebikershop.com.br/componentes/pedivela/" class="thebiker-product-link" target="_blank" rel="noopener">pedivela</a> e acionar trocas ou checar conectores e E-TUBE PROJECT |

## Ordem correta de ajuste passo a passo

O manual técnico da Shimano define uma sequência rígida porque cada regulagem altera o comportamento da seguinte:

1. **Verifique a gancheira e a fixação:** confira com alinhador de gancheira antes de qualquer ajuste eletrônico. Um desvio angular mínimo gera ruído nos pinhões centrais mesmo com microajuste preciso em uma ponta.
2. **Regule o parafuso B (tensão):** coloque a corrente na menor coroa e no maior pinhão. Ajuste o parafuso B até aproximar a roldana superior do maior pinhão sem haver toque ao girar o pedivela.
3. **Ajuste o batente alto (menor pinhão) com folga de sobrecarga:** alinhe a roldana sob o menor pinhão e, em seguida, gire o parafuso de limite alto **uma volta completa no sentido anti-horário**. Essa folga evita que o motor trabalhe contra um batente mecânico rígido.
4. **Ajuste o batente baixo (maior pinhão):** posicione a corrente no maior pinhão e alinhe o parafuso de limite baixo sem forçar o motor contra a raiação.
5. **Execute o microajuste no modo LED amarelo:** desative temporariamente o Synchro Shift (se ativo), coloque a corrente no segundo menor pinhão ou no centro do <a href="https://thebikershop.com.br/componentes/cassetes/" class="thebiker-product-link" target="_blank" rel="noopener">cassete</a>, ative o modo de ajuste até o LED ficar amarelo e ajuste pelos passadores até eliminar ruídos ao subir e descer marchas.
6. **Valide sob carga moderada:** teste em rolo ou subida suave aplicando torque contínuo e refine apenas um ou dois cliques se houver hesitação.

## Os três erros mecânicos que sabotam o Di2

Mesmo com microajuste calibrado e firmware atualizado no E-TUBE PROJECT, três falhas físicas impedem trocas limpas:

- **Corrente e cassete fora de passo:** corrente alongada acima de 0,5% (em sistemas 12v) não assenta nos dentes sob torque elevado e pula nos pinhões mais usados.
- **Gancheira empenada ou eixo solto:** quedas leves, transporte em rack ou apoio pelo câmbio tiram a perpendicularidade da gaiola. Nenhuma correção eletrônica corrige alinhamento angular em todo o cassete.
- **Conexões elétricas frouxas ou oxidadas:** umidade, lavagem com jato de pressão ou maresia — comum em pedais pela orla do [Rio de Janeiro](/rio-de-janeiro/) — causam falhas intermitentes de comunicação com o <a href="https://thebikershop.com.br/componentes/cambio-dianteiro/" class="thebiker-product-link" target="_blank" rel="noopener">câmbio dianteiro</a> e os passadores.

## Proteção RD após impacto e pane no meio do pedal

Se o câmbio parar de responder após bater em uma pedra, buraco ou queda lateral, o sistema provavelmente acionou a proteção RD, que desacopla o motor para poupar as engrenagens internas. Nunca force a gaiola com a mão. Com a roda traseira erguida, gire o pedivela, coloque o sistema no modo de ajuste e acione o comando de troca entre extremos para reacoplar o mecanismo.

Se o sistema apagar completamente em uso na estrada, verifique primeiro a carga pelo LED e o encaixe dos cabos na bateria e no câmbio traseiro. Em nível crítico de bateria, o Di2 desativa primeiro o câmbio dianteiro para preservar últimas trocas atrás e permitir retorno seguro.

## Cuidados de bateria, temperatura e firmware

As baterias de íons de lítio do Di2 perdem eficiência temporária em frio intenso e sofrem queda de torque sob carga quando ficam abaixo de 25%. Para viagens ou períodos parados superiores a 30 dias, armazene com carga intermediária (entre 50% e 60%) e mantenha os contatos limpos e secos. No aplicativo E-TUBE PROJECT, cheque periodicamente atualizações de firmware e códigos de erro armazenados após trocas de peças ou revisões em oficina.

Para manter a bike pronta para serras longas e descidas molhadas, combine a revisão da transmissão com o [guia de manutenção básica](/2026/07/guia-manutencao-basica-bike-estrada/), o [alinhamento de pinça e rotores](/2026/08/alinhamento-pinca-rotores/) e o diagnóstico de folgas em [rolamentos sob carga](/2026/08/rolamentos-sob-carga-diagnostico/). Se está avaliando migrar para transmissão eletrônica, veja também o comparativo [Shimano 105 Di2 vs 105 Mecânico 12v](/2026/12/shimano-105-di2-vs-105-mecanico-12v/).

## Grupos e peças originais Di2 e AXS em estoque na TheBiker Shop (20/12/2026)

Caso o diagnóstico aponte desgaste de bateria, carregador ou comando, ou se você estiver planejando o upgrade para câmbio eletrônico com garantia oficial no Brasil, confira os itens verificados em estoque em **20 de dezembro de 2026**:

| Produto | Marca | Preço (20/12/2026) | Aplicação |
| :--- | :--- | :--- | :--- |
| [Grupo Shimano 105 Di2](https://thebikershop.com.br/produtos/grupo-shimano-105-di2/) | Shimano | **R$ 14.999,00** | Upgrade completo estrada 12v |
| [Grupo Shimano GRX RX820/825 Di2](https://thebikershop.com.br/produtos/grupo-shimano-grx-rx820-825-di2/) | Shimano | **R$ 18.999,00** | Upgrade completo gravel Di2 |
| [Bateria Shimano Interna BT-DN300 Di2](https://thebikershop.com.br/produtos/bateria-shimano-interna-bt-dn300-di2/) | Shimano | **R$ 1.899,00** | Reposição interna Di2 12v |
| [Carregador Shimano Di2 EC300](https://thebikershop.com.br/produtos/carregador-shimano-di2-ec300/) | Shimano | **R$ 579,00** | Recarga direta no câmbio traseiro |
| [Bateria SRAM AXS](https://thebikershop.com.br/produtos/bateria-sram-axs/) | SRAM | **R$ 749,00** | Bateria sobressalente / reposição AXS |
| [Carregador de Bateria SRAM AXS](https://thebikershop.com.br/produtos/carregador-de-bateria-sram-axs/) | SRAM | **R$ 599,00** | Base USB de recarga AXS |
| [Controle SRAM Pod AXS](https://thebikershop.com.br/produtos/controle-sram-pod-axs/) | SRAM | **R$ 1.949,00** | Trocador sem fio MTB/Eagle AXS |

## Fontes e referências técnicas

- [Shimano Di2 Rear Derailleur Dealer's Manual — DM-RARD010-04-ENG (PDF)](https://si.shimano.com/en/pdfs/dm/RARD010/DM-RARD010-04-ENG.pdf) — procedimento oficial de parafuso B, batente alto com folga de sobrecarga, modo de ajuste LED amarelo e reset de proteção RD.
- [Shimano E-TUBE PROJECT — Configuração, Firmware e Diagnóstico](https://bike.shimano.com/e-tube/project.html) — software oficial de emparelhamento, leitura de códigos de erro e atualização do sistema Di2.
- [TheBiker Shop — Câmbios traseiros e componentes de transmissão](https://thebikershop.com.br/componentes/cambio-traseiro/) — catálogo de componentes compatíveis disponíveis no Brasil.
- [TheBiker Shop — Grupo Shimano 105 Di2](https://thebikershop.com.br/produtos/grupo-shimano-105-di2/) — preço e disponibilidade conferidos em 20/12/2026.
- [TheBiker Shop — Grupo Shimano GRX RX820/825 Di2](https://thebikershop.com.br/produtos/grupo-shimano-grx-rx820-825-di2/) — preço e disponibilidade conferidos em 20/12/2026.
- [TheBiker Shop — Bateria Shimano Interna BT-DN300 Di2](https://thebikershop.com.br/produtos/bateria-shimano-interna-bt-dn300-di2/) — preço e disponibilidade conferidos em 20/12/2026.
- [TheBiker Shop — Carregador Shimano Di2 EC300](https://thebikershop.com.br/produtos/carregador-shimano-di2-ec300/) — preço e disponibilidade conferidos em 20/12/2026.
- [TheBiker Shop — Bateria SRAM AXS](https://thebikershop.com.br/produtos/bateria-sram-axs/) — preço e disponibilidade conferidos em 20/12/2026.
- [TheBiker Shop — Carregador de Bateria SRAM AXS](https://thebikershop.com.br/produtos/carregador-de-bateria-sram-axs/) — preço e disponibilidade conferidos em 20/12/2026.
- [TheBiker Shop — Controle SRAM Pod AXS](https://thebikershop.com.br/produtos/controle-sram-pod-axs/) — preço e disponibilidade conferidos em 20/12/2026.
