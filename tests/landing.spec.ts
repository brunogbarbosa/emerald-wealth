import { expect, test } from "@playwright/test";

const campaignMode = process.env.QA_MODE === "campaign";
const directMode = process.env.QA_MODE === "direct";
const vendors = /googletagmanager\.com|google-analytics\.com|connect\.facebook\.net/;

test("shows the offer and WhatsApp action on the first screen", async ({ page, request }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(vendors, (route) => route.fulfill({ contentType: "text/javascript", body: "" }));

  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html).toContain('id="hero-title"');
  expect(html).toContain("https://wa.me/5524988116465");
  await page.goto("/");
  if (campaignMode || directMode) await page.getByRole("button", { name: "Só essenciais" }).click();

  const hero = page.locator(".hero-portrait img");
  const heroAction = page.locator('[data-whatsapp="hero"]');
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Entenda o que vale revisar nos seus investimentos.",
  );
  await expect(heroAction).toBeInViewport({ ratio: 1 });
  await expect(page.locator("nav, main form")).toHaveCount(0);
  await expect
    .poll(() => hero.evaluate((image: HTMLImageElement) => image.currentSrc))
    .toMatch(/\.(avif|webp)$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    page.viewportSize()!.width,
  );
  await page.screenshot({ path: "qa/" + info.project.name + "-hero.png", animations: "disabled" });

  const proof = page.locator(".conversion-details");
  await proof.evaluate((section) =>
    window.scrollTo(0, section.getBoundingClientRect().top + scrollY),
  );
  if (["mobile", "webkit"].includes(info.project.name)) {
    await expect(page.locator(".mobile-contact")).toBeVisible();
  }
  await page.getByText("Ver mensagem original").first().click();
  await expect
    .poll(() =>
      page
        .locator(".testimonial img")
        .first()
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.getByText("Ver mensagem original").first().click();

  const faq = page.getByText("O atendimento pode ser online?", { exact: true });
  await faq.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByText("A Letícia atende online em todo o Brasil", { exact: false }),
  ).toBeVisible();

  const closing = page.locator('[data-whatsapp="closing"]');
  await closing.scrollIntoViewIfNeeded();
  await expect(closing).toBeInViewport();
  await expect(page.locator(".mobile-contact")).not.toBeVisible();
  if (!campaignMode && ["desktop", "mobile"].includes(info.project.name)) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator(".mobile-contact")).not.toBeVisible();
    await page.screenshot({ path: "qa/" + info.project.name + "-full.png", fullPage: true });
  }
  expect(errors).toEqual([]);
});

test("opens the real WhatsApp destination in one click", async ({ page, context }) => {
  test.skip(campaignMode || directMode);
  const requests: string[] = [];
  await context.route(/https:\/\/wa\.me\//, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ body: "WhatsApp" });
  });
  await page.goto("/?utm_source=meta&utm_campaign=revisao");
  await page.locator('[data-whatsapp="hero"]').click();
  await expect.poll(() => requests.length).toBe(1);

  const url = new URL(requests[0]);
  expect(url.pathname).toBe("/5524988116465");
  expect(url.searchParams.get("text")).toContain("assessoria de investimentos");
  expect(url.searchParams.has("utm_campaign")).toBe(false);
  await expect(page).toHaveURL(/utm_campaign=revisao/);
  await expect(page.locator('[data-whatsapp="closing"]')).toHaveAttribute("href", requests[0]);
});

test("keeps the native contact link usable with JavaScript disabled", async ({ browser }, info) => {
  test.skip(campaignMode || directMode || info.project.name !== "desktop");
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL: info.project.use.baseURL,
  });
  await context.route(/https:\/\/wa\.me\//, (route) => route.fulfill({ body: "WhatsApp" }));
  const page = await context.newPage();
  await page.goto("/");
  const [popup] = await Promise.all([
    page.waitForEvent("popup"),
    page.locator('[data-whatsapp="hero"]').click(),
  ]);
  await expect(popup).toHaveURL(/wa\.me\/5524988116465/);
  await context.close();
});

test("GTM honors consent and reports one click with attribution", async ({ page }) => {
  test.skip(!campaignMode);
  let vendorLoads = 0;
  await page.route(vendors, (route) => {
    vendorLoads++;
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });

  await page.goto(
    "/?utm_source=meta&utm_medium=cpc&utm_campaign=carteira&utm_content=teste%40example.com",
  );
  const action = page.locator('[data-whatsapp="hero"]');
  await action.evaluate((element) =>
    element.addEventListener("click", (event) => event.preventDefault()),
  );
  await page.getByRole("button", { name: "Só essenciais" }).click();
  await action.click();
  expect(vendorLoads).toBe(0);
  expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();

  await page.getByRole("button", { name: "Preferências de cookies" }).click();
  await page.getByRole("checkbox", { name: "Medição de visitas e interações" }).check();
  await page.getByRole("button", { name: "Salvar preferências" }).click();
  await expect.poll(() => vendorLoads).toBe(1);
  await action.dblclick();

  const events = await page.evaluate(
    () => (window.dataLayer ?? []) as Array<Record<string, unknown>>,
  );
  expect(events.filter((entry) => entry.event === "whatsapp_click")).toEqual([
    expect.objectContaining({
      position: "hero",
      utm_source: "meta",
      utm_medium: "cpc",
      utm_campaign: "carteira",
      analytics_allowed: true,
      marketing_allowed: false,
    }),
  ]);
  expect(events.some((entry) => entry.event === "generate_lead")).toBe(false);
  expect(JSON.stringify(events)).not.toContain("example.com");

  await page.getByRole("button", { name: "Preferências de cookies" }).click();
  await page.getByRole("checkbox", { name: "Medição de visitas e interações" }).uncheck();
  await Promise.all([
    page.waitForNavigation(),
    page.getByRole("button", { name: "Salvar preferências" }).click(),
  ]);
  expect(vendorLoads).toBe(1);
});

test("direct tags report a click to GA4 and Meta after consent", async ({ page }) => {
  test.skip(!directMode);
  const scripts: string[] = [];
  await page.route(vendors, (route) => {
    scripts.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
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

  const action = page.locator('[data-whatsapp="hero"]');
  await action.evaluate((element) =>
    element.addEventListener("click", (event) => event.preventDefault()),
  );
  await action.dblclick();

  const queues = await page.evaluate(() => ({
    google: (window.dataLayer ?? []).map((item) => Array.from(item as ArrayLike<unknown>)),
    meta: window.fbq?.queue ?? [],
  }));
  expect(queues.google.filter((entry) => entry[1] === "whatsapp_click")).toHaveLength(1);
  expect(queues.meta.filter((entry) => entry[1] === "WhatsAppClick")).toHaveLength(1);
  expect(queues.google.some((entry) => entry[1] === "conversion")).toBe(false);
  expect(queues.meta.some((entry) => entry[1] === "Lead")).toBe(false);
});

test("fits the headline and CTA at common mobile widths", async ({ page }, info) => {
  test.skip(campaignMode || directMode || !["mobile", "webkit"].includes(info.project.name));
  await page.goto("/");
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 568 });
    await expect(page.locator('[data-whatsapp="hero"]')).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width === 320) {
      await page.screenshot({ path: "qa/" + info.project.name + "-320.png", scale: "css" });
    }
  }
});
