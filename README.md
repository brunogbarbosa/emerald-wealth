# Letícia Cristina · Assessoria de investimentos

Landing page em Vite e React, pré-renderizada no build. O projeto usa os retratos e os depoimentos existentes e gera imagens AVIF e WebP responsivas.

## Contato pelo WhatsApp

O formulário valida nome, objetivo e faixa de valor. A opção de informar a faixa durante a conversa faz parte do mesmo fluxo. O site prepara a mensagem no navegador e abre o número configurado. O visitante pode revisar e editar o texto no WhatsApp antes de enviá-lo. A página também tem um link de contato direto.

Os dados dos campos ficam na memória da página e fazem parte somente da mensagem encaminhada ao WhatsApp. O atendimento acompanha manualmente as mensagens que chegam. Formulário concluído e WhatsApp aberto medem intenção. Envio da mensagem, recebimento, reuniões e clientes exigem confirmação fora do site.

## Mensuração opcional

| Variável | Uso |
| --- | --- |
| VITE_TRACKING_PRIVACY_REVIEWED | Habilita o consentimento e as tags quando o valor é `true` |
| VITE_GTM_ID | Contêiner Google Tag Manager. Quando definido, controla as tags dos fornecedores |
| VITE_GA4_ID | Google Analytics 4 no modo direto |
| VITE_GOOGLE_ADS_ID | Google Ads no modo direto, para atribuição |
| VITE_META_PIXEL_ID | Meta Pixel no modo direto |

Antes de habilitar as tags, revise o contêiner, o fluxo de dados do GA4 e a configuração do Meta Pixel. Desative coleta automática de interações do formulário, cliques de saída, correspondência avançada e captura de dados fornecidos pelo usuário. Mantenha gravação de sessões fora desta página. Use apenas eventos manuais e parâmetros permitidos. Valide a rede após consentir e preencher o formulário usando dados de teste, com o destino do WhatsApp interceptado.

No GTM, condicione cada acionador a `analytics_allowed` ou `marketing_allowed`. Use `event_id` para deduplicação. Configure a tag Google com envio automático de page_view desativado. Use valores de campanha nas UTMs. A sessão guarda parâmetros UTM aceitos após consentimento. A preferência de cookies pode ser alterada no rodapé.

| Evento | Condição |
| --- | --- |
| lp_page_view / page_view | Visualização após consentimento |
| cta_click | Clique para acessar o formulário |
| objective_selected | Objetivo escolhido, com origem da interação |
| form_start | Primeiro foco no formulário |
| form_validation_error | Validação rejeitou um campo |
| form_completed | Mensagem preparada a partir de um formulário válido |
| whatsapp_click | Abertura pelo formulário ou por contato direto |
| testimonial_open / faq_open | Abertura de mensagem original ou de resposta |

Os eventos usam posição, identificador de deduplicação e atribuição permitida. Nome, objetivo escolhido, patrimônio e URL da mensagem ficam fora dos eventos. No modo direto, o Pixel recebe PageView e WhatsAppClick. No Google Ads, trate a abertura como intenção de contato e mantenha a medição de leads recebidos separada.

- [Guia de publicidade e atuação da CVM](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol178.html)
- [Guia da ANPD sobre cookies e proteção de dados pessoais](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf)
- [Configuração de medição otimizada do Google Analytics](https://developers.google.com/analytics/devguides/config/admin/v1/rest/v1alpha/EnhancedMeasurementSettings)

## Revisão antes da publicação

Confirme com a cliente o texto em primeira pessoa, o modelo de acompanhamento e as condições comerciais que podem ser divulgadas. Confirme com InvestSmart e XP a identificação do intermediário, as credenciais, os materiais de marca, o contato de ouvidoria e as informações de privacidade. Confirme a autorização para divulgar os depoimentos e os respectivos recortes. Valide as tags no ambiente final antes de habilitar a mensuração. Compare variantes de copy e CTA com dados de campanha e avaliação manual dos contatos recebidos.

## Validação remota

O GitHub Actions executa TypeScript, lint, testes unitários do fluxo de WhatsApp, build, Lighthouse e navegação em Chromium, Firefox e WebKit. Os artefatos contêm capturas e métricas de laboratório. O navegador de teste intercepta o WhatsApp e os fornecedores de analytics. As métricas de usuários reais dependem de dados de campo após publicação.
