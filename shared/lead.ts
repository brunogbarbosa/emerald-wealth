export const WHATSAPP_URL = "https://wa.me/5524988116465";

export const goals = {
  comecar: "Começar a investir",
  revisar: "Revisar minha carteira",
  planejar: "Planejar um objetivo",
  diversificar: "Diversificar meus investimentos",
} as const;

export type Goal = keyof typeof goals;

export function isGoal(value: unknown): value is Goal {
  return typeof value === "string" && Object.hasOwn(goals, value);
}

export function validName(name: string) {
  return name.length >= 2 && name.length <= 60 && /^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u.test(name);
}

export function brazilianPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  const local = digits.length === 13 && digits.startsWith("55") ? digits.slice(2) : digits;
  return /^[1-9][1-9]9\d{8}$/.test(local) ? "+55" + local : null;
}

export const campaignKeys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_id",
  "utm_term",
  "utm_content",
] as const;

export function cleanCampaign(read: (key: (typeof campaignKeys)[number]) => unknown) {
  const entries = campaignKeys.flatMap((key) => {
    const value = read(key);
    return typeof value === "string" &&
      /^[\p{L}\p{M}\d _().-]{1,120}$/u.test(value) &&
      !/\d{8,}/.test(value) &&
      !/\d{3}\.\d{3}\.\d{3}-\d{2}/.test(value)
      ? [[key, value]]
      : [];
  });
  return Object.fromEntries(entries) as Record<string, string>;
}

export function whatsappLink(name?: string, goal?: Goal, phone?: string) {
  const message =
    name && goal
      ? "Olá, Letícia! Meu nome é " +
        name +
        ". Gostaria de conversar sobre assessoria de investimentos. Minha prioridade é " +
        goals[goal].toLocaleLowerCase("pt-BR") +
        "."
      : "Olá, Letícia! Gostaria de conversar sobre assessoria de investimentos.";
  const callback = phone ? " Meu WhatsApp para retorno é " + phone + "." : "";
  return WHATSAPP_URL + "?" + new URLSearchParams({ text: message + callback });
}
