# SEO_CHANGELOG — fonciable.fr

Journal des changements SEO de la landing. Une entrée par lot, la plus récente en haut.

## 2026-12-23 — branche `seo/essai-guides-accueil-2026-12-23` (diagnostic de fonciable.fr du 23/12)

Demande de Nadir le 23/12/2026. Merge par Nadir.

| Thème | Fichiers | Changement | Retour arrière |
|---|---|---|---|
| Essai sur les pages métier | `components/metier/MetierPage.tsx`, `components/metier/types.ts`, `content/*.ts` | 21 pages : bouton vers l'essai (`APP_SIGNUP_URL`), libellé propre au sujet, en haut et en bas de page, à côté du rendez-vous ; conditions de l'essai et lien « Voir les tarifs » sous les boutons ; `/prospection-fonciere` et `/dent-creuse` précisent que les scans sont réservés aux abonnés ; `dateModified` inchangé (pas de changement éditorial) | revert du commit |
| Accueil | `app/page.tsx`, `app/sitemap.ts` | Page et extrait du règlement cités, donnée manquante signalée : dit dans le premier bloc (preuves : `docs/PREUVES-page-analyse-plu.md`, AP.03) ; lastmod de l'accueil 2026-12-23 | revert du commit |
| Modèle Excel | `content/bilan-promoteur.ts` | Le renvoi sous le téléchargement mène à l'inscription à l'essai, plus à la racine de l'application | revert du commit |

À suivre dans GA4 : `start_free_trial` par `page` et `cta_location` (`hero`, `final_cta`, `download`), comparé à `book_demo`.

## 2026-12-10 — branche `age-169-essai-gratuit-vitrine` (retour de l'essai gratuit, AGE-169)

Décision de Nadir le 10/12/2026. Non déployé : merge et mise en production par Nadir.

| Thème | Fichiers | Changement | Retour arrière |
|---|---|---|---|
| Offres / JSON-LD | `config/plans.ts`, `app/page.tsx`, `public/schema/software-application.json` | Offre « Découverte » (price 0 EUR) en tête des offers du `SoftwareApplication` | revert du commit |
| FAQ | `components/FaqSection.tsx`, `public/schema/faq.json` | « Combien ça coûte ? » mentionne l'essai gratuit (2 analyses offertes, sans carte bancaire) | revert du commit |
| Découverte GEO | `public/llms.txt`, `content/comparatif-outils-analyse-parcelle.ts` | Offre Découverte ajoutée aux tarifs ; ligne prix et FAQ du comparatif alignées | revert du commit |

## 2026-11-03 — branche `content/charge-fonciere-zone-u` (Search Console, 28 j au 01/11, kit RosoAI V4, mission « amélioration »)

Accord de Nadir le 03/11. Non déployé : merge et mise en production par Nadir.

