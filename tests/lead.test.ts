import { afterEach, describe, expect, it } from "bun:test";
import handler from "../api/lead";

const id = "f024a9d1-d4b4-4ebf-8d5e-e05311d1d18d";
const data = {
  id,
  name: " Dani ",
  goal: "revisar",
  phone: "(24) 98888-8888",
  campaign: { utm_source: "meta", utm_content: "teste@example.com" },
};

const originalFetch = globalThis.fetch;
function request(body: unknown, origin = "https://example.test") {
  return new Request("https://example.test/api/lead", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

afterEach(() => {
  delete process.env.LEAD_WEBHOOK_URL;
  delete process.env.LEAD_WEBHOOK_TOKEN;
  globalThis.fetch = originalFetch;
});

describe("lead endpoint", () => {
  it("validates requests and exposes an unavailable state when no destination is configured", async () => {
    expect((await handler.fetch(new Request("https://example.test/api/lead"))).status).toBe(405);
    expect((await handler.fetch(request(data, "https://other.example.test"))).status).toBe(403);
    expect((await handler.fetch(request({ ...data, phone: "123" }))).status).toBe(422);
    expect((await handler.fetch(request({ ...data, nickname: "Automação" }))).status).toBe(422);
    expect((await handler.fetch(request(data))).status).toBe(503);
  });

  it("passes the same idempotency key and only acknowledges confirmed delivery", async () => {
    process.env.LEAD_WEBHOOK_URL = "https://crm.example.test/leads";
    process.env.LEAD_WEBHOOK_TOKEN = "fake-token";
    const keys: string[] = [];
    let attempts = 0;
    globalThis.fetch = (async (input: string, init?: RequestInit) => {
      expect(input).toBe(process.env.LEAD_WEBHOOK_URL);
      const headers = new Headers(init?.headers);
      keys.push(headers.get("Idempotency-Key") ?? "");
      expect(headers.get("Authorization")).toBe("Bearer fake-token");
      expect(JSON.parse(String(init?.body))).toEqual({
        id,
        name: "Dani",
        phone: "+5524988888888",
        goal: "revisar",
        campaign: { utm_source: "meta" },
      });
      attempts++;
      return attempts === 1
        ? Response.json({ received: false })
        : Response.json({ received: true, id });
    }) as typeof fetch;

    expect((await handler.fetch(request(data))).status).toBe(502);
    expect(await (await handler.fetch(request(data))).json()).toEqual({ received: true, id });
    expect(keys).toEqual([id, id]);
  });
});
