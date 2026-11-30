import { consentCategories, hasTracking } from "./tracking";

export function PrivacyControls() {
  return (
    <div className="privacy">
      <details id="privacidade">
        <summary>Privacidade e dados</summary>
        <p>
          Letícia Cristina usa os dados que você envia para responder ao contato. O WhatsApp trata
          os dados conforme a própria política de privacidade.
        </p>
        {hasTracking && (
          <p>
            Com sua autorização, Google ou Meta recebem informações de campanha para medir visitas
            e cliques. Você pode rever sua escolha em Preferências de cookies.
          </p>
        )}
        <p>Para pedir acesso, correção ou exclusão de dados, fale com a Letícia pelo WhatsApp.</p>
      </details>
      {hasTracking && (
        <>
          <button className="text-link" type="button" data-consent-action="settings" hidden>
            Preferências de cookies
          </button>
          <section className="consent-panel" aria-label="Preferências de cookies" hidden>
            <p>
              <strong>Cookies opcionais</strong> Usamos medição para entender visitas ou campanhas,
              se você permitir.
            </p>
            <div className="consent-actions">
              <button className="button button--consent" type="button" data-consent-action="deny">
                Só essenciais
              </button>
              <button
                className="button button--consent"
                type="button"
                data-consent-action="accept"
              >
                Aceitar opcionais
              </button>
              <button className="text-link" type="button" data-consent-action="custom">
                Personalizar
              </button>
            </div>
          </section>
          <dialog className="consent-dialog" aria-labelledby="consent-heading">
            <h2 id="consent-heading">Preferências de cookies</h2>
            <p>O site e o contato funcionam com qualquer escolha. Os itens abaixo são opcionais.</p>
            {consentCategories.analytics && (
              <label>
                <input type="checkbox" name="analytics" /> Medição de visitas e interações
              </label>
            )}
            {consentCategories.marketing && (
              <label>
                <input type="checkbox" name="marketing" /> Medição e atribuição de anúncios
              </label>
            )}
            <div className="consent-actions">
              <button className="button button--consent" type="button" data-consent-action="save">
                Salvar preferências
              </button>
              <button className="text-link" type="button" data-consent-action="close">
                Fechar
              </button>
            </div>
          </dialog>
        </>
      )}
    </div>
  );
}
