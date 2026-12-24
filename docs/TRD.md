# TRD — Landing Fonciable

> Rédigé le 2026-10-20 à partir du code. **[Lu]** = constaté · **[Déduit]** = interprétation · **[À CONFIRMER]** = à trancher par Nadir. Dépend de `PRD.md`.

## 1. Stack et justification

| Choix | Version (`package.json`) | Raison |
|---|---|---|
| Next.js App Router | `next` 16.5.1 | Pages pré-rendues (SSG) indexables, `metadata` API pour SEO, routes `sitemap.ts` / `opengraph-image.tsx` / route handlers statiques ; hébergement natif Vercel. [Lu : `x-nextjs-prerender: 1` en prod] |
| React | 19.2.8 | Imposé par Next 16. |
| TypeScript | ^5 | Contrats typés pour le contenu éditorial (`MetierPageContent`) et les plans. |
| Tailwind CSS v4 | ^4 (`@tailwindcss/postcss`) | Styles utilitaires sans runtime ; tokens dans `app/globals.css`. |
| three + @react-three/fiber | ^0.185.1 / ^9.7.0 | Scène 3D parcelle → maison au scroll (`components/PageScene.tsx`, `ParcelMassingScene.tsx`). Le texte, lui, est visible d'emblée : `Reveal` et framer-motion retirés le 23/12/2026. |
| @sentry/nextjs | ^10.78.0 | Suivi d'erreurs client/serveur/edge + replays. |
| ESLint 9 + eslint-config-next | 16.5.1 | Seul contrôle qualité automatisé aujourd'hui. |
| Polices | `next/font/google` (Instrument Serif, Plus Jakarta Sans, Space Mono) | Auto-hébergées au build → `font-src 'self'` suffit. |

Attention [Lu : `AGENTS.md`] : Next 16 a des changements cassants ; lire `node_modules/next/dist/docs/` avant d'écrire du code.

## 2. Architecture

```
Visiteur ──HTTPS──> Vercel (fonciable.fr, région cdg1 observée)
                     │  next.config.ts : headers (CSP, HSTS…), redirects
                     ├─ /                       app/page.tsx (SSG)
                     ├─ /bilan-promoteur        app/<slug>/page.tsx ─> MetierPage + content/<slug>.ts
                     ├─ /faisabilite-fonciere   idem
                     ├─ /prospection-fonciere   idem
                     ├─ /charge-fonciere, /terrain-constructible, /division-parcellaire, /zonage-plu   guides (même gabarit, § E du plan)
                     ├─ /zonage-plu/zone-u|zone-au|zone-a|zone-n   pages de zone (fil d'Ariane à 3 niveaux)
                     ├─ /zonage-plu/zone-ua|zone-ub|zone-uc   secteurs locaux de la zone U (même gabarit)
                     ├─ /modeles/bilan-promoteur-exemple-fictif.xlsx   modèle téléchargeable (public/)
                     ├─ /mentions-legales, /confidentialite  (LegalPage)
                     ├─ /sitemap.xml, /opengraph-image, /.well-known/*  (statique)
                     ├─ /monitoring             tunnel Sentry (withSentryConfig.tunnelRoute)
                     └─ /public/*               llms.txt, robots.txt, rsl.xml, schema/*.json
CTA ──lien <a>──> calendly.com/nadir-lahyani-agentimpact/diagnostic-agentimpact-30-min
CTA ──lien <a>──> app.fonciable.fr/dashboard | /checkout/{starter,pro} | /cgv | /sources | /confidentialite
```

