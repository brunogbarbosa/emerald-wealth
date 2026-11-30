export const WHATSAPP_URL = "https://wa.me/5524988116465";

export const goals = {
  comecar: "Quero começar a investir",
  investir_melhor: "Quero investir melhor",
  revisar: "Quero revisar minha carteira",
  construir: "Quero construir patrimônio",
  diversificar: "Quero diversificar meus investimentos",
  aposentadoria: "Quero planejar minha aposentadoria",
  planejar: "Quero organizar meu futuro financeiro",
  outras: "Tenho outras dúvidas",
} as const;

export const investmentRanges = {
  not_defined: "Ainda não tenho um valor definido",
  up_to_10k: "Até R$ 10 mil",
  above_10k_under_50k: "Acima de R$ 10 mil e abaixo de R$ 50 mil",
  "50k_under_100k": "De R$ 50 mil a menos de R$ 100 mil",
  "100k_under_300k": "De R$ 100 mil a menos de R$ 300 mil",
  "300k_under_500k": "De R$ 300 mil a menos de R$ 500 mil",
  "500k_under_1m": "De R$ 500 mil a menos de R$ 1 milhão",
  "1m_plus": "R$ 1 milhão ou mais",
  prefer_not_to_say: "Prefiro informar durante a conversa",
} as const;

export type Goal = keyof typeof goals;
export type InvestmentRange = keyof typeof investmentRanges;

export function isGoal(value: unknown): value is Goal {
  return typeof value === "string" && Object.hasOwn(goals, value);
}

export function isInvestmentRange(value: unknown): value is InvestmentRange {
  return typeof value === "string" && Object.hasOwn(investmentRanges, value);
}

export function validName(name: string) {
  return name.length >= 2 && name.length <= 60 && /^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u.test(name);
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

export function whatsappLink(details?: { name: string; goal: Goal; range: InvestmentRange }) {
  let message = "Olá, Letícia! Gostaria de conversar sobre assessoria de investimentos.";
  if (details) {
    const { name, goal, range } = details;
    const investment =
      range === "prefer_not_to_say"
        ? "Valor para investimento: prefiro informar durante nossa conversa."
        : "Valor disponível ou previsto para investimento: " + investmentRanges[range];
    message = [
      "Olá, Letícia! Tudo bem?",
      "Conheci seu trabalho pelo site e gostaria de entender como funciona a assessoria de investimentos.",
      "Meu nome: " + name,
      "Meu objetivo: " + goals[goal],
      investment,
      "Gostaria de conversar sobre as possibilidades para o meu momento financeiro.",
    ].join("\n\n");
  }
  return WHATSAPP_URL + "?" + new URLSearchParams({ text: message });
}
