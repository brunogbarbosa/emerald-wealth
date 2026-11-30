import { expect, test } from "bun:test";
import {
  cleanCampaign,
  goals,
  investmentRanges,
  isGoal,
  isInvestmentRange,
  validName,
  whatsappLink,
} from "../shared/lead";
import type { Goal, InvestmentRange } from "../shared/lead";

test("supports Brazilian names and rejects invalid selections", () => {
  expect(validName("Ana Júlia D’Ávila")).toBe(true);
  expect(validName("123")).toBe(false);
  expect(isGoal("toString")).toBe(false);
  expect(isInvestmentRange("100000")).toBe(false);
});

test("every objective and range can open the same WhatsApp destination with readable text", () => {
  expect(Object.keys(goals)).toHaveLength(8);
  expect(Object.keys(investmentRanges)).toHaveLength(9);
  for (const [goal, objective] of Object.entries(goals)) {
    for (const [range, label] of Object.entries(investmentRanges)) {
      const link = new URL(
        whatsappLink({ name: "Ana Júlia", goal: goal as Goal, range: range as InvestmentRange }),
      );
      const message = link.searchParams.get("text") ?? "";
      expect(link.origin + link.pathname).toBe("https://wa.me/5524988116465");
      expect(message).toContain("Meu nome: Ana Júlia");
      expect(message).toContain("Meu objetivo: " + objective);
      expect(message).toContain(
        range === "prefer_not_to_say" ? "prefiro informar durante nossa conversa" : label,
      );
      expect(message).not.toContain(range);
    }
  }
});

test("campaign attribution rejects contact details and unknown fields", () => {
  const params = new URLSearchParams({
    utm_source: "meta",
    utm_campaign: "carteira_1",
    utm_content: "mail@example.com",
    utm_term: "24988888888",
    range: "100k_under_300k",
  });
  expect(cleanCampaign((key) => params.get(key))).toEqual({
    utm_source: "meta",
    utm_campaign: "carteira_1",
  });
});
