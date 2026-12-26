import { expect, test } from "@playwright/test";

test("la landing pubblica presenta il prodotto e porta alla registrazione", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/preventivi/i);
  const cta = page.locator(".lp-hero-actions a.lp-btn-lime");
  await expect(cta).toHaveAttribute("href", "/register");

  await page.getByRole("tab", { name: "1. Editor" }).click();
  await expect(page.locator("#lp-hero-panel")).toContainText("Bozza salvata");
  await page.getByRole("tab", { name: "3. Firma & Pagamento" }).click();
  await expect(page.locator("#lp-hero-panel")).toContainText("Paga acconto con Stripe");
  await page.getByRole("button", { name: "Swiss Minimal" }).click();
  await expect(page.locator(".lp-float-cover img")).toHaveAttribute("src", "/landing/tpl-minimal.webp");

  const gallery = page.locator("#template");
  await gallery.scrollIntoViewIfNeeded();
  await expect(gallery).toContainText("Swiss Minimal e Studio Editorial");
  await expect(gallery).toContainText("2 € una tantum");
  await gallery.getByRole("button", { name: "Tech" }).click();
  await expect(gallery.getByRole("option", { name: /Voltage Grid/ })).toBeVisible();
  await expect(gallery.getByRole("option", { name: /Neon Orbit/ })).toBeVisible();
  await expect(gallery.getByRole("option", { name: /Vulcano/ })).toHaveCount(0);
  await gallery.getByRole("option", { name: /Neon Orbit/ }).click();
  await expect(gallery.locator(".lp-gallery-preview h3")).toHaveText("Neon Orbit");
  await expect(gallery.locator(".lp-gallery-kicker")).toHaveText("Business o 2 € una tantum");

  const pricing = page.locator("#prezzi");
  await pricing.scrollIntoViewIfNeeded();
  await expect(pricing.locator(".lp-plan.is-starter .lp-plan-price strong")).toHaveText("9");
  await expect(pricing.locator(".lp-plan.is-pro .lp-plan-price strong")).toHaveText("19");
  await expect(pricing.locator(".lp-plan.is-business .lp-plan-price strong")).toHaveText("49");
  await expect(pricing.locator(".lp-plan.is-starter")).toContainText("2 template inclusi");
  await expect(pricing.locator(".lp-plan.is-pro")).toContainText("5 template inclusi");
  await expect(pricing.locator(".lp-plan.is-business")).toContainText("Tutti i template, anche quelli futuri");
  await expect(pricing.getByText("In arrivo")).toHaveCount(0);
  await pricing.getByRole("button", { name: /Annuale/ }).click();
  await expect(pricing.locator(".lp-plan.is-starter .lp-plan-year")).toContainText("86,40");
  await expect(pricing.locator(".lp-plan.is-pro .lp-plan-year")).toContainText("182,40");
  await expect(pricing.locator(".lp-plan.is-business .lp-plan-year")).toContainText("470,40");

  await expect(page.locator("footer a[href='mailto:hello@ctrlagency.dev']")).toBeVisible();
  await expect(page.locator(".lp-faq a[href='mailto:hello@ctrlagency.dev']")).toBeVisible();
  await expect(page.locator("footer a[href='/privacy']")).toBeVisible();
  await expect(page.locator("footer a[href='https://www.ctrlagency.dev']")).toBeVisible();

  const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
  expect(jsonLd).toContain("SoftwareApplication");
  expect(jsonLd).toContain("FAQPage");
});

test("GSAP trova hero, manifesto e grafico e li anima allo scroll", async ({ page }) => {
  const misses: string[] = [];
  page.on("console", (msg) => {
    const text = msg.text();
    if ((msg.type() === "warning" || msg.type() === "error") && text.includes("Element not found")) {
      misses.push(text);
    }
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/preventivi/i);
  await page.waitForFunction(() => (window as Window & { __lpReady?: boolean }).__lpReady === true);

  const words = page.locator(".lp-manifesto .lp-word");
  await expect(words.first()).toBeVisible();
  await expect
    .poll(async () => Number(await words.first().evaluate((node) => getComputedStyle(node).opacity)))
    .toBeLessThan(0.35);

  await page.locator(".lp-manifesto").evaluate((node) => {
    const rect = node.getBoundingClientRect();
    window.scrollTo(0, window.scrollY + rect.bottom - window.innerHeight * 0.5);
  });
  await expect
    .poll(async () => {
      const opacities = await words.evaluateAll((nodes) => nodes.map((node) => Number(getComputedStyle(node).opacity)));
      return Math.min(...opacities.slice(-4));
    })
    .toBeGreaterThan(0.72);

  const bars = page.locator(".lp-chart-bar");
  await expect
    .poll(async () =>
      bars.first().evaluate((node) => {
        const transform = getComputedStyle(node).transform;
        if (transform === "none") return 1;
        return new DOMMatrix(transform).d;
      }),
    )
    .toBeLessThan(0.2);

  await page.locator(".lp-chart").scrollIntoViewIfNeeded();
  await expect
    .poll(async () =>
      bars.first().evaluate((node) => {
        const transform = getComputedStyle(node).transform;
        if (transform === "none") return 1;
        return new DOMMatrix(transform).d;
      }),
    )
    .toBeGreaterThan(0.95);

  const cover = page.locator(".lp-gallery-preview img");
  await page.locator("#template").scrollIntoViewIfNeeded();
  await expect(cover).toBeVisible();
  const coverBox = await cover.evaluate((node) => {
    const style = getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    return { fit: style.objectFit, ratio: rect.width / rect.height };
  });
  expect(coverBox.fit).toBe("contain");
  expect(coverBox.ratio).toBeGreaterThan(0.68);
  expect(coverBox.ratio).toBeLessThan(0.74);

  expect(misses).toEqual([]);
});

test("Prova gratis naviga subito, senza sipario", async ({ page }) => {
  await page.goto("/");
  await page.locator(".lp-nav-actions a.lp-btn-lime").click();
  await expect(page).toHaveURL(/\/register/);
});

test("l'app resta protetta e la home non reindirizza più al login", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.status()).toBe(200);
  await page.goto("/app/overview");
  await expect(page).toHaveURL(/\/login/);
});

test("un cookie di sessione scaduto non blocca la landing", async ({ page, context, baseURL }) => {
  const url = new URL(baseURL ?? "http://127.0.0.1:3100");
  await context.addCookies([{ name: "better-auth.session_token", value: "scaduto.firma", domain: url.hostname, path: "/" }]);
  await page.goto("/");
  await expect(page).toHaveURL(/\/session-expired/);
  const res = await page.goto("/");
  expect(res?.status()).toBe(200);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/preventivi/i);
  await context.addCookies([{ name: "better-auth.session_token", value: "scaduto.firma", domain: url.hostname, path: "/" }]);
  await page.goto("/?home=1");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/preventivi/i);
});