| Thème | Fichiers | Changement | Retour arrière |
|---|---|---|---|
| /charge-fonciere | `content/charge-fonciere.ts` | Title « Charge foncière : définition, formule et exemple » (avant : « … définition, calcul et exemple »), meta réécrite (144 car.) ; définition et formule du compte à rebours dans le chapô ; formule écrite dans le bloc compte à rebours ; formule de l'incidence foncière + art. R111-22 (Légifrance, consulté le 03/11) ; blocs « Charge foncière, prix du terrain, incidence foncière : la différence » et « Erreurs à éviter » ; exemple fictif détaillé poste par poste (valeurs du modèle XLSX, inchangées) ; FAQ incidence au m² ; `dateModified` 2026-11-03 | revert du commit |
| /zonage-plu/zone-u | `content/zonage-plu-zone-u.ts` | Premier bloc du guide « Zones UA, UB, UC : définitions », avec un lien par secteur et une définition courte de UB (libellés GPU revérifiés le 03/11) ; title « Zone U du PLU : définition, zones UA, UB et UC », meta réécrite (154 car.) ; FAQ UB précisée ; `dateModified` 2026-11-03 | revert du commit |
| Renvois | `content/zonage-plu-zone-{ua,ub,uc}.ts` | Lien vers /zonage-plu/zone-u dans le premier bloc du guide (en plus de « À lire aussi ») ; `dateModified` inchangé (ajout d'un lien seulement) | revert du commit |
| Gabarit | `components/metier/types.ts`, `components/metier/MetierPage.tsx` | Champ optionnel `links` dans un bloc de guide (liste de liens internes) | revert du commit |
| Sitemap | `app/sitemap.ts` | lastmod de /charge-fonciere = `dateModified` (2026-11-03) ; zone-u suit déjà son `dateModified` | revert du commit |
| Tests | `tests/e2e/seo-coeur.spec.ts` | Contrôles du nouveau contenu de /charge-fonciere et des renvois zone U ↔ secteurs | revert du commit |

Après mise en ligne : demander l'indexation des deux URL et suivre « charge foncière », « zone ub définition », « ub définition » et le CTR de /zonage-plu/zone-u sur 28 jours (aucun effet garanti).

## 2026-10-30 — branche `feat/seo-modele-bilan-et-zones-ua-ub-uc` (Search Console du 19 au 27/10)

Non déployé : merge et mise en production par Nadir.

| Thème | Fichiers | Changement | Retour arrière |
|---|---|---|---|
| Bilan promoteur Excel | `content/bilan-promoteur.ts`, `components/metier/MetierPage.tsx`, `components/metier/types.ts`, `content/charge-fonciere.ts` | Title « Bilan promoteur Excel gratuit et bilan en ligne » (avant : « Bilan promoteur en ligne et modèle Excel gratuit »), meta réécrite (146 car.), section dédiée « Télécharger le modèle de bilan promoteur Excel » (`#modele-excel`) avec renvoi vers l'application, question FAQ ; `dateModified` 2026-10-30 | revert du commit |
| Modèle XLSX | `scripts/modele-bilan-promoteur.py`, `public/modeles/bilan-promoteur-exemple-fictif.xlsx` | Postes alignés sur la page (stationnement, sous-sols et adaptation au terrain, archéologie préventive), lignes calculées sans numéro en dur ; valeurs d'exemple marquées « Exemple fictif à remplacer » ; totaux inchangés ; même URL | revert du commit |
| Nouvelles pages | `app/zonage-plu/zone-{ua,ub,uc}/page.tsx`, `content/zonage-plu-zone-{ua,ub,uc}.ts`, `config/solutions.ts` | Secteurs UA, UB, UC présentés comme conventions locales, exemples réels du Géoportail de l'Urbanisme (relevé du 30/10) | revert du commit |
| Maillage | `content/zonage-plu.ts`, `content/zonage-plu-zone-u.ts`, `app/sitemap.ts`, `public/llms.txt` | Liens vers les trois secteurs ; lastmod = `dateModified` (2026-10-30) pour /bilan-promoteur, /zonage-plu, zone-u, zone-ua, zone-ub, zone-uc | revert du commit |

Mesures : lint, typecheck, build Webpack, 50 tests Playwright, `seo:check` (24 URL) OK en local. Après mise en ligne : soumettre les 3 nouvelles URL (IndexNow, Search Console) et suivre « bilan promoteur excel » et « ub définition ».

## 2026-10-26 (bis) — branche `fix/qa2-seo` (QA SEO du 26/10, relais 20)

- `content/zonage-plu-zone-n.ts` : à l'étape 02, « ne devient bloquant qu'en zone rouge » devient « est traité comme bloquant en zone rouge ». À l'étape 03, le titre devient « Vérifier le motif de protection dans le règlement ». Les deux formulations sont alignées sur sas-plu-3d@85370de (`isServitudeBlocking` ; l'outil n'identifie pas le motif de classement).
- `app/sitemap.ts` : le lastmod de /faisabilite-fonciere, /zonage-plu/zone-a et /zonage-plu/zone-n reprend leur `dateModified` JSON-LD (2026-10-26), au lieu du 2026-10-21 commun.
- Vérification : `npm test` (lint, typecheck, build, 40 tests Playwright) et `npm run seo:check` OK.

## 2026-10-26 — branche `seo/fix-gsc-indexation` (audit SEO/GEO du 26/10, kit RosoAI V4, rôle 18)

Accord de Nadir le 26/10 (« go pour tout »). Non déployé : merge et mise en production par Nadir.

| Thème | Fichiers | Changement | Retour arrière |
|---|---|---|---|
| Maillage | `content/zonage-plu-zone-{u,au,a,n}.ts` | `/analyse-plu-parcelle` ajouté en tête de `related` des 4 pages de zone | revert du commit |
| Contenu | `content/zonage-plu-zone-a.ts`, `content/zonage-plu-zone-n.ts` | Bloc « Comment Fonciable traite une parcelle » et étapes « Lire une parcelle » propres à chaque zone (ils étaient identiques), à partir du code de sas-plu-3d (commit 85370de) ; `dateModified` 2026-10-26 | revert du commit |
| Contenu | `content/faisabilite-fonciere.ts` | Passage Géoportail (limites) et réponse FAQ « Comment connaître le zonage » reformulés ; /analyse-plu-parcelle inchangée | revert du commit |
| 404 | `app/not-found.tsx` | `robots: null`, `alternates: null` : une seule balise `noindex` (celle de Next), plus de canonical vers l'accueil | revert du commit |
| Sitemap | `app/sitemap.ts`, `tests/e2e/seo.spec.ts` | Accueil déclaré `https://fonciable.fr` (sans slash), comme sa canonical (Next émet toujours la racine sans slash) | revert du commit |
| Redirections | `next.config.ts` | `plu-ia.agentimpact.fr/tarif` et `/tarifs` → `https://fonciable.fr/#tarifs` en un saut (308) | revert du commit |
| CI | `scripts/seo-check.mjs`, `package.json` (`seo:check`), `.github/workflows/ci.yml` | Contrôle SEO du build local à chaque PR | revert du commit |

Mesures : lint, typecheck, build (webpack), 40 tests Playwright Chromium, `seo-check` OK en local ; `seo-check` sur la prod actuelle : 2 erreurs attendues (404). Lighthouse mobile prod avant : accueil perf 67 / SEO 92, /analyse-plu-parcelle perf 80 / SEO 92 (SEO 92 = robots.txt jugé invalide à cause des lignes `Content-Signal` et `License`, non modifiées). Mesure après : à refaire en prod après déploiement.
