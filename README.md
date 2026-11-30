# Letícia Cristina · Assessoria de investimentos

Landing page Vite/React pré-renderizada no build e publicada na Vercel. O repositório já contém os retratos e as mensagens originais usados na página. O build aplica a máscara alfa ao retrato original e gera os formatos e tamanhos de imagem servidos aos navegadores. A máscara precisa ter as mesmas dimensões da foto em src/assets.

## Recebimento dos contatos

O formulário fica no hero e recebe nome completo, WhatsApp e objetivo. Por padrão, ele prepara uma mensagem com os dados preenchidos e abre o WhatsApp da Letícia. O visitante revisa e envia a mensagem no aplicativo. A página mede cliques e formulários preenchidos quando há consentimento, e reserva o evento de lead confirmado para o aceite do destino.

Para receber os pedidos em um CRM ou automação já existente, configure estas variáveis na Vercel e refaça o deploy.

| Variável | Valor |
| --- | --- |
| VITE_LEAD_CAPTURE_MODE | webhook |
| LEAD_WEBHOOK_URL | URL HTTPS do destino, acessível pela função da Vercel |
| LEAD_WEBHOOK_TOKEN | Token Bearer privado do destino |

A função POST /api/lead valida e encaminha os campos id, name, phone, goal e campaign. O telefone usa E.164 e o objetivo é uma chave definida em shared/lead.ts. O destino precisa usar Idempotency-Key para armazenar cada ID uma única vez e responder 2xx com JSON {"received":true,"id":"<mesmo ID>"} após gravar o contato. Deve retornar o mesmo recibo em tentativas com um ID já recebido. A página oferece o WhatsApp se a entrega não puder ser confirmada. Mantenha o token exclusivamente no ambiente da função, sem o prefixo VITE_.

## Mensuração

Configure um dos modos e refaça o deploy.

| Variável | Uso |
| --- | --- |
| VITE_GTM_ID | Contêiner do Google Tag Manager (GTM-…) |
| VITE_GA4_ID | ID do GA4 (G-…) no modo direto |
| VITE_GOOGLE_ADS_ID | ID do Google Ads (AW-…) no modo direto |
| VITE_GOOGLE_ADS_LEAD_LABEL | Rótulo da ação Lead no Google Ads no modo direto |
| VITE_META_PIXEL_ID | ID numérico do Meta Pixel no modo direto |

Com GTM, os quatro IDs do modo direto são dispensáveis. Configure as tags dentro do contêiner sobre os eventos abaixo. A página carrega tags após uma escolha positiva. Use o Consent Mode e condicione cada acionador ao sinal correspondente, analytics_allowed para GA4 e marketing_allowed para Google Ads e Meta. Configure o Google tag com envio automático de page_view desativado e use os eventos do dataLayer para disparar. Em GA4, desative a coleta automática de interações de formulários e cliques de saída se usar os eventos manuais da página.

| Evento | Quando é emitido |
| --- | --- |
| lp_page_view | Visualização depois da autorização de uma categoria, no modo GTM. Use page_location e a categoria correspondente para emitir uma visualização por fornecedor. |
| whatsapp_click | Abertura do WhatsApp, com position indicando o botão |
| form_submit_qualified | Formulário validado para o WhatsApp ou recebido pelo destino configurado |
| generate_lead | Pedido recebido e confirmado pelo webhook |

Em GTM, use event_id como Transaction ID do Google Ads e eventID do Meta Pixel para generate_lead. Mapeie whatsapp_click para um evento de intenção e mantenha-o fora da ação de conversão de leads confirmados. No modo direto, esses mapeamentos são feitos pela página. UTMs aceitas são preservadas na sessão após autorização e podem acompanhar o lead; nome, telefone e objetivo ficam fora das tags. Use apenas valores de campanha nas UTMs.

- [Consent Mode básico do Google](https://developers.google.com/tag-platform/security/concepts/consent-mode)
- [Eventos padrão do Meta Pixel](https://developers.facebook.com/docs/meta-pixel/implementation/pixel-for-official-events/)
- [Resolução CVM 178](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol178.html)
- [Equipe da InvestSmart](https://investsmart.com.br/equipe-compliance/)
- [Ouvidoria XP](https://web.xpi.com.br/xp/documentos/politica-de-ouvidoria/)

## Validação remota

O workflow Validação da landing page executa TypeScript, lint da implementação, testes do endpoint, build, testes de navegação em desktop e mobile e Lighthouse. Os artefatos incluem as capturas de validação e o relatório do Lighthouse. A validação utiliza um receptor simulado para os leads, sem criar contatos na operação real.
