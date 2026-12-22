import { expect, test } from "./fixtures";

/**
 * Bandeau cookies (consentmanager) : il insère son conteneur dans <body>. S'il
 * le fait avant que React ait repris la page, l'hydratation échoue (erreur
 * React #418, vue en ligne le 22/12/2026). Le script du CMP est simulé et les
 * scripts de Next sont retardés pour reproduire ce cas à coup sûr.
 */
const CMP_STUB = `(function insert() {
  if (document.readyState === "loading") return document.addEventListener("DOMContentLoaded", insert);
  var d = document.createElement("div");
  d.id = "cmpwrapper";
  document.body.insertBefore(d, document.body.querySelector(":scope > div"));
})();`;

for (const path of ["/", "/bilan-promoteur", "/dent-creuse"]) {
  test(`${path} : le bandeau cookies ne casse pas le chargement de la page`, async ({ page, pageErrors }) => {
    await page.route("https://cdn.consentmanager.net/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/javascript", body: CMP_STUB }),
    );
    await page.route("**/_next/static/**/*.js", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.fallback();
    });

    await page.goto(path);
    await expect(page.locator("#cmpwrapper")).toHaveCount(1);
    await page.waitForLoadState("networkidle");

    expect(pageErrors.map((error) => error.message)).toEqual([]);
  });
}
