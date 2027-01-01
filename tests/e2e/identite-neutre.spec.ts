import { inflateRawSync } from "node:zlib";
import { APP_URL, BRAND_URL, expect, test } from "./fixtures";

/**
 * Transition de l'identité produit (AGE-211) : l'ancien nom ne doit plus
 * apparaître dans ce que le site sert. Seule exception : l'adresse de
 * l'application (APP_URL), tant que son origine neutre n'est pas prête.
 */
const OLD_NAME = /fonciable/i;
const withoutAppUrl = (text: string) => text.replaceAll(APP_URL, "");

test("toutes les pages du sitemap : HTML servi sans l'ancien nom", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toMatch(OLD_NAME);
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs.length).toBeGreaterThan(20);
  for (const loc of locs) {
    const html = await (await request.get(loc.slice(BRAND_URL.length) || "/")).text();
    expect(withoutAppUrl(html).match(OLD_NAME), loc).toBeNull();
  }
});

test("fichiers publics, cartes de découverte et page 404 sans l'ancien nom", async ({ request }) => {
  for (const path of [
    "/robots.txt",
    "/llms.txt",
    "/rsl.xml",
    "/schema/faq.json",
    "/schema/organization.json",
    "/schema/software-application.json",
    "/schema/website.json",
    "/demonstration.html",
    "/.well-known/mcp/server-card.json",
    "/.well-known/agent-skills/index.json",
    "/page-inexistante",
  ]) {
    const text = await (await request.get(path)).text();
    expect(withoutAppUrl(text), path).not.toMatch(OLD_NAME);
  }
});

test("modèle Excel : aucune partie du classeur ne porte l'ancien nom", async ({ request }) => {
  const file = await (await request.get("/modeles/bilan-promoteur-exemple-fictif.xlsx")).body();
  // Lecture du répertoire central ZIP, sans dépendance supplémentaire.
  const end = file.lastIndexOf(Buffer.from("PK\x05\x06", "latin1"));
  let cursor = file.readUInt32LE(end + 16);
  const count = file.readUInt16LE(end + 10);
  expect(count).toBeGreaterThan(5);
  for (let i = 0; i < count; i++) {
    const method = file.readUInt16LE(cursor + 10);
    const size = file.readUInt32LE(cursor + 20);
    const nameLength = file.readUInt16LE(cursor + 28);
    const local = file.readUInt32LE(cursor + 42);
    const name = file.subarray(cursor + 46, cursor + 46 + nameLength).toString();
    const start = local + 30 + file.readUInt16LE(local + 26) + file.readUInt16LE(local + 28);
    const raw = file.subarray(start, start + size);
    expect((method === 8 ? inflateRawSync(raw) : raw).toString("utf8"), name).not.toMatch(OLD_NAME);
    cursor += 46 + nameLength + file.readUInt16LE(cursor + 30) + file.readUInt16LE(cursor + 32);
  }
});

test("anciens médias et ancien logo retirés (URL directes en 404)", async ({ request }) => {
  for (const path of [
    "/demonstration/video.mp4",
    "/demonstration/captions.vtt",
    "/demonstration/vignette.jpg",
    "/demonstration/icone.png",
    "/brand/fonciable-logo.png",
  ]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("badge tiers retiré : aucun appel, même avec le consentement marketing", async ({ page, stubbed, blocked }) => {
  await page.addInitScript(() => {
    (window as unknown as { dataLayer: unknown[] }).dataLayer = [
      ["consent", "update", { ad_storage: "granted", ad_user_data: "granted", analytics_storage: "denied" }],
    ];
  });
  const response = await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(response!.headers()["content-security-policy"]).not.toContain("lafabriquedunet");
  await expect(page.locator('a[href*="lafabriquedunet"], script[src*="lafabriquedunet"]')).toHaveCount(0);
  expect([...stubbed, ...blocked].filter((url) => url.includes("lafabriquedunet"))).toEqual([]);
});

test("l'hôte neutre n'est jamais redirigé vers un autre domaine", async ({ request }) => {
  for (const path of ["/", "/zonage-plu", "/tarifs"]) {
    const response = await request.get(path, { maxRedirects: 0, headers: { host: new URL(BRAND_URL).host } });
    expect(response.headers()["location"] ?? "/", path).toMatch(/^\//);
  }
});

test("en-tête mobile : nom court et attribution visibles, sans débordement", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await expect(page.locator("header").getByText("Analyse parcellaire", { exact: true })).toBeVisible();
  await expect(page.locator("header").getByText("par AgentImpact", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
