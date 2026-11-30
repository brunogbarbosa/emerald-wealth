# Letícia Cristina · Assessoria de investimentos

Landing page Vite/React publicada na Vercel. O build pré-renderiza o HTML e gera as imagens responsivas. O navegador carrega um script pequeno para o contato fixo, o consentimento e a mensuração.

## Recebimento dos contatos

A ação da página abre uma mensagem pronta no WhatsApp da Letícia. O visitante revisa e envia a mensagem pelo próprio WhatsApp. O evento whatsapp_click mede a abertura do canal. A recepção da mensagem e a qualificação comercial são verificadas no atendimento.

A função POST /api/lead continua disponível para automações que já a utilizem. A landing page usa o WhatsApp como caminho de contato. Configure LEAD_WEBHOOK_URL com o destino HTTPS e LEAD_WEBHOOK_TOKEN com o token Bearer privado no ambiente da função para integrar um cliente externo.

A função valida e encaminha id, name, phone, goal e campaign. O destino usa Idempotency-Key para gravar cada contato uma única vez e responde com JSON {"received":true,"id":"<mesmo ID>"} após recebê-lo. O token fica exclusivamente no servidor.

## Mensuração

Configure um dos modos na Vercel e refaça o deploy.

| Variável | Uso |
| --- | --- |
| VITE_GTM_ID | Contêiner do Google Tag Manager (GTM-…) |
| VITE_GA4_ID | ID do GA4 (G-…) no modo direto |
| VITE_GOOGLE_ADS_ID | ID do Google Ads (AW-…) no modo direto |
| VITE_META_PIXEL_ID | ID numérico do Meta Pixel no modo direto |

Com GTM, configure as tags no contêiner e use lp_page_view para visualização da página e whatsapp_click para intenção de contato. Cada tag deve respeitar o sinal de consentimento da sua categoria. Configure o Google tag com page_view automático desativado e desative cliques de saída automáticos no GA4 se for medir pelo evento manual.

No modo direto, GA4 recebe whatsapp_click e Meta recebe WhatsAppClick. O clique registra a posição do botão (hero, closing ou sticky). Use uma ação separada para cliques se quiser importá-los no Google Ads. Para mensurar leads confirmados, use a confirmação no atendimento ou um CRM conectado ao canal.

As UTMs válidas são preservadas na sessão após autorização. Os eventos da landing enviam dados de campanha e posição do botão. Nome, telefone e conteúdo da conversa ficam fora das tags.

- [Consent Mode básico do Google](https://developers.google.com/tag-platform/security/concepts/consent-mode)
- [Eventos padrão do Meta Pixel](https://developers.facebook.com/docs/meta-pixel/implementation/pixel-for-official-events/)
- [Resolução CVM 178](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol178.html)
- [Equipe da InvestSmart](https://investsmart.com.br/equipe-compliance/)
- [Ouvidoria XP](https://web.xpi.com.br/xp/documentos/politica-de-ouvidoria/)

## Validação remota

O GitHub Actions verifica TypeScript, lint, API, build, abertura do WhatsApp, layout, consentimento, UTMs e Lighthouse. As chamadas a provedores e a abertura do WhatsApp são simuladas nos testes.
