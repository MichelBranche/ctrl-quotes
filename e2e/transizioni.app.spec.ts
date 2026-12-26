import { expect, test, type Page } from "@playwright/test";

/**
 * Going back to the Overview from any section: navigation is immediate, then the Overview cards ease in.
 * Covers sidebar links, the logo and the in-page links, and the views with and without their own card choreography.
 */

async function arrivesImmediately(page: Page, from: string, click: () => Promise<void>) {
  await page.goto(from);
  await page.waitForTimeout(400); // entrance done
  await click();
  await expect(page).toHaveURL(/\/app\/overview$/);
  await expect(page.locator(".ov")).toBeVisible();
  await expect(page.locator(".is-leaving, .pt-leaving")).toHaveCount(0);
  await expect.poll(async () => page.locator(".ov-kpi").first().evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
}

const sidebarOverview = (page: Page) => () => page.locator(".sidebar-desktop a.nav-link[href='/app/overview']").click();

test.describe("ritorno all'Overview con transizione", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name.includes("mobile"), "la sidebar desktop serve per il clic");
  });

  const fromPaths = ["/app/quotes", "/app/clients", "/app/catalog", "/app/templates", "/app/quotes/new", "/app/help"] as const;
  for (const from of fromPaths) {
    test(`da ${from}`, async ({ page }) => {
      await arrivesImmediately(page, from, sidebarOverview(page));
    });
  }

  test("verso Preventivi, Clienti e Catalogo le card arrivano e si fermano", async ({ page }) => {
    for (const [to, card] of [
      ["/app/quotes", ".qv-page > .toolbar"],
      ["/app/clients", ".cl-kpi"],
      ["/app/catalog", ".ct-hero"],
      ["/app/templates", ".template-card"],
    ] as const) {
      await page.goto("/app/overview");
      await page.waitForTimeout(400);
      await page.locator(`.sidebar-desktop a.nav-link[href='${to}']`).click();
      await expect(page).toHaveURL(new RegExp(`${to}$`));
      await expect.poll(async () => page.locator(card).first().evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
      await page.goBack();
      await expect(page).toHaveURL(/\/app\/overview$/);
      await expect.poll(async () => page.locator(".ov-kpi").first().evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    }
  });

  test("da Impostazioni e da una sottopagina", async ({ page }) => {
    await arrivesImmediately(page, "/app/settings", sidebarOverview(page));
    await arrivesImmediately(page, "/app/settings/fiscal", sidebarOverview(page));
  });

  test("da Abbonamenti, con il logo", async ({ page }) => {
    await arrivesImmediately(page, "/app/settings/billing", () => page.locator(".sidebar-desktop a.sb-logo").click());
  });

  test("a riposo le ombre non sono tagliate (overflow visibile)", async ({ page }) => {
    await page.goto("/app/overview");
    await page.waitForTimeout(800);
    expect(await page.locator(".ov-stage").evaluate((el) => getComputedStyle(el).overflow)).toBe("visible");
    await page.goto("/app/settings");
    await page.waitForTimeout(800);
    expect(await page.locator(".st-grid").evaluate((el) => getComputedStyle(el).overflow)).toBe("visible");
    for (const [path, stage] of [
      ["/app/quotes", ".qv-page"],
      ["/app/clients", ".clients-page"],
      ["/app/catalog", ".ct-grid"],
      ["/app/templates", ".templates-page"],
      ["/app/quotes/new", ".wizard"],
    ] as const) {
      await page.goto(path);
      await page.waitForTimeout(800);
      expect(await page.locator(stage).evaluate((el) => getComputedStyle(el).overflow)).toBe("visible");
    }
  });

  test("Nuovo preventivo: i passi entrano e la navigazione è immediata", async ({ page }) => {
    await page.goto("/app/quotes/new");
    await page.waitForTimeout(400);
    const card = page.locator(".wizard-card");
    await expect(card).toHaveCount(1);
    await page.getByRole("link", { name: "Gestisci rubrica" }).waitFor();
    await page.locator(".wizard-head .back-link").click();
    await expect(page).toHaveURL(/\/app\/quotes$/);
    await expect(page.locator(".wizard.is-leaving")).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(/\/app\/quotes\/new$/);
    await expect.poll(async () => page.locator(".wizard-card").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test("con reduced motion si cambia pagina subito", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/app/clients");
    await sidebarOverview(page)();
    await expect(page).toHaveURL(/\/app\/overview$/);
    await expect(page.locator(".pt-leaving")).toHaveCount(0);
  });
});
