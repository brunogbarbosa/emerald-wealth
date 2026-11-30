import { useEffect, useRef, useState } from "react";
import type { FormEvent, MouseEvent, ReactNode } from "react";
import { ArrowUpRight, Check, ChevronDown, MessageCircle, User } from "lucide-react";
import { brazilianPhone, goals, isGoal, validName, whatsappLink } from "../shared/lead";
import { getCampaign, track } from "./tracking";

const webhookMode = import.meta.env.VITE_LEAD_CAPTURE_MODE === "webhook";

type WhatsAppPosition = "contact_direct" | "form_whatsapp" | "form_error";

function trackWhatsApp(position: WhatsAppPosition) {
  track("whatsapp_click", { position }, "whatsapp:" + position);
}

export function WhatsAppLink({
  children,
  className,
  href = whatsappLink(),
  position,
}: {
  children: ReactNode;
  className?: string;
  href?: string;
  position: WhatsAppPosition;
}) {
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.type !== "auxclick" || event.button === 1) trackWhatsApp(position);
  }

  return (
    <a
      href={href}
      className={className}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      onAuxClick={onClick}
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
  const [state, setState] = useState<"idle" | "pending" | "handoff" | "received" | "error">("idle");
  const [handoffUrl, setHandoffUrl] = useState(whatsappLink());
  const requestId = useRef("");
  const requestInFlight = useRef(false);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const [draft, setDraft] = useState({ name: "", phone: "" });

  useEffect(() => {
    if (state === "handoff" || state === "received") confirmation.current?.focus();
  }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestInFlight.current) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get("name") ?? "")
      .trim()
      .replace(/\s+/g, " ");
    const goal = values.get("goal");
    const nickname = String(values.get("nickname") ?? "");
    const phoneValue = String(values.get("phone") ?? "");
    const phone = brazilianPhone(phoneValue);
    const nameInput = form.elements.namedItem("name") as HTMLInputElement;

    if (!validName(name)) {
      nameInput.setCustomValidity("Digite seu nome usando letras.");
      nameInput.reportValidity();
      return;
    }
    if (!isGoal(goal) || nickname) return;
    if (!phone) {
      const phoneInput = form.elements.namedItem("phone") as HTMLInputElement;
      phoneInput.setCustomValidity("Informe um celular brasileiro com DDD, como (24) 98888-8888.");
      phoneInput.reportValidity();
      return;
    }

    setDraft({ name, phone: phoneValue });
    const link = whatsappLink(name, goal, phone);
    setHandoffUrl(link);

    if (!webhookMode) {
      track("form_submit_qualified", { channel: "whatsapp" }, "form:whatsapp");
      trackWhatsApp("form_whatsapp");
      window.open(link, "_blank", "noopener,noreferrer");
      setState("handoff");
      return;
    }

    requestInFlight.current = true;
    const id = requestId.current || crypto.randomUUID();
    requestId.current = id;
    setState("pending");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name, goal, phone, nickname, campaign: getCampaign() }),
        signal: AbortSignal.timeout(10000),
      });
      const result = response.ok ? await response.json() : null;
      if (result?.received !== true || result.id !== id) throw new Error("Lead not acknowledged");

      track("form_submit_qualified", { channel: "webhook" }, "form:" + id);
      track("generate_lead", { channel: "webhook" }, "lead:" + id, id);
      setState("received");
    } catch {
      setState("error");
    } finally {
      requestInFlight.current = false;
    }
  }

  function handleInput(event: FormEvent<HTMLFormElement>) {
    const input = event.target;
    if (input instanceof HTMLInputElement) input.setCustomValidity("");
    if (state === "error") setState("idle");
    requestId.current = "";
  }

  if (state === "handoff" || state === "received") {
    return (
      <div className="lead-card confirmation" aria-live="polite">
        <Check className="confirmation-icon" size={27} aria-hidden="true" />
        <h2 tabIndex={-1} ref={confirmation}>
          {state === "received" ? "Obrigada pelo contato!" : "Sua mensagem está pronta."}
        </h2>
        <p>
          {state === "received"
            ? "A Letícia vai usar o WhatsApp informado para falar sobre o seu objetivo e combinar o próximo passo."
            : "Envie a mensagem no WhatsApp para a Letícia receber seu pedido de conversa."}
        </p>
        {state === "handoff" && (
          <>
            <WhatsAppLink
              position="form_whatsapp"
              href={handoffUrl}
              className="button button--dark"
            >
              Abrir WhatsApp <ArrowUpRight size={18} aria-hidden="true" />
            </WhatsAppLink>
            <button className="text-link" type="button" onClick={() => setState("idle")}>
              Voltar ao formulário
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <form
      className="lead-card"
      action="/api/lead"
      method="post"
      aria-label="Solicite uma conversa"
      onSubmit={submit}
      onInput={handleInput}
      aria-busy={state === "pending"}
    >
      <fieldset disabled={state === "pending"}>
        <div className="field field--icon">
          <label className="visually-hidden" htmlFor="lead-name">
            Nome completo
          </label>
          <User size={21} aria-hidden="true" />
          <input
            id="lead-name"
            name="name"
            autoComplete="name"
            placeholder="Nome completo"
            defaultValue={draft.name}
            required
            minLength={2}
            maxLength={60}
          />
        </div>
        <div className="field field--icon">
          <label className="visually-hidden" htmlFor="lead-phone">
            WhatsApp
          </label>
          <MessageCircle size={21} aria-hidden="true" />
          <input
            id="lead-phone"
            name="phone"
            autoComplete="tel-national"
            type="tel"
            placeholder="WhatsApp"
            defaultValue={draft.phone}
            required
            maxLength={22}
          />
        </div>
        <div className="field">
          <label htmlFor="lead-goal">Seu objetivo</label>
          <div className="field-select">
            <select
              id="lead-goal"
              name="goal"
              value={selectedGoal}
              onChange={(event) => onGoalChange(event.currentTarget.value)}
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
            <ChevronDown size={20} aria-hidden="true" />
          </div>
        </div>
        <div className="honeypot" aria-hidden="true">
          <label htmlFor="lead-nickname">Apelido</label>
          <input id="lead-nickname" name="nickname" tabIndex={-1} autoComplete="off" />
        </div>
        {state === "error" && (
          <p className="form-error" role="alert">
            Não foi possível confirmar o envio. Tente de novo ou{" "}
            <WhatsAppLink position="form_error" href={handoffUrl}>
              use o WhatsApp
            </WhatsAppLink>
            .
          </p>
        )}
        <button type="submit" className="button button--dark">
          {state === "pending" ? "Enviando…" : "Agendar conversa"}
          <ArrowUpRight size={20} aria-hidden="true" />
        </button>
      </fieldset>
      <p className="form-privacy">
        {webhookMode
          ? "Usamos estes dados para responder ao seu pedido."
          : "Você confere e envia sua mensagem no WhatsApp."}{" "}
        <a
          href="#privacidade"
          onClick={() =>
            document.querySelector<HTMLDetailsElement>("#privacidade")?.setAttribute("open", "")
          }
        >
          Privacidade
        </a>
      </p>
    </form>
  );
}
