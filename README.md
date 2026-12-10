# Letícia Cristina · Assessoria de investimentos

Landing page em Vite e React, pré-renderizada no build. O projeto usa os retratos e os depoimentos existentes e gera imagens AVIF e WebP responsivas.

## Contato pelo WhatsApp

O formulário valida nome, objetivo e faixa de valor. A opção de informar a faixa durante a conversa faz parte do mesmo fluxo. O site prepara a mensagem no navegador e abre o número configurado. O visitante pode revisar e editar o texto no WhatsApp antes de enviá-lo. A página também tem um link de contato direto.

Os dados dos campos ficam na memória da página e fazem parte somente da mensagem encaminhada ao WhatsApp. O atendimento acompanha manualmente as mensagens que chegam. Formulário concluído e WhatsApp aberto medem intenção. Envio da mensagem, recebimento, reuniões e clientes exigem confirmação fora do site.

## Mensuração opcional

Na Vercel, configure `VITE_GTM_ID=GTM-5R6RM99N` e `VITE_TRACKING_PRIVACY_REVIEWED=true` no escopo **Production**, após revisar as tags e os acionadores do contêiner. Essas são as únicas variáveis que precisam ser configuradas manualmente para o GTM. Seus valores são incorporados no build.

O site usa o snippet JavaScript do GTM após a autorização de medição ou marketing, com consentimento negado por padrão e atualizado antes do carregamento. O iframe `noscript` fica de fora para que o carregamento dependa da escolha feita na página.

| Variável | Uso |
| --- | --- |
| VITE_TRACKING_PRIVACY_REVIEWED | Habilita o consentimento e as tags quando o valor é `true` |
| VITE_GTM_ID | Contêiner Google Tag Manager. Quando definido, controla as tags dos fornecedores |
| VITE_GA4_ID | Google Analytics 4 no modo direto |
| VITE_GOOGLE_ADS_ID | Google Ads no modo direto, para atribuição |
| VITE_META_PIXEL_ID | Meta Pixel no modo direto |

Antes de habilitar as tags, revise o contêiner, o fluxo de dados do GA4 e a configuração do Meta Pixel. Desative coleta automática de interações do formulário, cliques de saída, correspondência avançada e captura de dados fornecidos pelo usuário. Mantenha gravação de sessões fora desta página. Use apenas eventos manuais e parâmetros permitidos. Valide a rede após consentir e preencher o formulário usando dados de teste, com o destino do WhatsApp interceptado.

No GTM, use os eventos personalizados abaixo e condicione cada acionador a `analytics_allowed = true` ou `marketing_allowed = true`, conforme a finalidade da tag. Configure também as verificações de consentimento aplicáveis à tag. Use `event_id` para deduplicar eventos de interação. Configure a tag Google com envio automático de `page_view` desativado. Use identificadores de campanha sem dados pessoais ou financeiros nas UTMs. A sessão guarda parâmetros UTM aceitos após consentimento. A preferência de cookies pode ser alterada no rodapé.

| Evento | Condição |
| --- | --- |
| lp_consent_update | Atualização das permissões. Use para acompanhar o estado de consentimento |
| lp_page_view | Visualização após consentimento, uma vez por categoria autorizada na visita à página |
| cta_click | Clique para acessar o formulário |
| objective_selected | Objetivo escolhido, com origem da interação |
| form_start | Primeiro foco no formulário |
| form_validation_error | Validação rejeitou um campo |
| form_completed | Formulário validado e concluído na página, com a mensagem preparada para o visitante enviar |
| whatsapp_click | Tentativa de abrir o WhatsApp pelo formulário ou por contato direto |
| testimonial_open | Abertura de uma mensagem original de depoimento |
| faq_open | Abertura de uma resposta na seção de dúvidas |

Os eventos de interação usam posição, identificador de deduplicação e atribuição permitida. Nome, objetivo escolhido, patrimônio e URL da mensagem ficam fora dos eventos. No modo direto, o Google Analytics recebe `page_view` e o Pixel recebe `PageView` e `WhatsAppClick`. A confirmação de envio de uma mensagem ou de recebimento de um lead acontece fora da landing page.

- [Guia de publicidade e atuação da CVM](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol178.html)
- [Guia da ANPD sobre cookies e proteção de dados pessoais](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf)
- [Configuração de medição otimizada do Google Analytics](https://developers.google.com/analytics/devguides/config/admin/v1/rest/v1alpha/EnhancedMeasurementSettings)

## Revisão antes da publicação

Confirme com a cliente o texto em primeira pessoa, o modelo de acompanhamento e as condições comerciais que podem ser divulgadas. Confirme com InvestSmart e XP a identificação do intermediário, as credenciais, os materiais de marca, o contato de ouvidoria e as informações de privacidade. Confirme a autorização para divulgar os depoimentos e os respectivos recortes. Valide as tags no ambiente final antes de habilitar a mensuração. Compare variantes de copy e CTA com dados de campanha e avaliação manual dos contatos recebidos.

## Validação remota

O GitHub Actions executa TypeScript, lint, testes unitários do fluxo de WhatsApp, build, Lighthouse e navegação em Chromium, Firefox e WebKit. Os artefatos contêm capturas e métricas de laboratório. O navegador de teste intercepta o WhatsApp e os fornecedores de analytics. As métricas de usuários reais dependem de dados de campo após publicação.
