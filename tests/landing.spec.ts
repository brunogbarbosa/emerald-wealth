import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

const campaignMode = process.env.QA_MODE === "campaign";
const directMode = process.env.QA_MODE === "direct";
const vendors = /googletagmanager\.com|google-analytics\.com|connect\.facebook\.net/;

async function captureFullPage(page: Page, width: number) {
  await page.locator(".about-portrait img").scrollIntoViewIfNeeded();
  await page.locator(".message-preview img").scrollIntoViewIfNeeded();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => {})));
    window.scrollTo(0, 0);
  });
  await expect(page.locator(".mobile-contact")).not.toBeVisible();
  await page.screenshot({
    path: "qa/pagina-" + width + "px.png",
    fullPage: true,
    animations: "disabled",
    scale: "css",
  });
}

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
  const heroForm = page
    .locator("#top")
    .getByRole("form", { name: "Vamos conversar sobre seus investimentos?" });
  await expect(heroForm).toHaveCount(1);
  await expect(page.locator(".site-header .wordmark")).toContainText("Letícia Cristina");
  for (const section of [".site-header", "#top"]) {
    await expect(page.locator(section)).not.toContainText(/InvestSmart|XP Investimentos/i);
  }
  await expect(page.locator(".site-footer")).toContainText("InvestSmart");
  await expect(heroForm.getByRole("button", { name: "Quero falar com a Letícia" })).toBeVisible();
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

  if (["mobile", "webkit"].includes(info.project.name)) {
    await page.getByRole("button", { name: "Abrir menu" }).click();
    const menu = page.getByRole("dialog", { name: "Navegação" });
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: "Falar com Letícia" }).click();
    await expect(menu).not.toBeVisible();
  } else {
    await page.locator(".header-action").click();
  }
  await expect(page).toHaveURL(/#contato$/);
  await expect(page.getByLabel("Seu nome")).toBeVisible();
  await expect(
    page.getByRole("form", { name: "Vamos conversar sobre seus investimentos?" }),
  ).toBeInViewport();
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
  await expect(process.getByRole("heading", { name: "Como funciona a assessoria" })).toBeVisible();
  await expect(process.locator(".steps li")).toHaveCount(4);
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
  await expect(proof).toHaveAttribute("src", "/media/wa-2-preview.webp");
  await page.getByRole("button", { name: "Ampliar mensagem original" }).click();
  const message = page.getByRole("dialog", { name: "Mensagem original" });
  await expect(message).toBeVisible();
  await expect(message.getByRole("img")).toHaveAttribute("src", "/media/wa-2.webp");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Mensagem original" })).not.toBeVisible();
  await page.getByRole("button", { name: "Próximo depoimento" }).click();
  await expect(proof).toHaveAttribute("src", "/media/wa-1-preview.webp");
  await expect(page.locator(".testimonial-copy blockquote")).toContainText("minha carteira");
  await page.getByRole("button", { name: "Depoimento anterior" }).click();
  await expect(proof).toHaveAttribute("src", "/media/wa-2-preview.webp");
  await page.locator(".goal-card").filter({ hasText: "Já tenho investimentos" }).click();
  await expect(page.getByLabel("Qual é seu principal objetivo?")).toHaveValue("revisar");
  await expect(page.locator("#lead-range")).toHaveValue("");
  await expect(page.getByLabel("Seu nome")).toBeInViewport();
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
  await page
    .locator(".closing-contact")
    .getByRole("link", { name: "Quero falar com a Letícia" })
    .click();
  await expect(page).toHaveURL(/#contato$/);
  await expect(page.getByLabel("Seu nome")).toBeInViewport();
  expect(errors).toEqual([]);
});

