/**
 * Copie d'affichage des plans commerciaux. SOURCE DE VÉRITÉ RÉELLE (Stripe,
 * quotas appliqués) : sas-plu-3d/src/config/plans.ts. Ce fichier n'a aucune
 * connexion Stripe — mettre à jour les deux repos ensemble sur tout
 * changement de prix/quota.
 *
 * ⚠️ Historique : ce fichier n'affichait plus que l'offre gratuite et Entreprise
 * (commit "fix: remove pro plan from landing") pendant que la source de
 * vérité (sas-plu-3d) avait 4 plans avec Starter à 199 €/mois et Pro à
 * 599 €/mois — la page tarifs de la landing et la page CGV de l'app
 * (qui lit PLAN_LIST dynamiquement, elle) affichaient donc deux
 * structures différentes. Réharmonisé le 2026-08-28 sur les 4 plans
 * réels.
 *
 * 2026-10-21 : l'offre gratuite a été retirée (décision de Nadir). Seules
 * restent Starter (199 €/mois), Pro (599 €/mois) et Entreprise (sur devis).
 *
 * 2026-10-24 : grille définitive (décision de Nadir) : Starter 79 €/mois
 * (30 analyses, 3 scans, 3 veilles), Pro 199 €/mois. Ne plus y toucher.
 *
 * 2026-12-10 : retour de l'essai gratuit (décision de Nadir, cadrage AGE-169).
 * L'application l'a rouvert le 2026-12-04 (sas-plu-3d/docs/essai-gratuit.md) :
 * plan Découverte (id FREE), 2 analyses offertes AU TOTAL, sans carte bancaire.
 * Starter, Pro et Entreprise sont inchangés.
 */

export interface PlanFeature {
  label: string;
  included: boolean;
  note?: string;
}

export interface Plan {
  id: "FREE" | "STARTER" | "PRO" | "ENTERPRISE";
  name: string;
  tagline: string;
  priceLabel: string;
  quotaLabel: string;
  retentionLabel: string;
  /** Offre précédente reprise en entier (« Tout Starter, plus : »), puis seules les capacités en plus. */
  includes?: string;
  features: PlanFeature[];
}

/**
 * Franchise en base de TVA (art. 293 B du CGI), confirmée par Nadir le 24/10/2026 :
 * prix nets, sans HT ni TTC. Même mention légale que sas-plu-3d
 * (TVA_FRANCHISE_MENTION), à la ponctuation près.
 */
export const PRICE_TAX_NOTICE = "Prix nets, TVA non applicable, article 293 B du code général des impôts.";

/** Phrase de l'essai gratuit, commune à la carte Découverte et aux boutons d'essai des pages métier. */
export const FREE_TRIAL_TAGLINE = "Essai gratuit : 2 analyses offertes, sans carte bancaire.";

const CORE_FEATURES: PlanFeature[] = [
  { label: "Analyse automatisée du PLU (zonage, règles, contraintes)", included: true },
  { label: "Bilan promoteur et étude de faisabilité financière", included: true },
  { label: "Références de prix issues des données DVF", included: true },
  { label: "Visualisation 3D du terrain et de l'enveloppe constructible", included: true },
  { label: "Simulation de division d'un terrain", included: true },
  { label: "Lecture du règlement et étude de division par IA, appels inclus", included: true, note: "dans votre quota d'analyses" },
  { label: "Règlements déjà analysés relus sans nouvel appel IA", included: true },
  { label: "Annonces en vente autour du terrain", included: true, note: "30 fiches / jour" },
  { label: "Export PDF du rapport d'analyse", included: true },
  { label: "Historique des projets et des analyses", included: true },
];

/**
 * 2026-10-23 : Starter et Pro ne se distinguent plus seulement par les volumes
 * (décision de Nadir). Pro ajoute le lotissement et l'espace d'équipe, réservés
 * côté application (sas-plu-3d, hasProCapabilities).
 */
export const PLAN_LIST: readonly Plan[] = [
  {
    id: "FREE",
    name: "Découverte",
    tagline: FREE_TRIAL_TAGLINE,
    priceLabel: "Gratuit",
    // Total à vie par compte, jamais renouvelé (pas de fenêtre de 30 jours).
    quotaLabel: "2 analyses offertes (essai gratuit)",
    retentionLabel: "Conservation de vos analyses sans limite de durée",
    features: [
      ...CORE_FEATURES,
      { label: "Prospection foncière (scan de gisement)", included: false, note: "réservée aux abonnés, démonstration disponible" },
      { label: "Veille territoriale", included: true, note: "1 territoire surveillé" },
      { label: "Étude de lotissement : lots à bâtir, voie nouvelle, variantes", included: false },
      { label: "Espace d'équipe partagé avec vos collaborateurs", included: false },
      { label: "Support par e-mail", included: false },
    ],
  },
  {
    id: "STARTER",
    name: "Starter",
    tagline: "Pour étudier un terrain : règles, faisabilité, division.",
    priceLabel: "79 € / mois",
    quotaLabel: "30 analyses / 30 jours",
    retentionLabel: "Conservation de vos analyses sans limite de durée",
    features: [
      ...CORE_FEATURES,
      { label: "Prospection foncière (scan de gisement)", included: true, note: "3 scans / mois" },
      { label: "Veille territoriale", included: true, note: "3 territoires surveillés" },
      { label: "Support par e-mail", included: true },
    ],
  },
  {
    id: "PRO",
    name: "Pro",
    tagline: "Pour trouver des terrains et monter des opérations, en équipe.",
    priceLabel: "199 € / mois",
    quotaLabel: "100 analyses / 30 jours",
    retentionLabel: "Conservation de vos analyses sans limite de durée",
    includes: "Tout Starter, plus :",
    features: [
      { label: "Étude de lotissement : lots à bâtir, voie nouvelle, variantes", included: true },
      { label: "Espace d'équipe partagé avec vos collaborateurs", included: true },
      { label: "Prospection foncière (scan de gisement)", included: true, note: "10 scans / mois" },
      { label: "Veille territoriale", included: true, note: "5 territoires surveillés" },
      { label: "Support par e-mail prioritaire", included: true },
    ],
  },
  {
    id: "ENTERPRISE",
    name: "Entreprise",
    tagline: "Volumes et besoins spécifiques.",
    priceLabel: "Sur mesure",
    quotaLabel: "Volume d'analyses sur mesure",
    retentionLabel: "Conservation de vos analyses sans limite de durée",
    includes: "Tout Pro, plus :",
    features: [
      { label: "Volume d'analyses adapté", included: true, note: "sur demande" },
      { label: "Prospection et veille à la mesure de vos territoires", included: true, note: "sur demande" },
      { label: "Accompagnement à la prise en main", included: true, note: "sur demande" },
    ],
  },
];

/** Offres présentées sur le site commercial (bloc tarifs, FAQ, JSON-LD offers). */
export const PUBLIC_PLAN_LIST = PLAN_LIST;
