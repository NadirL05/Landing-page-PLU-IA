import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, Space_Mono } from "next/font/google";
import Script from "next/script";
import { ConsentGate } from "@/components/analytics/consent-gate";
import { GoogleTag } from "@/components/analytics/google-tag";
import { MetaPixel } from "@/components/analytics/meta-pixel";
import { BRAND_NAME, BRAND_URL, COMPANY_NAME, COMPANY_URL } from "@/config/brand";
import "./globals.css";

// Instrument Serif n'existe qu'en 400 (pas de graisses 500-700, c'est une
// display serif à corps unique) — le poids visuel vient de la taille
// (--text-hero), pas d'une graisse plus lourde.
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-jakarta" });
const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-space-mono" });

const SITE_DESCRIPTION =
  "Analyse de parcelle, règles d’urbanisme, potentiel constructible et bilan promoteur : Fonciable croise les données publiques pour éclairer vos décisions.";
const SITE_TITLE = "Fonciable — Analyse foncière, urbanisme et bilan promoteur";

export const metadata: Metadata = {
  metadataBase: new URL(BRAND_URL),
  applicationName: BRAND_NAME,
  title: {
    default: SITE_TITLE,
    template: `%s | ${BRAND_NAME}`,
  },
  description: SITE_DESCRIPTION,
  // Pas de `keywords` : balise ignorée par Google, retirée le 21/10/2026.
  authors: [{ name: COMPANY_NAME, url: COMPANY_URL }],
  creator: COMPANY_NAME,
  publisher: COMPANY_NAME,
  category: "immobilier",
  alternates: { canonical: "/", languages: { "fr-FR": "/" } },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: BRAND_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: BRAND_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${instrument.variable} ${jakarta.variable} ${spaceMono.variable}`}>
      <head>
        {/*
         * consentmanager.net (CMP) : leur doc exige que ce script soit le
         * tout premier <script> du document pour que leur mode "automatic
         * blocking" puisse intercepter les scripts tiers chargés ensuite.
         * Vérifié le 21/08 : dans Next.js App Router, les chunks runtime
         * de Next (React, hydration) se placent AVANT tout <head> JSX
         * écrit à la main, quel que soit l'ordre source — ce prérequis
         * n'est donc pas atteignable ici. Sans conséquence : on ne compte
         * pas sur leur "automatic blocking" pour bloquer GoogleTag/
         * MetaPixel — ConsentGate (TCF v2, __tcfapi) fait ce travail
         * indépendamment du positionnement de ce script, qui sert
         * seulement à charger la bannière et exposer l'API TCF.
         */}
        {/* Switched 21/08 from /delivery/autoblocking/... to
         * /delivery/js/semiautomatic.min.js. Root cause found live via
         * DOM inspection: the autoblocking loader's DOM interceptor
         * caught the dynamically-created <script> that Meta Pixel's own
         * snippet inserts (document.createElement inside the IIFE) —
         * marked it class="cmplazyload" with data-cmp-src pointing at
         * fbevents.js, and NEVER released it, even after consent was
         * fully granted (cmp_s1/cmp_purpose_c5x all "granted" in
         * dataLayer). Confirmed not a propagation delay: same dead
         * dataLayer payload across 4 dashboard fix attempts over hours.
         * Semi-automatic mode just shows the banner + exposes __tcfapi,
         * no DOM script interception — we already gate GoogleTag/
         * MetaPixel ourselves via ConsentGate, so we don't need or want
         * their blocker anyway. codesrc=0 (was 16) matches this mode. */}
        {/*
         * cmp_setlang="FR" : force le français côté bannière au lieu de
         * suivre la langue du navigateur (fallback EN sinon — paramètre
         * officiel `cmp_setlang`, doc consentmanager.net "client-side
         * configuration options"). Contenu statique, pas d'input externe.
         */}
        <script>{'window.cmp_setlang="FR";'}</script>
      </head>
      <body>
        {/* Sans JS, la choréographie de scroll (composants Reveal) ne
            s'active jamais : on force le contenu visible pour ne pas le
            masquer indéfiniment. */}
        <noscript>
          <style>{`.reveal, .reveal-scale { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
        {/*
         * GoogleTag/MetaPixel ne se montent qu'après consentement (Google
         * Consent Mode v2, lu depuis dataLayer — voir consent-gate.tsx).
         * Catégories distinctes : GA4 = analytics, Meta Pixel = marketing.
         */}
        <ConsentGate category="analytics">
          <GoogleTag />
        </ConsentGate>
        <ConsentGate category="marketing">
          <MetaPixel />
        </ConsentGate>
        {children}
        {/*
         * `afterInteractive` : le script n'est ajouté qu'après la reprise de la
         * page par React. La bannière insère son conteneur dans <body> ; chargée
         * plus tôt, elle provoquait une erreur d'hydratation (React #418, vue en
         * ligne le 22/12/2026). Elle reste hors du chemin de rendu (audit SEO du
         * 21/08 : le script synchrone faisait de la bannière l'élément LCP).
         */}
        <Script
          id="consentmanager"
          strategy="afterInteractive"
          src="https://cdn.consentmanager.net/delivery/js/semiautomatic.min.js"
          data-cmp-ab="1"
          data-cmp-cdid="a9d3fcbcd2398"
          data-cmp-host="a.delivery.consentmanager.net"
          data-cmp-cdn="cdn.consentmanager.net"
          data-cmp-codesrc="0"
        />
      </body>
    </html>
  );
}