test("checks required fields and hands off qualified details without sending a message", async ({
  page,
  context,
}) => {
  test.skip(campaignMode || directMode);

  const handoffs: string[] = [];
  await context.route("https://wa.me/**", (route) => {
    handoffs.push(route.request().url());
    return route.fulfill({ body: "WhatsApp de teste" });
  });
  const sameOriginPosts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("127.0.0.1"))
      sameOriginPosts.push(request.url());
  });

  await page.clock.setFixedTime(new Date("2026-01-01T12:00:00Z"));
  await page.goto("/?utm_source=meta");
  const form = page.getByRole("form");
  const submit = form.getByRole("button", { name: "Quero falar com a Letícia" });
  await submit.click();
  await expect(page.locator("#lead-name:invalid")).toHaveCount(1);
  await form.getByLabel("Seu nome").fill("123");
  await form.locator("#lead-goal").selectOption("revisar");
  await submit.click();
  await expect(page.locator("#lead-range:invalid")).toHaveCount(1);
  await form.locator("#lead-range").selectOption("prefer_not_to_say");
  await submit.click();
  await expect(page.locator("#lead-name:invalid")).toHaveCount(1);
  await form.getByLabel("Seu nome").fill("Ana Júlia");
  await submit.click();

  await expect(page.getByRole("heading", { name: "Sua mensagem está pronta." })).toBeFocused();
  await expect.poll(() => handoffs.length).toBe(1);
  const link = new URL(handoffs[0]);
  expect(link.pathname).toBe("/5524988116465");
  expect(link.searchParams.get("text")).toContain("Olá, Letícia!");
  expect(link.searchParams.get("text")).toContain("Meu nome: Ana Júlia");
  expect(link.searchParams.get("text")).toContain("Meu objetivo: Quero revisar minha carteira");
  expect(link.searchParams.get("text")).toContain("prefiro informar durante nossa conversa");
  const reopen = page.getByRole("button", { name: "Abrir WhatsApp" });
  const blocked = await reopen.evaluate((button) => {
    let attempts = 0;
    const original = window.open;
    window.open = () => {
      attempts++;
      return null;
    };
    button.click();
    window.open = original;
    return attempts;
  });
  expect(blocked).toBe(0);
  await page.clock.setFixedTime(new Date("2026-01-01T12:00:01Z"));
  await reopen.click();
  await expect.poll(() => handoffs.length).toBe(2);
  expect(sameOriginPosts).toEqual([]);
  const stored = await page.evaluate(() =>
    JSON.stringify({ localStorage, sessionStorage, url: location.href }),
  );
  expect(stored).not.toMatch(/Ana|prefer_not_to_say|revisar/);
  await page.getByRole("button", { name: "Editar meus dados" }).click();
  await expect(form.getByLabel("Seu nome")).toHaveValue("Ana Júlia");
  await expect(form.locator("#lead-range")).toHaveValue("prefer_not_to_say");
  await page.getByRole("link", { name: "Chamar a Letícia no WhatsApp" }).click();
  await expect.poll(() => handoffs.length).toBe(3);
  const directMessage = new URL(handoffs[2]).searchParams.get("text");
  expect(directMessage).toContain("Olá, Letícia!");
  expect(directMessage).not.toMatch(/Ana Júlia|Valor para investimento/);
});

test("consent gates analytics and events contain only generic interactions", async ({
  context,
  page,
}) => {
  test.skip(!campaignMode);
  const scriptRequests: string[] = [];
  await context.route(vendors, (route) => {
    scriptRequests.push(route.request().url());
    return route.fulfill({ body: "", contentType: "text/javascript" });
  });
  await context.route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp de teste" }));
  await page.addInitScript(() => {
    window.dataLayer = [{ event: "preexisting" }];
  });
  await page.goto("/?utm_source=meta&utm_campaign=carteira");
  await page.getByRole("button", { name: "Só essenciais" }).click();
  expect(scriptRequests).toEqual([]);
  expect(await page.evaluate(() => window.dataLayer)).toEqual([{ event: "preexisting" }]);
  await page.getByRole("button", { name: "Preferências de cookies" }).click();
  await page.getByRole("checkbox", { name: "Medição de visitas e interações" }).check();
  await page.getByRole("button", { name: "Salvar preferências" }).click();
  await expect
    .poll(() => scriptRequests)
    .toEqual(["https://www.googletagmanager.com/gtm.js?id=GTM-5R6RM99N"]);
  expect(await page.evaluate(() => window.dataLayer)).toEqual([
    { event: "preexisting" },
    {
      0: "consent",
      1: "default",
      2: {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      },
    },
    { 0: "set", 1: "ads_data_redaction", 2: true },
    {
      0: "consent",
      1: "update",
      2: {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      },
    },
    {
      event: "gtm.js",
      "gtm.start": expect.any(Number),
      analytics_allowed: true,
      marketing_allowed: false,
    },
    { event: "lp_consent_update", analytics_allowed: true, marketing_allowed: false },
    expect.objectContaining({
      event: "lp_page_view",
      analytics_allowed: true,
      marketing_allowed: false,
    }),
  ]);
  await page.getByRole("link", { name: "Quero entender minhas possibilidades" }).click();
  await page.getByRole("form").getByRole("button", { name: "Quero falar com a Letícia" }).click();
  await page.getByLabel("Seu nome").fill("Ana Júlia");
  await page.locator("#lead-goal").selectOption("revisar");
  await page.locator("#lead-range").selectOption("300k_under_500k");
  await page.clock.setFixedTime(new Date("2026-01-01T12:00:00Z"));
  await page.getByRole("button", { name: "Quero falar com a Letícia" }).click();
  await page.clock.setFixedTime(new Date("2026-01-01T12:00:01Z"));
  await page.getByRole("button", { name: "Abrir WhatsApp" }).click();
  await page.getByRole("button", { name: "Ampliar mensagem original" }).click();
  await page.keyboard.press("Escape");
  await page.getByText("O atendimento é online?", { exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => JSON.stringify(window.dataLayer)))
    .toContain("faq_open");
  const events = await page.evaluate(() => JSON.stringify(window.dataLayer));
  const intentionalEvents = await page.evaluate(() =>
    (window.dataLayer ?? []).filter((entry) =>
      ["form_completed", "whatsapp_click"].includes((entry as { event: string }).event),
    ),
  );
  expect(intentionalEvents).toEqual([
    expect.objectContaining({
      event: "form_completed",
      position: "hero_form",
      event_id: expect.any(String),
    }),
    expect.objectContaining({
      event: "whatsapp_click",
      position: "form_whatsapp",
      event_id: expect.any(String),
    }),
  ]);
  for (const name of [
    "lp_page_view",
    "cta_click",
    "form_start",
    "objective_selected",
    "form_completed",
    "form_validation_error",
    "whatsapp_click",
    "testimonial_open",
    "faq_open",
  ])
    expect(events).toContain(name);
  expect(events).toContain("carteira");
  expect(events).not.toMatch(/Ana|300k|revisar|wa\.me|generate_lead|lead_created/);
  expect(scriptRequests).toHaveLength(1);
});

