import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function seriousA11y(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations.filter((item) => item.impact === "serious" || item.impact === "critical");
}

async function openAccountMenu(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: /Account/ }).click();
  await expect(page.getByRole("group", { name: "Tema dell'interfaccia" })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("densità tabella e selezione multipla su preventivi, clienti e catalogo", async ({ page }) => {
  await page.goto("/app/quotes");
  await expect(page.getByRole("heading", { level: 1, name: "Preventivi" })).toBeVisible();
  await page.getByRole("button", { name: "Compatta" }).click();
  await expect(page.locator("[data-density='compact']")).toBeVisible();
  await page.getByRole("button", { name: "Normale" }).click();

  const quoteCheck = page.getByRole("checkbox", { name: /Seleziona tutti i preventivi/ });
  if (await quoteCheck.count()) {
    await quoteCheck.check();
    await expect(page.getByRole("region", { name: "Azioni sulla selezione" })).toBeVisible();
    await page.getByRole("button", { name: "Annulla" }).click();
  }

  await page.goto("/app/clients");
  await expect(page.getByRole("heading", { level: 1, name: "Clienti" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Densità tabella" })).toBeVisible();
  const clientCheck = page.getByRole("checkbox", { name: /Seleziona tutti i clienti/ });
  if (await clientCheck.count()) {
    await clientCheck.check();
    await expect(page.getByRole("region", { name: "Azioni sulla selezione" })).toBeVisible();
    await page.getByRole("button", { name: "Annulla" }).click();
  }

  await page.goto("/app/catalog");
  await expect(page.getByRole("heading", { level: 1, name: "Catalogo" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Densità tabella" })).toBeVisible();
});

test("tema scuro sull'app, senza invertire il foglio A4, e axe in chiaro e scuro", async ({ page }) => {
  await page.goto("/app/overview");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await seriousA11y(page)).toEqual([]);

  await openAccountMenu(page);
  await page.getByRole("button", { name: "Scuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await seriousA11y(page)).toEqual([]);

  await page.goto("/app/quotes");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await seriousA11y(page)).toEqual([]);

  const firstQuote = page.locator(".quote-main").first();
  if (await firstQuote.count()) {
    await firstQuote.click();
    await expect(page.locator(".k-page").first()).toBeVisible({ timeout: 15_000 });
    const pageBg = await page.locator(".k-page").first().evaluate((node) => getComputedStyle(node).backgroundColor);
    expect(pageBg).not.toBe("rgb(15, 15, 18)");
    expect(await seriousA11y(page)).toEqual([]);
  }

  await page.goto("/app/overview");
  await openAccountMenu(page);
  await page.getByRole("button", { name: "Chiaro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("la pagina pubblica del preventivo non ha violazioni gravi", async ({ page, request }) => {
  const emails = (await (await request.get("/api/dev/emails")).json()) as Array<{ text: string }>;
  const url = emails.map((item) => item.text.match(/https?:\/\/\S+\/q\/[A-Za-z0-9_-]{43}/)?.[0] ?? "").find(Boolean);
  test.skip(!url, "nessun link pubblico in casella");
  const client = await page.context().browser()!.newContext({ viewport: { width: 1440, height: 900 }, locale: "it-IT" });
  const clientPage = await client.newPage();
  await clientPage.goto(url!);
  await expect(clientPage.locator(".pq:not(.pq-skel)")).toBeVisible();
  const results = await new AxeBuilder({ page: clientPage }).exclude(".qd-stage").analyze();
  expect(results.violations.filter((item) => item.impact === "serious" || item.impact === "critical")).toEqual([]);
  await client.close();
});

test("login e landing restano chiari e con gli stili di route", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator(".auth-screen")).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
  expect(await seriousA11y(page)).toEqual([]);

  await page.goto("/?home=1");
  await expect(page.locator(".lp-page")).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".lp-hero")).toBeVisible();
  const landingBg = await page.locator(".lp, .lp-page").first().evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(["rgba(0, 0, 0, 0)", "transparent"]).not.toContain(landingBg);
});