- **Landing statique** : aucune donnée dynamique, aucun appel serveur à l'exécution hormis le tunnel Sentry. [Lu]
- **Pages métier** : une page = un fichier `content/<slug>.ts` typé `MetierPageContent` (`components/metier/types.ts`) + un `app/<slug>/page.tsx` de 10 lignes qui appelle `MetierPage` et `buildMetierMetadata` (`lib/metier-metadata.ts`, canonical obligatoire). Le référentiel `config/solutions.ts` alimente navigation, pied de page, bloc « Solutions », maillage interne et sitemap. Champ optionnel `comparison` (page comparative, § K du plan) : rendu en `<table>` HTML statique, sans JavaScript. [Lu]
- **JSON-LD** : unique sérialiseur `components/JsonLd.tsx` (échappe `<`, `>`, `&` en `\uXXXX`). Accueil : SoftwareApplication (offers générées depuis `PUBLIC_PLAN_LIST`), Organization et WebSite (`public/schema/*.json`), FAQPage. Pages métier : WebPage + BreadcrumbList (`lib/page-schema.ts`) + FAQPage ; articles de fond (§ J du plan, champ `article` du contenu) : `Article` en plus (headline = H1, `datePublished`, `dateModified`, auteur et éditeur = AgentImpact) ; `@id` partagés, aucun Review/AggregateRating. Éditeur : `publisher` = `Organization` AgentImpact (`https://www.agentimpact.fr/`, constante `PUBLISHER_ORGANIZATION` de `lib/page-schema.ts`) sur WebSite, SoftwareApplication et chaque WebPage ; aucun `alternateName` d'ancienne marque (mesure GEO du 20/10 : confusion avec un autre site). [Lu]
- **Analytics et consentement** (le badge La Fabrique du Net suit le même gating, catégorie marketing, voir §5) : script CMP consentmanager (mode semi-automatique, `data-cmp-cdid="a9d3fcbcd2398"`) ajouté après l’hydratation (`next/script`, `afterInteractive`) pour éviter l’erreur React #418 ; `ConsentGate` lit Google Consent Mode v2 dans `dataLayer` (fail closed) et ne monte `GoogleTag` (analytics_storage) et `MetaPixel` (ad_storage + ad_user_data) qu'après accord. `TrackedCta` émet `book_demo` / `start_paid_checkout` vers gtag et fbq. [Lu : `app/layout.tsx`, `components/analytics/*`, `lib/analytics.ts`]
- **Sentry** : `instrumentation.ts` (serveur/edge), `instrumentation-client.ts` (client, Replay 10 % sessions / 100 % erreurs, `tracesSampleRate: 1`, `sendDefaultPii: true`), `app/global-error.tsx` capture l'exception. Sentry **n'est pas** soumis au consentement. [Lu]
- **Scène 3D** : détection WebGL (`lib/webgl.ts`) et `prefers-reduced-motion` (`hooks/useSceneCapabilities.ts`) ; en mode réduit la maison est affichée « livrée ». [Lu]

## 3. Modèle de données

Pas de base de données. Les « entités » sont des constantes versionnées. [Lu]

