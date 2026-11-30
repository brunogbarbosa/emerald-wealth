import { brazilianPhone, cleanCampaign, isGoal, validName } from "../shared/lead.js";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function json(body: object, status: number, headers?: Record<string, string>) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export default {
  async fetch(request: Request) {
    if (request.method !== "POST")
      return json({ error: "method_not_allowed" }, 405, { Allow: "POST" });

    const origin = request.headers.get("origin");
    if (
      request.headers.get("sec-fetch-site") === "cross-site" ||
      (origin && origin !== new URL(request.url).origin)
    ) {
      return json({ error: "forbidden" }, 403);
    }
    if (
      request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json"
    ) {
      return json({ error: "unsupported_media_type" }, 415);
    }
    if (Number(request.headers.get("content-length")) > 4096)
      return json({ error: "payload_too_large" }, 413);

    let data: Record<string, unknown>;
    try {
      const body = await request.text();
      if (body.length > 4096) return json({ error: "payload_too_large" }, 413);
      const parsed = JSON.parse(body);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
        return json({ error: "invalid_data" }, 400);
      data = parsed;
    } catch {
      return json({ error: "invalid_json" }, 400);
    }

    const name = typeof data.name === "string" ? data.name.trim().replace(/\s+/g, " ") : "";
    const phone =
      typeof data.phone === "string" && data.phone.length <= 22 ? brazilianPhone(data.phone) : null;
    const id = data.id;
    if (
      data.nickname ||
      !validName(name) ||
      !phone ||
      !isGoal(data.goal) ||
      typeof id !== "string" ||
      !uuid.test(id)
    ) {
      return json({ error: "invalid_data" }, 422);
    }

    const endpoint = process.env.LEAD_WEBHOOK_URL;
    const token = process.env.LEAD_WEBHOOK_TOKEN;
    if (!endpoint || !endpoint.startsWith("https://") || !token) {
      return json({ error: "capture_unavailable" }, 503);
    }

    const attribution =
      data.campaign && typeof data.campaign === "object"
        ? (data.campaign as Record<string, unknown>)
        : {};

    try {
      const result = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
          "Idempotency-Key": id,
        },
        body: JSON.stringify({
          id,
          name,
          phone,
          goal: data.goal,
          campaign: cleanCampaign((key) => attribution[key]),
        }),
        redirect: "error",
        signal: AbortSignal.timeout(7500),
      });
      const receipt = result.ok ? await result.json() : null;
      if (receipt?.received !== true || receipt.id !== id)
        return json({ error: "delivery_unconfirmed" }, 502);
      return json({ received: true, id }, 200);
    } catch {
      return json({ error: "delivery_unconfirmed" }, 502);
    }
  },
};
