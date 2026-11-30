import { useEffect, useRef, useState } from "react";
import {
  activateConsent,
  consentCategories,
  denied,
  hasTracking,
  readConsent,
  saveConsent,
} from "./tracking";
import type { Consent } from "./tracking";

export function PrivacyControls() {
  const [choice, setChoice] = useState<Consent | null>(null);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Consent>(denied);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!hasTracking) return;
    const saved = readConsent();
    if (saved) activateConsent(saved);
    setChoice(saved);
    setReady(true);
  }, []);

  function choose(next: Consent) {
    saveConsent(next);
    setChoice(next);
    dialog.current?.close();
  }

  function openSettings() {
    setDraft(choice ?? denied);
    dialog.current?.showModal();
  }

  return (
    <div className="privacy">
      <details id="privacidade">
        <summary>Privacidade e dados</summary>
        <p>
          O site usa seu nome, objetivo e a faixa escolhida para preparar uma mensagem no WhatsApp.
          Os campos permanecem apenas nesta visita. Por lá, você pode revisar, editar e decidir se
          quer enviar a mensagem à Letícia. O WhatsApp trata dados conforme sua
          <a href="https://www.whatsapp.com/legal/privacy-policy"> política de privacidade</a>.
        </p>
        {hasTracking && (
          <p>
            Se você autorizar, usamos cookies e informações da campanha com Google ou Meta para
            medir visitas, anúncios e interações. Nome, objetivo escolhido, faixa de valor e
            mensagem ficam fora dos eventos de campanha. Você pode ajustar sua escolha a qualquer
            momento.
          </p>
        )}
        <p>
          Para solicitar acesso, correção ou exclusão de dados, fale com a Letícia pelo WhatsApp
          informado nesta página.
        </p>
      </details>
      {ready && (
        <>
          <button className="text-link" type="button" onClick={openSettings}>
            Preferências de cookies
          </button>
          {!choice && (
            <section className="consent-panel" aria-label="Preferências de cookies">
              <p>
                <strong>Cookies opcionais</strong> Usamos medição para entender visitas ou
                campanhas, se você permitir.
              </p>
              <div className="consent-actions">
                <button
                  className="button button--consent"
                  type="button"
                  onClick={() => choose(denied)}
                >
                  Só essenciais
                </button>
                <button
                  className="button button--consent"
                  type="button"
                  onClick={() => choose(consentCategories)}
                >
                  Aceitar opcionais
                </button>
                <button className="text-link" type="button" onClick={openSettings}>
                  Personalizar
                </button>
              </div>
            </section>
          )}
          <dialog ref={dialog} className="consent-dialog" aria-labelledby="consent-heading">
            <h2 id="consent-heading">Preferências de cookies</h2>
            <p>O site e o contato funcionam com qualquer escolha. Os itens abaixo são opcionais.</p>
            {consentCategories.analytics && (
              <label>
                <input
                  type="checkbox"
                  checked={draft.analytics}
                  onChange={(event) => setDraft({ ...draft, analytics: event.target.checked })}
                />{" "}
                Medição de visitas e interações
              </label>
            )}
            {consentCategories.marketing && (
              <label>
                <input
                  type="checkbox"
                  checked={draft.marketing}
                  onChange={(event) => setDraft({ ...draft, marketing: event.target.checked })}
                />{" "}
                Medição e atribuição de anúncios
              </label>
            )}
            <div className="consent-actions">
              <button type="button" className="button button--dark" onClick={() => choose(draft)}>
                Salvar preferências
              </button>
              <button type="button" className="text-link" onClick={() => dialog.current?.close()}>
                Fechar
              </button>
            </div>
          </dialog>
        </>
      )}
    </div>
  );
}