test("GTM loads once across consent changes and stops events after revocation", async ({
  context,
  page,
}) => {
  test.skip(!campaignMode);
  const requests: string[] = [];
  await context.route(vendors, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ body: "", contentType: "text/javascript" });
  });
  await page.addInitScript(() => {
    // Exercise the in-page update path when the browser cannot save preferences.
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "lc-privacy-v1") throw new Error("Storage unavailable");
      setItem.call(this, key, value);
    };
  });
  await page.goto("/");
  const analytics = page.getByRole("checkbox", { name: "Medição de visitas e interações" });
  const marketing = page.getByRole("checkbox", { name: "Medição e atribuição de anúncios" });
  const save = page.getByRole("button", { name: "Salvar preferências" });
  const preferences = page.getByRole("button", { name: "Preferências de cookies" });
  await page.getByRole("button", { name: "Personalizar" }).click();
  await marketing.check();
  await save.click();
  await expect.poll(() => requests).toHaveLength(1);
  expect(await page.evaluate(() => window.dataLayer)).toContainEqual(
    expect.objectContaining({ event: "gtm.js", analytics_allowed: false, marketing_allowed: true }),
  );

  await preferences.click();
  await analytics.check();
  await save.click();
  await preferences.click();
  await save.click();
  await preferences.click();
  await analytics.uncheck();
  await marketing.uncheck();
  await save.click();

  const queue = await page.evaluate(() => window.dataLayer);
  expect(queue?.slice(-2)).toEqual([
    {
      0: "consent",
      1: "update",
      2: {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      },
    },
    { event: "lp_consent_update", analytics_allowed: false, marketing_allowed: false },
  ]);
  const pageViews = queue?.filter((entry) => (entry as { event: string }).event === "lp_page_view");
  expect(pageViews).toEqual([
    expect.objectContaining({ analytics_allowed: false, marketing_allowed: true }),
    expect.objectContaining({ analytics_allowed: true, marketing_allowed: false }),
  ]);
  await page.getByRole("link", { name: "Quero entender minhas possibilidades" }).click();
  expect(await page.evaluate(() => window.dataLayer)).toEqual(queue);
  expect(requests).toEqual(["https://www.googletagmanager.com/gtm.js?id=GTM-5R6RM99N"]);
});