| Entité | Fichier | Champs clés | Relations |
|---|---|---|---|
| Marque | `config/brand.ts` | `BRAND_NAME`, `BRAND_URL`, `APP_URL`, `COMPANY_NAME`, `COMPANY_URL` (`https://www.agentimpact.fr/`), `CONTACT_EMAIL` | utilisée partout (métadonnées, liens, légal) |
| Plan | `config/plans.ts` | `id` (FREE/STARTER/PRO/ENTERPRISE), `name`, `priceLabel`, `quotaLabel`, `features[]` | copie de `sas-plu-3d/src/config/plans.ts` ; offre gratuite Découverte (FREE) de retour depuis le 10/12/2026 (retirée le 21/10) ; `PUBLIC_PLAN_LIST` = les 4 offres ; URL d'inscription `APP_SIGNUP_URL` dans `config/brand.ts` ; alimente bloc tarifs + JSON-LD offers |
| Contenu transverse | `config/site-content.ts` | `CALENDLY_URL`, `DISCLAIMER_SHORT`, `DATA_ATTRIBUTION`, `APP_ENTRY_PATH` | accueil, pages métier, pied de page |
| Page solution | `config/solutions.ts` | `slug`, `navLabel`, `linkLabel`, `summary` | 1-1 avec un `content/<slug>.ts` ; trois listes : `SOLUTION_PAGES` (navigation, bloc Solutions), `GUIDE_PAGES` (accueil « Guides pratiques », pied de page), `ZONE_PAGES` (filles de `/zonage-plu`) ; `ALL_EDITORIAL_PAGES` alimente sitemap et tests ; `relatedPages` lève une erreur au build si un lien « À lire aussi » vise une page inconnue |
| Contenu métier | `content/<slug>.ts` | `MetierPageContent` : méta, `parent` et `related` optionnels (fil d'Ariane, « À lire aussi »), hero, `guide` optionnel (définitions, méthode, liens Légifrance), problem, capabilities (+ `contextLink` optionnel), steps, sources, proof (exemple fictif étiqueté, ou réel vérifié à la source avec preuves dans `docs/PREUVES-*.md`), limits, faq, finalCta | rendu par `MetierPage` |
| Modèle téléchargeable | `public/modeles/bilan-promoteur-exemple-fictif.xlsx` | 3 onglets (Lisez-moi, Compte à rebours, Bilan direct), formules simples, valeurs fictives ; postes alignés sur le bloc « Les postes d'un bilan promoteur » de la page (30/10/2026) | généré par `scripts/modele-bilan-promoteur.py` (openpyxl dans un environnement Python jetable, ex. `uvx --with openpyxl python scripts/modele-bilan-promoteur.py`, hors dépendances du site) ; présenté par une section dédiée de `MetierPage` (champ `download` : `title`, `intro`, `contents`, `appCta`) ; valeurs reprises dans la section « Exemple » de `content/bilan-promoteur.ts` |
| Schémas statiques | `public/schema/{organization,website,software-application,faq}.json` | `@id` `https://fonciable.fr/#…` | référencés par `lib/page-schema.ts` |
| Fichiers de découverte | `public/llms.txt`, `robots.txt`, `rsl.xml` | texte | doivent rester alignés sur `config/plans.ts` (copie manuelle) |

Écart constaté : le commentaire au-dessus de `CALENDLY_URL` dans `config/site-content.ts` parle d'un « Stripe Payment Link mode LIVE » alors que la valeur est l'URL Calendly → commentaire obsolète, à corriger (signalé, non modifié).

## 4. Auth et rôles

**N/A** — la landing n'a ni compte, ni session, ni zone privée, ni middleware. Tous les visiteurs ont les mêmes droits (lecture). L'authentification (Clerk) et les rôles relèvent de `sas-plu-3d`. [Lu : `CLAUDE.md` « Pas de Clerk ici », absence de `middleware.ts`/`proxy.ts`]

## 5. Intégrations

| Intégration | Mode | Fichier | Données échangées |
|---|---|---|---|
| Calendly | Lien sortant `<a target="_blank">` | `config/site-content.ts` | aucune côté landing |
| app.fonciable.fr | Liens sortants (`/dashboard`, `/checkout/{starter,pro}`, `/cgv`, `/sources`, `/confidentialite`) | `config/brand.ts`, `app/page.tsx` | aucune (attribution `utm_*`/`gclid`/`fbclid` possible via `withCurrentQuery`, non activée) |
| Google Analytics 4 / Google Ads | `gtag.js` après consentement analytics | `components/analytics/google-tag.tsx` | pages vues, événements CTA |
| Meta Pixel | `fbevents.js` après consentement marketing | `components/analytics/meta-pixel.tsx` | PageView, événements custom |
| consentmanager.net | script CMP semi-automatique | `app/layout.tsx` | preuve et état du consentement |
| La Fabrique du Net (badge « Testé par La Fabrique du Net ») | Script tiers `https://www.lafabriquedunet.fr/badge/software/fonciable/badge.js?color=outline&size=md`, inséré par `useEffect` dans le conteneur du pied de page (pas `next/script`, qui l'ajouterait à `document.body` et casserait le placement par `document.currentScript`). Le script crée un lien `target="_blank" rel="noopener"` vers `https://www.lafabriquedunet.fr/logiciel/fonciable` avec un SVG inline. **Chargé seulement après le consentement « marketing »** (`ConsentGate`, ad_storage + ad_user_data, décision de Nadir du 21/10/2026) ; sans consentement, lien texte sans script vers la fiche et aucun appel vers lafabriquedunet.fr. | `components/LaFabriqueDuNetBadge.tsx`, `components/SiteFooter.tsx`, `next.config.ts` (CSP) | IP du visiteur et domaine d'origine (Referrer-Policy) ; leur serveur renvoie ses propres cookies (`XSRF-TOKEN`, session, 2 h), observés par `curl -D` le 21/10/2026 |
| Sentry (org `agentimpact`, projet `landing-plu-ia`, région `de`) | SDK + tunnel `/monitoring` | `instrumentation*.ts`, `sentry.*.config.ts`, `next.config.ts` | erreurs, traces, replays, PII par défaut |
| Vercel | hébergement, build, Cron Monitors auto (`automaticVercelMonitors`) | `.vercel/project.json` (non versionné), `next.config.ts` | — |
| Stripe | **aucune intégration ici** ; liens vers le checkout de l'app | — | — |
| Webhooks entrants | **aucun** | — | — |
| IndexNow (Bing, Yandex, Seznam, Naver…) | Script manuel `scripts/indexnow.mjs` (Node 18+, sans dépendance), **non exécuté par les agents** : lancé par Nadir après chaque mise en ligne de pages (`node scripts/indexnow.mjs --dry-run`, puis sans option). Lit `https://fonciable.fr/sitemap.xml` (ou `--sitemap=<chemin>` pour un essai local), refuse toute URL hors `fonciable.fr`, envoie `{ host, key, keyLocation, urlList }` en POST à `https://api.indexnow.org/indexnow` | `scripts/indexnow.mjs`, `public/beffcce7030c7b5a8ce480cf8bf02f16.txt` | URL publiques du sitemap ; clé **publique par conception** (servie à `https://fonciable.fr/<clé>.txt`), pas un secret, aucune variable d'environnement. Google n'utilise pas IndexNow : sitemap à soumettre dans Search Console. |

## 6. Variables d'environnement (noms seulement)

Relevées par `grep -rn "process\.env"` le 2026-10-20 :

| Nom | Usage | Exposée au client |
|---|---|---|
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | ID GA4 (`.trim()` obligatoire) ; posé par `build:worker` pour la production (propriété « PLU-IA », `G-2VYCQX7XM0`) | oui (publique par nature) |
| `NEXT_PUBLIC_GOOGLE_ADS_ID` | ID Google Ads | oui |
| `NEXT_PUBLIC_META_PIXEL_ID` | ID Meta Pixel | oui |
| `CI` | rend le plugin Sentry verbeux en CI | non |
| `NEXT_RUNTIME` | fourni par Next (nodejs/edge) | non |
| `SENTRY_AUTH_TOKEN` | upload des source maps au build [Déduit : requis par `withSentryConfig` ; présence sur Vercel **[À CONFIRMER]**] | non |

Le DSN Sentry est écrit en dur dans 3 fichiers (valeur publique par conception, pas un secret). `.mcp.json` (non suivi par git) référence `API_KEY_21ST` via variable, sans valeur.

## 7. Exigences non fonctionnelles

- **SEO** : chaque page publique a `title`, `description`, `canonical` auto-référent, OpenGraph/Twitter avec image, et figure dans `app/sitemap.ts` (`lastModified` figé, mis à jour à la main). [Lu]
- **GEO** : `llms.txt` et JSON-LD cohérents avec le HTML visible (prix, offres, FAQ, éditeur). L'ancien nom du produit n'apparaît plus ni dans le contenu visible, ni dans `llms.txt`, ni en `alternateName` (décision du 21/10/2026). Pas de balise `meta keywords`. [Lu : commit `f0a1656`, mis à jour le 21/10]
- **Indexation** : après une mise en ligne de nouvelles pages, Nadir lance `node scripts/indexnow.mjs` (IndexNow) et soumet `https://fonciable.fr/sitemap.xml` dans Google Search Console. La clé IndexNow ne doit pas changer sans renommer `public/<clé>.txt` et la constante `KEY` du script ensemble.
- **Accessibilité / mouvement** : respect de `prefers-reduced-motion`, contenu visible sans JS (`<noscript>` force `.reveal` visible). [Lu]
- **Performance** : CMP chargé en `async` (ne doit plus être l'élément LCP). Core Web Vitals cibles : **[À CONFIRMER]** (non mesurés).
- **Image LCP de l'accueil** (2026-12-02) : la photo aérienne (`components/HousePhotoStack.tsx`) est servie en `srcset` manuel (`public/house/parcelle-828|1280|1920.webp` + original 2688 px), préchargée avec `fetchpriority=high` via `preload()` de react-dom, car Workers n'a pas d'optimiseur d'images. La vidéo `construction.mp4` (4,7 Mo) démarre en `preload="metadata"` et passe en `auto` après l'événement `load`. Mesure PageSpeed mobile avant correction : 72/100, LCP 9,0 s.
- **Sécurité** : en-têtes CSP, HSTS preload, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy sur toutes les routes. [Lu : `next.config.ts`, vérifié en prod par `curl -sI`]
  - CSP du 21/10/2026 : `https://www.lafabriquedunet.fr` ajouté à `script-src` **uniquement** (badge du pied de page, SVG inline : ni image, ni police, ni requête). Aucune autre directive élargie, pas de nouveau `'unsafe-inline'`. Pas de nonce ni de `strict-dynamic` : l'origine est autorisée par la liste d'hôtes de `script-src`.
- **Accessibilité du badge** : taille `md` (230 × 41,4 px), conteneur réservé à 54 px (aucun décalage), axe-core 4.13 `target-size` et `link-name` sans violation (mesure du 21/10/2026).
- **Vérité du contenu** : aucun chiffre, avis, témoignage ou intégration inventés ; exemples chiffrés étiquetés « fictifs ». [Lu : `lib/page-schema.ts`, `MetierPageContent.proof`]
- **Langue** : français (`lang="fr"`, `fr_FR`).

## 8. Contraintes

- Prix/quotas : toute modification doit être répercutée dans `sas-plu-3d/src/config/plans.ts`, `config/plans.ts`, `public/llms.txt` et `public/schema/*.json`.
- Pas de nonce CSP possible sans middleware → `script-src 'unsafe-inline'` assumé. [Lu : commentaire `next.config.ts`]
- Le CMP consentmanager est partagé avec 2 autres dépôts (hostia, hector) : toute modification de CSP/CMP doit être propagée. [Lu : `CLAUDE.md`]
- Valeurs d'env Vercel à coller sans retour à la ligne (incident du 21/08). [Lu : `CLAUDE.md`]
- CI GitHub Actions (`.github/workflows/ci.yml`, depuis le 2026-10-21) : lint, typecheck, build et E2E Playwright Chromium sur chaque PR et push sur `main`, sans secret ; voir `TESTING.md` §1. Le déploiement reste géré par Vercel.
- `next` 16.5.1 est dans la plage vulnérable signalée par `npm audit` (voir `SECURITY.md`).

## Démonstration Fonciable — remise en place du 21 octobre 2026

Fichiers publics autonomes : `public/demonstration.html`, MP4 H.264/AAC 1920×1080 à 30 i/s (~42 s), VTT UTF-8, vignette JPEG, icône PNG, polices locales Syne/Outfit. Lecteur HTML avec contrôles et `playsinline`, `preload="metadata"`, sans autoplay ni JS. Les redirections de ces chemins vers `/` sont retirées ; les autres restent identiques. Aucun ajout de collecte ou d’outil tiers. Les captures source datent du 18 octobre ; musique originale, pas de voix off.
