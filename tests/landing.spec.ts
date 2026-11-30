import { expect, test } from "@playwright/test";

const campaignMode = process.env.QA_MODE === "campaign";
const directMode = process.env.QA_MODE === "direct";
const vendors = /googletagmanager\.com|google-analytics\.com|connect\.facebook\.net/;

test("mobile and desktop layout, primary CTA, FAQ and real testimonials", async ({
  page,
  request,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(vendors, (route) => route.fulfill({ contentType: "text/javascript", body: "" }));

  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  expect(await response.text()).toContain('id="hero-title"');
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const heroForm = page.locator("#top").getByRole("form", { name: "Solicite uma conversa" });
  await expect(heroForm).toHaveCount(1);
  await expect(page.locator("main form")).toHaveCount(1);
  if (campaignMode || directMode) await page.getByRole("button", { name: "Só essenciais" }).click();

  const hero = page.locator(".hero-portrait img");
  await expect
    .poll(() => hero.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await expect
    .poll(() => hero.evaluate((image: HTMLImageElement) => image.currentSrc))
    .toMatch(/\.(avif|webp)$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    page.viewportSize()!.width,
  );
  await page.screenshot({ path: "qa/" + info.project.name + "-hero.png", animations: "disabled" });
  if (!campaignMode && info.project.name === "mobile") {
    await page.locator("#top").screenshot({ path: "qa/mobile-composition.png", scale: "css" });
  }

  await page
    .getByRole("link", { name: "Agendar conversa" })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/#contato$/);
  await expect(page.getByLabel("Nome completo")).toBeVisible();
  await expect(page.getByRole("form", { name: "Solicite uma conversa" })).toBeInViewport();
  await expect(page.locator(".mobile-contact")).not.toBeVisible();
  await page
    .locator("#contato")
    .screenshot({ path: "qa/" + info.project.name + "-contact.png", animations: "disabled" });
  await page
    .locator("#servicos")
    .evaluate((section) => window.scrollTo(0, section.getBoundingClientRect().top + scrollY + 24));
  if (["mobile", "webkit"].includes(info.project.name)) {
    await expect(page.locator(".mobile-contact")).toBeVisible();
  }

  const process = page.locator(".process");
  await expect(process.getByRole("heading", { name: /Seu próximo passo/ })).toBeVisible();
  await expect(process.locator(".steps li")).toHaveCount(3);
  if (["desktop", "firefox"].includes(info.project.name)) {
    const header = (await page.locator(".site-header").boundingBox())!;
    expect(header.height).toBeLessThan(68);
  }
  if (!campaignMode && ["desktop", "mobile"].includes(info.project.name)) {
    await process.screenshot({ path: "qa/" + info.project.name + "-process.png" });
  }

  const faq = page.getByText("O atendimento é online?", { exact: true });
  await faq.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Sim. O atendimento é online", { exact: false })).toBeVisible();
  const proof = page.locator(".message-preview img");
  await expect
    .poll(() => proof.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await expect(proof).toHaveAttribute("src", "/media/wa-2.webp");
  await page.getByRole("button", { name: "Ampliar mensagem original" }).click();
  await expect(page.getByRole("dialog", { name: "Mensagem original" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Mensagem original" })).not.toBeVisible();
  await page.getByRole("button", { name: "Próximo depoimento" }).click();
  await expect(proof).toHaveAttribute("src", "/media/wa-1.webp");
  await expect(page.locator(".testimonial-copy blockquote")).toContainText("minha carteira");
  await page.getByRole("button", { name: "Depoimento anterior" }).click();
  await expect(proof).toHaveAttribute("src", "/media/wa-2.webp");
  await page.locator(".goal-card").filter({ hasText: "Rever a carteira" }).click();
  await expect(page.getByLabel("Seu objetivo")).toHaveValue("revisar");
  await expect(page.getByLabel("Nome completo")).toBeInViewport();
  if (!campaignMode && ["desktop", "mobile"].includes(info.project.name)) {
    const about = page.locator(".about-portrait img");
    await about.scrollIntoViewIfNeeded();
    await expect
      .poll(() => about.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
    await expect
      .poll(() => about.evaluate((image: HTMLImageElement) => image.currentSrc))
      .toContain("leticia-perfil-");
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator(".mobile-contact")).not.toBeVisible();
    await page.screenshot({ path: "qa/" + info.project.name + "-full.png", fullPage: true });
    await page
      .locator(".social-proof")
      .screenshot({ path: "qa/" + info.project.name + "-stories.png" });
    await page
      .locator(".decision-grid")
      .screenshot({ path: "qa/" + info.project.name + "-decision.png" });
  }
  await page.locator(".closing-contact").getByRole("link", { name: "Agendar conversa" }).click();
  await expect(page).toHaveURL(/#contato$/);
  await expect(page.getByLabel("Nome completo")).toBeInViewport();
  expect(errors).toEqual([]);
});

test("default handoff validates input and prepares an editable WhatsApp message", async ({
  page,
  context,
}) => {
  test.skip(campaignMode || directMode);
  const requests: string[] = [];
  await context.route(/https:\/\/wa\.me\//, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ body: "WhatsApp" });
  });
  await page.goto("/?utm_source=meta&utm_campaign=revisao");
  const form = page.getByRole("form", { name: "Solicite uma conversa" });
  await form.getByRole("button", { name: "Agendar conversa" }).click();
  await expect(page.locator("#lead-name:invalid")).toHaveCount(1);
  await form.getByLabel("Nome completo").fill("Dani");
  await form.getByLabel("Seu objetivo").selectOption("revisar");
  await form.getByLabel("WhatsApp", { exact: true }).fill("123");
  await form.getByRole("button", { name: "Agendar conversa" }).click();
  await expect(page.locator("#lead-phone:invalid")).toHaveCount(1);

  await form.getByLabel("WhatsApp", { exact: true }).fill("(24) 98888-8888");
  await form.getByRole("button", { name: "Agendar conversa" }).click();
  await expect(page.getByRole("heading", { name: "Sua mensagem está pronta." })).toBeFocused();
  await expect.poll(() => requests.length).toBe(1);
  const link = new URL(requests[0]);
  expect(link.pathname).toBe("/5524988116465");
  expect(link.searchParams.get("text")).toContain("Dani");
  expect(link.searchParams.get("text")).toContain("revisar minha carteira");
  expect(link.searchParams.get("text")).toContain("+5524988888888");
  await expect(page.getByRole("link", { name: "Abrir WhatsApp", exact: true })).toHaveAttribute(
    "href",
    requests[0],
  );
  await expect(page).toHaveURL(/utm_campaign=revisao/);
});

test("consent blocks vendors and qualified webhook delivery produces one lead event", async ({
  page,
}) => {
  test.skip(!campaignMode);
  let submissions = 0;
  let vendorsLoaded = 0;
  const received: Array<Record<string, unknown>> = [];
  await page.route(vendors, (route) => {
    vendorsLoaded++;
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await page.route("**/api/lead", async (route) => {
    const payload = route.request().postDataJSON();
    received.push(payload);
    submissions++;
    if (submissions === 1)
      await route.fulfill({ status: 502, json: { error: "delivery_unconfirmed" } });
    else await route.fulfill({ json: { received: true, id: payload.id } });
  });

  await page.goto(
    "/?utm_source=meta&utm_medium=cpc&utm_campaign=carteira&utm_content=teste%40example.com",
  );
  await page.getByRole("button", { name: "Só essenciais" }).click();
  expect(vendorsLoaded).toBe(0);
  await page.getByRole("button", { name: "Preferências de cookies" }).click();
  await page.getByRole("checkbox", { name: "Medição de visitas e interações" }).check();
  await page.getByRole("button", { name: "Salvar preferências" }).click();
  await expect.poll(() => vendorsLoaded).toBe(1);

  const form = page.getByRole("form", { name: "Solicite uma conversa" });
  await form.getByLabel("Nome completo").fill("Dani");
  await form.getByLabel("Seu objetivo").selectOption("planejar");
  await form.getByLabel("WhatsApp", { exact: true }).fill("123");
  await form.getByRole("button", { name: "Agendar conversa" }).click();
  await expect(page.locator("#lead-phone:invalid")).toHaveCount(1);
  await form.getByLabel("WhatsApp", { exact: true }).fill("(24) 98888-8888");
  await form.getByRole("button", { name: "Agendar conversa" }).click();
  await expect(page.getByRole("alert")).toContainText("Não foi possível confirmar");
  await form.getByRole("button", { name: "Agendar conversa" }).click();
  await expect(page.getByRole("heading", { name: "Obrigada pelo contato!" })).toBeFocused();

  expect(received).toHaveLength(2);
  expect(received[0].id).toBe(received[1].id);
  expect(received[1].phone).toBe("+5524988888888");
  expect(received[1].campaign).toEqual({
    utm_source: "meta",
    utm_medium: "cpc",
    utm_campaign: "carteira",
  });

  const events = await page.evaluate(
    () => (window.dataLayer ?? []) as Array<Record<string, unknown>>,
  );
  expect(events.filter((entry) => entry.event === "generate_lead")).toEqual([
    expect.objectContaining({
      event_id: received[1].id,
      utm_campaign: "carteira",
      analytics_allowed: true,
      marketing_allowed: false,
    }),
  ]);
  expect(events.filter((entry) => entry.event === "form_submit_qualified")).toHaveLength(1);
  expect(JSON.stringify(events)).not.toMatch(/Dani|988888888|example\.com/);

  await page.getByRole("button", { name: "Preferências de cookies" }).click();
  await page.getByRole("checkbox", { name: "Medição de visitas e interações" }).uncheck();
  await Promise.all([
    page.waitForNavigation(),
    page.getByRole("button", { name: "Salvar preferências" }).click(),
  ]);
  expect(vendorsLoaded).toBe(1);
});

test("direct tags abstain until consent and deduplicate each conversion", async ({
  page,
  context,
}) => {
  test.skip(!directMode);
  const scripts: string[] = [];
  await context.route(vendors, (route) => {
    scripts.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await context.route(/https:\/\/wa\.me\//, (route) => route.fulfill({ body: "WhatsApp" }));
  let id = "";
  await page.route("**/api/lead", (route) => {
    id = route.request().postDataJSON().id;
    return route.fulfill({ json: { received: true, id } });
  });

  await page.goto("/?utm_source=google&utm_campaign=carteira");
  await expect(page.getByRole("button", { name: "Aceitar opcionais" })).toBeVisible();
  expect(scripts).toEqual([]);
  await page.getByRole("button", { name: "Aceitar opcionais" }).click();
  await expect.poll(() => scripts.length).toBe(2);
  expect(scripts).toEqual(
    expect.arrayContaining([
      expect.stringContaining("/gtag/js?id=G-TEST0000"),
      expect.stringContaining("/fbevents.js"),
    ]),
  );

  await page.getByRole("link", { name: "Chamar no WhatsApp" }).click();
  const form = page.getByRole("form", { name: "Solicite uma conversa" });
  await form.getByLabel("Nome completo").fill("Dani");
  await form.getByLabel("Seu objetivo").selectOption("revisar");
  await form.getByLabel("WhatsApp", { exact: true }).fill("(24) 98888-8888");
  await form.getByRole("button", { name: "Agendar conversa" }).click();
  await expect(page.getByRole("heading", { name: "Obrigada pelo contato!" })).toBeVisible();

  const queues = await page.evaluate(() => ({
    google: (window.dataLayer ?? []).map((item) => Array.from(item as ArrayLike<unknown>)),
    meta: window.fbq?.queue ?? [],
  }));
  expect(queues.google.filter((entry) => entry[1] === "whatsapp_click")).toHaveLength(1);
  expect(queues.google.filter((entry) => entry[1] === "generate_lead")).toHaveLength(1);
  expect(queues.google.filter((entry) => entry[1] === "conversion")).toEqual([
    ["event", "conversion", { send_to: "AW-987654321/fake_label", transaction_id: id }],
  ]);
  expect(queues.meta.filter((entry) => entry[1] === "Lead")).toEqual([
    ["track", "Lead", { channel: "webhook" }, { eventID: id }],
  ]);
  expect(JSON.stringify(queues)).not.toMatch(/Dani|988888888/);
});

test("shows the form before the portrait at narrow mobile widths", async ({ page }, info) => {
  test.skip(campaignMode || directMode || !["mobile", "webkit"].includes(info.project.name));

  await page.goto("/");
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const heading = page.locator("#hero-title");
  const cta = page.getByRole("form").getByRole("button", { name: "Agendar conversa" });
  const portrait = page.locator(".hero-portrait");
  await expect(heading).toHaveCSS("font-family", /Inter/);
  await expect(page.locator(".header-action")).not.toBeVisible();
  await expect(portrait.locator("img")).toHaveCSS("object-fit", "contain");
  const proportions = await portrait.locator("img").evaluate((image: HTMLImageElement) => ({
    width: image.naturalWidth,
    height: image.naturalHeight,
  }));
  expect(proportions.height / proportions.width).toBeGreaterThan(1.4);
  await expect
    .poll(() => portrait.locator("img").evaluate((image) => image.currentSrc))
    .toContain("leticia-retrato-");
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 568 });
    await expect(cta).toBeInViewport({ ratio: 1 });
    const button = (await cta.boundingBox())!;
    const photo = (await portrait.boundingBox())!;
    expect(photo.y).toBeGreaterThan(button.y + button.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width === 320) {
      await page.screenshot({ path: "qa/" + info.project.name + "-320.png", scale: "css" });
    }
  }
});

test("reveals sections on scroll and respects reduced motion", async ({ page }, info) => {
  test.skip(campaignMode || directMode || !["desktop", "mobile"].includes(info.project.name));

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const testimonials = page.locator(".testimonials");
  await expect(testimonials).not.toHaveClass(/is-in-view/);
  await testimonials.scrollIntoViewIfNeeded();
  await expect(testimonials).toHaveClass(/is-in-view/);
  await expect(testimonials).toHaveCSS("animation-name", "section-enter");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(testimonials).toHaveCSS("animation-name", "none");
});