test("direct tags measure intent without a lead conversion", async ({ page, context }) => {
  test.skip(!directMode);
  await context.route(vendors, (route) =>
    route.fulfill({ body: "", contentType: "text/javascript" }),
  );
  await context.route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp de teste" }));
  await page.goto("/");
  expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
  await page.getByRole("button", { name: "Aceitar opcionais" }).click();
  await page.getByLabel("Seu nome").fill("Ana Júlia");
  await page.locator("#lead-goal").selectOption("comecar");
  await page.locator("#lead-range").selectOption("not_defined");
  await page.getByRole("button", { name: "Quero falar com a Letícia" }).click();
  await page.getByRole("button", { name: "Abrir WhatsApp" }).click();
  const queues = await page.evaluate(() => ({
    google: (window.dataLayer ?? []).map((item) => Array.from(item as ArrayLike<unknown>)),
    meta: window.fbq?.queue ?? [],
  }));
  expect(queues.google.filter((entry) => entry[1] === "whatsapp_click")).toHaveLength(1);
  expect(queues.google.filter((entry) => entry[1] === "form_completed")).toHaveLength(1);
  expect(queues.meta.filter((entry) => entry[1] === "WhatsAppClick")).toHaveLength(1);
  expect(JSON.stringify(queues)).not.toMatch(
    /generate_lead|conversion|"Lead"|Ana|not_defined|wa\.me/,
  );
});

test("shows the form before the portrait at narrow mobile widths", async ({ page }, info) => {
  test.skip(campaignMode || directMode || !["mobile", "webkit"].includes(info.project.name));

  await page.goto("/");
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const heading = page.locator("#hero-title");
  const cta = page.getByRole("form").getByRole("button", { name: "Quero falar com a Letícia" });
  const portrait = page.locator(".hero-portrait");
  await expect(heading).toHaveCSS("font-family", /Inter/);
  const quickContact = page.locator(".header-action");
  await expect(quickContact).toBeVisible();
  await expect(portrait.locator("img")).toHaveCSS("object-fit", "contain");
  const proportions = await portrait.locator("img").evaluate((image: HTMLImageElement) => ({
    width: image.naturalWidth,
    height: image.naturalHeight,
  }));
  expect(proportions.height / proportions.width).toBeGreaterThan(1.4);
  await expect
    .poll(() => portrait.locator("img").evaluate((image) => image.currentSrc))
    .toContain("leticia-retrato-");
  for (const width of [320, 360, 375, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 568 });
    await expect(quickContact).toBeInViewport();
    await expect(heading).toBeInViewport();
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

test("desktop and tablet breakpoints preserve the available page width", async ({ page }, info) => {
  test.skip(campaignMode || directMode || info.project.name !== "desktop");
  await page.goto("/");
  for (const width of [768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByRole("form")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if ([768, 1440].includes(width)) await captureFullPage(page, width);
  }
});

test("mobile full-page capture from a fresh visit", async ({ page }, info) => {
  test.skip(campaignMode || directMode || info.project.name !== "mobile");
  await page.goto("/");
  await captureFullPage(page, 390);
});

const investorProfiles = [
  ["Quero começar a investir", "comecar", "up_to_10k", "Até R$ 10 mil"],
  ["Já tenho investimentos", "revisar", "100k_under_300k", "De R$ 100 mil a menos de R$ 300 mil"],
  [
    "Quero construir patrimônio",
    "construir",
    "500k_under_1m",
    "De R$ 500 mil a menos de R$ 1 milhão",
  ],
] as const;

for (const [card, goal, range, label] of investorProfiles) {
  test("opens WhatsApp for the range " + range, async ({ page, context }, info) => {
    test.skip(
      campaignMode || directMode || !["desktop", "mobile", "webkit"].includes(info.project.name),
    );
    const handoffs: string[] = [];
    await context.route("https://wa.me/**", (route) => {
      handoffs.push(route.request().url());
      return route.fulfill({ body: "WhatsApp de teste" });
    });
    await page.goto("/");
    await page.locator(".goal-card").filter({ hasText: card }).click();
    await expect(page.locator("#lead-goal")).toHaveValue(goal);
    await expect(page.locator("#lead-range")).toHaveValue("");
    await page.getByLabel("Seu nome").fill("Hélio D’Ávila");
    await page.locator("#lead-range").selectOption(range);
    await page.getByRole("button", { name: "Quero falar com a Letícia" }).click();
    await expect.poll(() => handoffs.length).toBe(1);
    const destination = new URL(handoffs[0]);
    expect(destination.origin + destination.pathname).toBe("https://wa.me/5524988116465");
    const message = destination.searchParams.get("text") ?? "";
    expect(message).toContain("Meu nome: Hélio D’Ávila");
    expect(message).toContain("Valor disponível ou previsto para investimento: " + label);
    expect(message).not.toContain(range);
  });
}
