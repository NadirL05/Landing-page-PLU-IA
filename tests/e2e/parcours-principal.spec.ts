import { APP_SIGNUP_URL } from "../../config/brand";
import { SOLUTION_PAGES } from "../../config/solutions";
import { APP_URL, BOOKING_URL, expect, readJsonLd, schemaTypes, test } from "./fixtures";

/**
 * Parcours principal (APP_FLOW §2, TESTING §3) :
 * arrivée sur « / » → compréhension (tarifs) → action (RDV Cal.com,
 * souscription, ouverture de l'app). Les sorties externes sont simulées.
 */

test.describe("Parcours principal — accueil", () => {
  test("§3.1 / répond 200, H1 visible, titre contenant le nom du service", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page).toHaveTitle(/Analyse parcellaire/);
  });

  test("§3.2 en-têtes de sécurité présents", async ({ page }) => {
    const response = await page.goto("/");
    const headers = response!.headers();
    expect(headers["content-security-policy"]).toBeTruthy();
    expect(headers["strict-transport-security"]).toContain("max-age=");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
  });

  test("§3.3 JSON-LD : SoftwareApplication avec Découverte 0, Starter 79 et Pro 199", async ({ page }) => {
    await page.goto("/");
    const blocks = await readJsonLd(page);
    expect(schemaTypes(blocks)).toContain("SoftwareApplication");
    const app = blocks.find(
      (b) => (b as Record<string, unknown>)["@type"] === "SoftwareApplication"
    ) as { offers: { name: string; price?: string }[] };
    expect(app.offers.map((o) => o.name)).toEqual(["Découverte", "Starter", "Pro", "Entreprise"]);
    const prices = Object.fromEntries(app.offers.map((o) => [o.name, o.price]));
    expect(prices.Starter).toBe("79");
    expect(prices.Pro).toBe("199");
    // Essai gratuit : seule l'offre Découverte est à 0 (retour de l'essai le 10/12/2026).
    expect(prices.Découverte).toBe("0");
    expect(app.offers.filter((o) => o.price === "0")).toHaveLength(1);
  });

  test("§3.4 sans consentement : aucun traceur GA ni Meta dans le DOM", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
    await expect(page.locator('script[src*="connect.facebook.net"]')).toHaveCount(0);
  });

  test("§3.5 ancre Tarifs : section visible, 4 offres dont l'essai gratuit Découverte", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Navigation principale", exact: true })
      .getByRole("link", { name: "Tarifs" })
      .click();
    await expect(page).toHaveURL(/#tarifs$/);
    const tarifs = page.locator("#tarifs");
    await expect(tarifs).toBeInViewport();
    for (const name of ["Découverte", "Starter", "Pro", "Entreprise"]) {
      await expect(tarifs.getByText(name, { exact: true })).toHaveCount(1);
    }
    await expect(tarifs.getByText("2 analyses offertes (essai gratuit)", { exact: true })).toHaveCount(1);
    await expect(tarifs.getByText(/fenêtre glissante de 30 jours/)).toContainText("l'essai gratuit offre 2 analyses au total");
    // Essai gratuit : un seul CTA d'inscription, vers l'application.
    const trial = tarifs.getByRole("link", { name: "Essayer gratuitement" });
    await expect(trial).toHaveCount(1);
    await expect(trial).toHaveAttribute("href", APP_SIGNUP_URL);
    // Mention fiscale : franchise en base de TVA (art. 293 B du CGI).
    await expect(tarifs.getByText("Prix nets, TVA non applicable, article 293 B du code général des impôts.").first()).toBeVisible();
    // Pas de mention fiscale sur les cartes : 3 offres payantes, pas la Découverte gratuite.
    await expect(tarifs.getByText("Prix nets, TVA non applicable, article 293 B du code général des impôts.", { exact: true })).toHaveCount(3);
    await expect(page.getByText(/hors taxes|TVA 20 %/)).toHaveCount(0);
    // Deux souscriptions (Starter, Pro) + un contact (Entreprise).
    const subscribe = tarifs.getByRole("link", { name: "Souscrire" });
    await expect(subscribe).toHaveCount(2);
    await expect(subscribe.nth(0)).toHaveAttribute("href", `${APP_URL}/checkout/starter`);
    await expect(subscribe.nth(1)).toHaveAttribute("href", `${APP_URL}/checkout/pro`);
    await expect(tarifs.getByRole("link", { name: "Nous contacter" })).toHaveAttribute("href", BOOKING_URL);
  });

  test("§3.6 CTA hero « Prendre rendez-vous » ouvre Cal.com dans un nouvel onglet", async ({ page, context, stubbed }) => {
    await page.goto("/");
    const cta = page.getByRole("main").getByRole("link", { name: /Prendre rendez-vous/ }).first();
    await expect(cta).toHaveAttribute("href", BOOKING_URL);
    await expect(cta).toHaveAttribute("target", "_blank");
    await expect(cta).toHaveAttribute("rel", /noopener/);
    const [popup] = await Promise.all([context.waitForEvent("page"), cta.click()]);
    await popup.waitForLoadState();
    expect(popup.url()).toBe(BOOKING_URL);
    expect(stubbed).toContain(BOOKING_URL);
    // L'onglet d'origine reste sur la landing.
    expect(new URL(page.url()).pathname).toBe("/");
  });

  test("§3.6b CTA hero « Essai gratuit » mène à la page d’inscription", async ({ page, stubbed }) => {
    await page.goto("/");
    const cta = page.getByRole("main").getByRole("link", { name: "Essai gratuit", exact: true }).first();
    await expect(cta).toHaveAttribute("href", APP_SIGNUP_URL);
    await cta.click();
    await expect(page).toHaveURL(APP_SIGNUP_URL);
    expect(stubbed).toContain(APP_SIGNUP_URL);
  });

  test("§3.6c le haut de l'accueil dit que la page et l'extrait du règlement sont cités", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("main section").first();
    await expect(hero).toContainText("la page et l'extrait du règlement sont cités quand ils sont disponibles");
    await expect(hero).toContainText("jamais présentée comme une absence de contrainte");
  });

  test("§3.7 « Souscrire » Pro mène à /checkout/pro de l'application", async ({ page, stubbed }) => {
    await page.goto("/#tarifs");
    const proCard = page
      .locator("#tarifs")
      .locator("div.relative.flex.h-full.flex-col")
      .filter({ has: page.getByText("Pro", { exact: true }) });
    await expect(proCard).toHaveCount(1);
    await proCard.getByRole("link", { name: "Souscrire" }).click();
    await expect(page).toHaveURL(`${APP_URL}/checkout/pro`);
    expect(stubbed).toContain(`${APP_URL}/checkout/pro`);
  });

  test("§3.8 « Ouvrir l'application » (en-tête) mène au tableau de bord", async ({ page, stubbed }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("link", { name: /Ouvrir l.application/ }).click();
    await expect(page).toHaveURL(`${APP_URL}/dashboard`);
    expect(stubbed).toContain(`${APP_URL}/dashboard`);
  });
});

