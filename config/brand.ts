/**
 * Référentiel de marque — copie d'affichage. Source de vérité fiscale/produit :
 * sas-plu-3d/src/config/brand.ts et sas-plu-3d/src/config/plans.ts.
 * Toute modification de prix/quota doit être répercutée dans les deux repos.
 */
/**
 * Identité descriptive provisoire (transition de l'identité produit, AGE-211).
 * Nom complet : mentions légales, métadonnées, données structurées.
 * Nom court : en-tête et pied de page, toujours avec l'attribution AgentImpact à côté.
 */
export const BRAND_NAME = "Analyse parcellaire par AgentImpact";
export const BRAND_SHORT_NAME = "Analyse parcellaire";
export const BRAND_TAGLINE = "Analyse foncière et urbanisme assistées par IA.";
export const BRAND_URL = "https://plu-ia.agentimpact.fr";
/**
 * Entrée de l'application. L'origine neutre n'est pas encore prête (Clerk, cookies,
 * callbacks) : la valeur par défaut reste l'entrée qui fonctionne aujourd'hui, et la
 * bascule se fait au build par NEXT_PUBLIC_APP_URL (origine seule, sans « / » final).
 * Expression laissée simple : la valeur de repli disparaît alors des fichiers JS servis.
 */
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://app.fonciable.fr";
/** Inscription à l'essai gratuit (plan Découverte), côté application. */
export const APP_SIGNUP_URL = `${APP_URL}/sign-up`;
export const COMPANY_NAME = "AgentImpact";
/** Éditeur du produit. URL canonique du site AgentImpact (www + slash final). */
export const COMPANY_URL = "https://www.agentimpact.fr/";
export const CONTACT_EMAIL = "nadir.lahyani@agentimpact.fr";
