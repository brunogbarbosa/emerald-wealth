import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { ArrowUpRight, Check, ChevronDown, User } from "lucide-react";
import {
  goals,
  investmentRanges,
  isGoal,
  isInvestmentRange,
  validName,
  whatsappLink,
} from "../shared/lead";
import { track } from "./tracking";

export const contactLabel = "Quero falar com a Letícia";

export function WhatsAppLink({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <a
      href={whatsappLink()}
      className={className}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("whatsapp_click", "contact_direct")}
      onAuxClick={(event) => {
        if (event.button === 1) track("whatsapp_click", "contact_direct");
      }}
    >
      {children}
    </a>
  );
}

export function LeadForm({
  selectedGoal,
  onGoalChange,
}: {
  selectedGoal: string;
  onGoalChange: (goal: string) => void;
}) {
  const confirmation = useRef<HTMLHeadingElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const goalInput = useRef<HTMLSelectElement>(null);
  const rangeInput = useRef<HTMLSelectElement>(null);
  const started = useRef(false);
  const prepared = useRef("");
  const lastOpened = useRef(0);
  const [messageReady, setMessageReady] = useState(false);
  const [draft, setDraft] = useState({ name: "", range: "" });

  useEffect(() => {
    if (messageReady) confirmation.current?.focus();
  }, [messageReady]);

  function openWhatsApp() {
    const now = Date.now();
    if (!prepared.current || now - lastOpened.current < 650) return;
    lastOpened.current = now;
    window.open(prepared.current, "_blank", "noopener,noreferrer");
    track("whatsapp_click", "form_whatsapp");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (prepared.current) return;

    const name = (nameInput.current?.value ?? "").trim().replace(/\s+/g, " ");
    const goal = goalInput.current?.value;
    const range = rangeInput.current?.value;

    if (!validName(name)) {
      nameInput.current?.setCustomValidity("Informe seu nome usando letras.");
      nameInput.current?.reportValidity();
      return;
    }
    if (!isGoal(goal)) {
      goalInput.current?.setCustomValidity("Selecione seu principal objetivo.");
      goalInput.current?.reportValidity();
      return;
    }
    if (!isInvestmentRange(range)) {
      rangeInput.current?.setCustomValidity(
        "Selecione uma faixa ou escolha informar durante a conversa.",
      );
      rangeInput.current?.reportValidity();
      return;
    }

    setDraft({ name, range });
    prepared.current = whatsappLink({ name, goal, range });
    track("form_completed", "hero_form");
    setMessageReady(true);
    openWhatsApp();
  }

  function start() {
    if (started.current) return;
    started.current = true;
    track("form_start", "hero_form");
  }

  return messageReady ? (
    <div className="lead-card confirmation" aria-live="polite">
      <Check className="confirmation-icon" size={27} aria-hidden="true" />
      <h2 tabIndex={-1} ref={confirmation}>
        Sua mensagem está pronta.
      </h2>
      <p>Revise a mensagem no WhatsApp e envie para conversar com a Letícia.</p>
      <button className="button button--dark" type="button" onClick={openWhatsApp}>
        Abrir WhatsApp <ArrowUpRight size={18} aria-hidden="true" />
      </button>
      <button
        className="text-link"
        type="button"
        onClick={() => {
          prepared.current = "";
          lastOpened.current = 0;
          setMessageReady(false);
          requestAnimationFrame(() => nameInput.current?.focus());
        }}
      >
        Editar meus dados
      </button>
    </div>
  ) : (
    <form
      className="lead-card"
      method="dialog"
      aria-labelledby="lead-title"
      aria-describedby="lead-description"
      onSubmit={submit}
      onFocus={start}
      onInvalid={() => track("form_validation_error", "hero_form")}
      onInput={(event) => {
        const input = event.target;
        if (input instanceof HTMLInputElement || input instanceof HTMLSelectElement)
          input.setCustomValidity("");
      }}
    >
      <h2 id="lead-title">Vamos conversar sobre seus investimentos?</h2>
      <p id="lead-description">
        Conte um pouco sobre seu momento para conversar comigo pelo WhatsApp.
      </p>
      <div className="field field--name">
        <label htmlFor="lead-name">Seu nome</label>
        <div className="field-select">
          <User size={17} aria-hidden="true" />
          <input
            ref={nameInput}
            id="lead-name"
            autoComplete="given-name"
            placeholder="Como posso chamar você?"
            defaultValue={draft.name}
            required
            minLength={2}
            maxLength={60}
          />
        </div>
      </div>
      <div className="lead-selects">
        <div className="field">
          <label htmlFor="lead-goal">Qual é seu principal objetivo?</label>
          <div className="field-select">
            <select
              ref={goalInput}
              id="lead-goal"
              value={selectedGoal}
              onChange={(event) => {
                onGoalChange(event.currentTarget.value);
                track("objective_selected", "hero_form");
              }}
              required
            >
              <option value="" disabled>
                Selecione seu objetivo
              </option>
              {Object.entries(goals).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <ChevronDown size={18} aria-hidden="true" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="lead-range">Quanto você tem ou pretende investir?</label>
          <div className="field-select">
            <select
              ref={rangeInput}
              id="lead-range"
              defaultValue={draft.range}
              aria-describedby="range-help"
              required
            >
              <option value="" disabled>
                Selecione uma faixa de valor
              </option>
              {Object.entries(investmentRanges).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <ChevronDown size={18} aria-hidden="true" />
          </div>
        </div>
      </div>
      <p className="range-help" id="range-help">
        Considere só o dinheiro para investir nos próximos meses. Você pode informar na conversa.
      </p>
      <button type="submit" className="button button--dark">
        {contactLabel} <ArrowUpRight size={18} aria-hidden="true" />
      </button>
      <p className="form-privacy">
        Sem compromisso. Os dados preparam uma mensagem no WhatsApp para você revisar antes de
        enviar.{" "}
        <a
          href="#privacidade"
          onClick={() => document.getElementById("privacidade")?.setAttribute("open", "")}
        >
          Privacidade
        </a>
      </p>
    </form>
  );
}