test.describe("Parcours principal — mobile 390×844", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("§3.9 menu mobile : liens Solutions et application", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    const panel = page.locator("#mobile-nav-panel");
    await expect(panel).toBeVisible();
    for (const solution of SOLUTION_PAGES) {
      await expect(panel.getByRole("link", { name: solution.navLabel, exact: true })).toHaveAttribute("href", solution.slug);
    }
    await expect(panel.getByRole("link", { name: /Ouvrir l.application/ })).toHaveAttribute("href", `${APP_URL}/dashboard`);
    await page.getByRole("button", { name: "Fermer le menu" }).click();
    await expect(panel).toHaveCount(0);
  });

  test("M2 : le titre du hero est sous la photo, le bouton principal dans le premier écran", async ({ page }) => {
    await page.goto("/");
    const photo = (await page.locator(".house-photo").boundingBox())!;
    const title = (await page.locator("h1").boundingBox())!;
    const cta = (await page.locator("main").getByRole("link", { name: "Prendre rendez-vous" }).first().boundingBox())!;
    // Les 16 derniers % de la photo sont estompés par son masque.
    expect(title.y).toBeGreaterThanOrEqual(photo.y + photo.height * 0.84);
    expect(cta.y + cta.height).toBeLessThanOrEqual(844);
  });
});

test.describe("Parcours principal — prefers-reduced-motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("§3.10 aucune erreur JS, contenu visible", async ({ page, pageErrors }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      // Les échecs de chargement viennent des requêtes tierces bloquées par la fixture.
      if (msg.type() === "error" && !/Failed to load resource/.test(msg.text())) {
        consoleErrors.push(msg.text());
      }
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1")).toBeVisible();
    await page.locator("#tarifs").scrollIntoViewIfNeeded();
    await expect(page.locator("#tarifs").getByText("Starter", { exact: true })).toBeVisible();
    expect(pageErrors.map((e) => e.message)).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});

test.describe("Parcours principal — tablette 768×1024", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("M2 : photo centrée au-dessus du titre, sans vide à gauche", async ({ page }) => {
    await page.goto("/");
    const photo = (await page.locator(".house-photo").boundingBox())!;
    const title = (await page.locator("h1").boundingBox())!;
    expect(Math.abs(photo.x + photo.width / 2 - 384)).toBeLessThanOrEqual(10);
    expect(photo.width).toBeGreaterThan(768 * 0.9);
    expect(title.y).toBeGreaterThanOrEqual(photo.y + photo.height * 0.84);
  });
});

/** Passe anti-IA (M2, 23/12/2026) : rien n'est masqué en attendant le défilement. */
test.describe("Passe anti-IA (M2)", () => {
  for (const path of ["/", "/bilan-promoteur", "/prospection-fonciere", "/faisabilite-fonciere"]) {
    test(`${path} : texte visible d'emblée, sans tiret cadratin`, async ({ page }) => {
      await page.goto(path);
      const main = page.locator("main");
      await expect(main.locator("h1")).toBeVisible();
      const hidden = await main.locator("*").evaluateAll(
        (nodes) => nodes.filter((node) => getComputedStyle(node).opacity === "0" && node.textContent?.trim()).length
      );
      expect(hidden).toBe(0);
      expect(await main.innerText()).not.toContain("—");
    });
  }
});
