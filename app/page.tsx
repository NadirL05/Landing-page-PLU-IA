import Link from "next/link";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";
import { PageScene } from "@/components/PageScene";
import { ScrollBeat } from "@/components/ScrollBeat";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { IconArrow, IconCheck, IconX } from "@/components/icons";
import { TrackedCta } from "@/components/analytics/tracked-cta";
import { BRAND_NAME, BRAND_URL, APP_URL, APP_SIGNUP_URL } from "@/config/brand";
import { PUBLIC_PLAN_LIST, PRICE_TAX_NOTICE } from "@/config/plans";
import { CALENDLY_URL, DATA_ATTRIBUTION, DISCLAIMER_SHORT } from "@/config/site-content";
import { GUIDE_PAGES, SOLUTION_PAGES } from "@/config/solutions";
import { PUBLISHER_ORGANIZATION } from "@/lib/page-schema";
import organizationSchema from "@/public/schema/organization.json";
import websiteSchema from "@/public/schema/website.json";

// Direction "Plan cadastral" : papier froid, encre bleu-cadastre,
// accent terre-cuite réservé aux annotations/mesures — vocabulaire
// emprunté aux extraits cadastraux et aux feuilles de plan technique
// (grille de coordonnées, repères d'angle, numérotation de planche)
// plutôt qu'au SaaS chaleureux générique. Contenu inchangé depuis
// sas-plu-3d/app/page.tsx (source de vérité produit) — seule la peau
// visuelle change.
//
// EXCEPTION assumée : le hero. Il a été repris sur une direction
// "objet produit" (fond quasi-blanc, maquette 3D satinée, surfaces à
// grand rayon et ombres douces), sans quadrillage ni annotation
// technique — la version planche cadastrale avait été rejetée en
// test. La palette navy/terre-cuite est conservée, en cohérence avec
// l'app (app.fonciable.fr) qui bascule sur la même.

// CALENDLY_URL / DISCLAIMER_SHORT / DATA_ATTRIBUTION vivent désormais dans
// config/site-content.ts : les pages métier portent les mêmes mentions, et
// une clause à portée juridique ne doit pas exister en trois copies.

function structuredPrice(priceLabel: string): string {
  const price = priceLabel.match(/\d+(?:[.,]\d+)?/)?.[0];
  if (!price) throw new Error(`Prix structuré introuvable pour « ${priceLabel} »`);
  return price.replace(",", ".");
}

const softwareApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${BRAND_URL}/#software`,
  name: BRAND_NAME,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: BRAND_URL,
  description: "Analyse foncière et urbanisme assistées par IA : zonage, enveloppe constructible, comparables DVF et bilan promoteur.",
  publisher: PUBLISHER_ORGANIZATION,
  offers: PUBLIC_PLAN_LIST.map((plan) => {
    const offer = { "@type": "Offer", name: plan.name };
    if (plan.id === "ENTERPRISE") {
      return { ...offer, description: "Tarification sur mesure selon les volumes et besoins." };
    }
    if (plan.id === "FREE") {
      return {
        ...offer,
        description: "Essai gratuit : 2 analyses offertes au total, sans carte bancaire.",
        price: "0",
        priceCurrency: "EUR",
      };
    }
    return {
      ...offer,
      price: structuredPrice(plan.priceLabel),
      priceCurrency: "EUR",
    };
  }),
};

// IconArrow / IconCheck / IconX / IconCrosshair : components/icons.tsx
// (partagés avec l'en-tête, le pied de page et les pages métier).
const features = [
  { title: "Adresse ou parcelle cadastrale", body: "Saisissez une adresse (Base Adresse Nationale), une référence cadastrale ou pointez la carte : la parcelle et son contour sont récupérés via l'API Carto Cadastre de l'IGN." },
  { title: "Zonage et règles d'urbanisme", body: "Le zonage est lu dans le Géoportail de l'Urbanisme (GPU) quand la commune y publie son document. Le règlement PDF de la zone est analysé pour en extraire emprise au sol, retraits et espaces verts." },
  { title: "Risques et servitudes", body: "Risques déclarés sur la commune (Géorisques / GASPAR), aléa retrait-gonflement des argiles à la coordonnée, et servitudes d'utilité publique (ABF, PPRI, PPRT, sites classés) via l'API Carto du Géoportail de l'Urbanisme. Vérification en mairie indispensable : l'absence de résultat ne garantit pas l'absence de servitude." },
  { title: "Bilan promoteur", body: "Surface de plancher potentielle, chiffre d'affaires, coûts de construction, frais et marge. Vous ajustez les hypothèses et le bilan est recalculé." },
  { title: "Comparables DVF", body: "Mutations issues des Demandes de Valeurs Foncières autour de la parcelle (rayon de 500 m par défaut), avec prix au m² de référence." },
  { title: "Potentiel solaire", body: "Irradiation solaire annuelle et orientation optimale à la position de la parcelle, d'après PVGIS (Commission européenne). Une indisponibilité de PVGIS ne bloque pas l'analyse." },
  { title: "Export PDF et partage", body: "Le rapport d'analyse s'exporte en PDF et peut être partagé via un lien public que vous activez ou désactivez." },
];

const dataSources = [
  "Base Adresse Nationale", "Cadastre (API Carto IGN)", "Géoportail de l'Urbanisme", "DVF (Etalab)",
  "Géorisques (GASPAR et argiles)", "RGE Alti (IGN)", "Zonage A / B / C (data.gouv)", "OpenStreetMap", "Base Carbone (ADEME)",
  "Servitudes d'utilité publique (API Carto GPU)", "PVGIS (Commission européenne)",
];

/* Chiffres clés du hero, dérivés des sources et fonctionnalités présentées
   sur cette page ainsi que du rayon DVF documenté dans « Comparables DVF ». */
const heroStats = [
  {
    value: String(dataSources.length),
    label: "Sources publiques croisées",
    note: "Cadastre IGN, Géoportail de l'Urbanisme, DVF, Géorisques, zonage A/B/C, OpenStreetMap, RGE Alti. France métropolitaine et DOM, dans la limite des communes publiant leur document sur le GPU.",
  },
  {
    value: String(features.length),
    label: "Volets d'analyse par parcelle",
    note: "Parcelle, zonage et règles, risques et servitudes, bilan promoteur, comparables DVF, potentiel solaire, export PDF.",
  },
  {
    value: "500",
    unit: "m",
    label: "Rayon des comparables DVF",
    note: "Mutations relevées autour de la parcelle, avec prix au m² de référence.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Les trois blocs JSON-LD passent par <JsonLd>, seule et unique
       * sérialisation du site (components/JsonLd.tsx) : elle neutralise en
       * amont les caractères que React échapperait dans un <script>, où les
       * entités HTML ne sont pas décodées — un futur « & » dans
       * organization.json (« Cadastre & GASPAR ») aurait sinon été exécuté
       * en « &amp; », corrompant la valeur. */}
      <JsonLd schema={softwareApplicationSchema} />
      <JsonLd schema={organizationSchema} />
      <JsonLd schema={websiteSchema} />

      {/* En-tête partagé avec les pages métier (components/SiteHeader.tsx). */}
      <SiteHeader />

      {/* Scène 3D fixe derrière toute la page : une parcelle, puis une maison
          qui se construit au fil du scroll (components/PageScene.tsx). Le
          contenu passe au-dessus (z-10) ; les sections de texte posent un
          voile clair (.scene-veil) pour rester lisibles, et trois « pauses »
          (<ScrollBeat>) laissent la scène se lire seule. */}
      <PageScene />
      <div className="relative z-10">
      {/* Repère <main> : absent jusqu'au 20/10/2026 (trouvé par les tests E2E),
          alors que les pages métier l'ont. Le pied de page reste hors de <main>. */}
      <main>

      {/* ===== HERO — fond transparent : la maison 3D fixe se lit à droite =====
           Le texte et les chiffres du hero sont inchangés. L'ancienne
           maquette 3D encadrée est remplacée par la scène de page. */}
      <section className="relative overflow-hidden pt-8" style={{ background: "transparent" }}>
        {/* Voile côté texte : le paragraphe du hero ne doit jamais passer sur un toit du voisinage. */}
        <div
          className="pointer-events-none absolute inset-0 max-lg:hidden"
          aria-hidden="true"
          style={{ background: "linear-gradient(90deg, color-mix(in srgb, var(--paper) 94%, transparent) 0%, color-mix(in srgb, var(--paper) 70%, transparent) 42%, transparent 66%)" }}
        />
        <div className="relative z-10 mx-auto max-w-[1320px] px-6 pb-24 lg:pb-32 lg:pt-16">
          <div className="grid grid-cols-1 items-start lg:grid-cols-12 lg:gap-6">
            <div className="text-veil flex flex-col items-start lg:col-span-6">
              <h1 className="font-display text-[length:var(--text-hero)] font-normal leading-[0.98] tracking-[-0.03em]" style={{ color: "var(--ink)" }}>
                Le potentiel d&apos;une parcelle,<br />
                <span style={{ borderBottom: "4px solid var(--terracotta)" }}>sources à l&apos;appui.</span>
              </h1>

              <p className="mt-8 max-w-xl text-[17px] leading-relaxed md:text-[19px]" style={{ color: "var(--ink-soft)" }}>
                {BRAND_NAME} croise le cadastre IGN, le Géoportail de l&apos;Urbanisme, les transactions DVF et les risques Géorisques, puis en tire une enveloppe constructible maximale théorique et un bilan promoteur.
              </p>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed max-md:order-last max-md:mt-6 md:text-[16px]" style={{ color: "var(--ink)" }}>
                Chaque résultat indique la source dont il provient. Pour une règle lue dans le PLU, la page et l&apos;extrait du règlement sont cités quand ils sont disponibles. Une donnée manquante est signalée, jamais présentée comme une absence de contrainte.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <TrackedCta
                  href={CALENDLY_URL}
                  eventName="book_demo"
                  eventParams={{ cta_location: "hero" }}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brand inline-flex h-13 items-center gap-2 px-7 text-sm font-semibold"
                  style={{ height: 52 }}
                >
                  Prendre rendez-vous
                  <IconArrow />
                </TrackedCta>
                <TrackedCta
                  href={APP_SIGNUP_URL}
                  eventName="start_free_trial"
                  eventParams={{ cta_location: "hero" }}
                  className="btn-ghost inline-flex items-center gap-2 px-7 text-sm font-semibold"
                  style={{ height: 52 }}
                >
                  Essai gratuit
                </TrackedCta>
              </div>
              <span className="mt-4 inline-block text-[13px]" style={{ color: "var(--ink-soft)" }}>Rendez-vous : échange personnalisé autour de votre projet foncier.</span>
            </div>

            {/* Place de la scène fixe : colonne de droite sur grand écran,
                au-dessus du texte en dessous de 1024 px. */}
            <div className="hero-scene-slot max-lg:order-first lg:col-span-6 lg:min-h-[480px]" aria-hidden="true" />
          </div>

          {/* Chiffres clés en ligne, séparés par un filet : aucune carte. */}
          <dl className="stat-row text-veil max-lg:pt-14 lg:mt-24">
            {heroStats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[14px] font-semibold" style={{ color: "var(--ink)" }}>{stat.label}</dt>
                <dd className="stat-value">
                  {stat.value}
                  {stat.unit ? <span className="stat-unit">{stat.unit}</span> : null}
                </dd>
                <dd className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>{stat.note}</dd>
              </div>
            ))}
          </dl>

          <p className="text-veil max-w-2xl max-lg:pt-10 lg:mt-10 text-[12px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>{DISCLAIMER_SHORT}</p>
        </div>
      </section>

      {/* ===== PAUSE 01 — la parcelle et son contour ===== */}
      <ScrollBeat
        progress={0.3}
        kicker="Adresse"
        title="Partir d'une adresse"
        body="Saisissez une adresse ou une référence cadastrale : la parcelle et son contour sont récupérés via l'API Carto Cadastre de l'IGN."
        source="Source : Base Adresse Nationale, cadastre IGN"
      />

      {/* ===== SOURCES ===== */}
      <section id="sources" className="scene-veil border-y py-10" style={{ borderColor: "var(--line-strong)" }}>
        <div className="mx-auto max-w-[1180px] px-6">
          <h2 className="font-display text-2xl font-normal tracking-tight" style={{ color: "var(--ink)" }}>
            Les sources publiques interrogées par {BRAND_NAME}
          </h2>
          <ul className="m-0 mt-6 grid list-none grid-cols-1 gap-x-8 gap-y-2 p-0 text-[14px] sm:grid-cols-2 lg:grid-cols-3" style={{ color: "var(--ink)" }}>
            {dataSources.map((source) => (
              <li key={source} className="border-t pt-2" style={{ borderColor: "var(--line)" }}>{source}</li>
            ))}
          </ul>
          <p className="mt-8 max-w-3xl text-[12px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>
            {DATA_ATTRIBUTION}{" "}
            <a href={`${APP_URL}/sources`} className="underline transition hover:opacity-70">Détail des sources et licences</a>.
          </p>
        </div>
      </section>

      {/* ===== FONCTIONNALITÉS ===== */}
      <section id="fonctionnalites" className="scene-veil py-28">
        <div className="mx-auto max-w-[1180px] px-6">
          <div className="mb-14 max-w-3xl">
            <h2 className="font-display text-4xl font-normal leading-[1.05] tracking-tight md:text-5xl" style={{ color: "var(--ink)" }}>
              De l&apos;adresse au bilan promoteur,<br />sans changer d&apos;onglet.
            </h2>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              Seules les capacités effectivement disponibles dans le produit sont listées ci-dessous.
            </p>
          </div>

          <dl className="feature-list">
            {features.map((f) => (
              <div key={f.title}>
                <dt className="font-display text-xl font-normal" style={{ color: "var(--ink)" }}>{f.title}</dt>
                <dd className="m-0 text-[14.5px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>{f.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ===== PAUSE 02 — les règles du PLU ===== */}
      <ScrollBeat
        progress={0.62}
        kicker="Règles d'urbanisme"
        title="Les règles lues dans le PLU"
        body="Le zonage est lu dans le Géoportail de l'Urbanisme, puis le règlement de la zone est analysé pour en extraire emprise, retraits et espaces verts."
        source="Source : Géoportail de l'Urbanisme"
      />

      {/* ===== MÉTHODE ===== */}
      <section id="produit" className="scene-veil relative overflow-hidden border-t py-28" style={{ borderColor: "var(--line-strong)" }}>
        <div className="relative mx-auto max-w-[1180px] px-6">
          <div className="mb-10 max-w-3xl">
            <h2 className="font-display text-4xl font-normal leading-[1.05] tracking-tight md:text-5xl" style={{ color: "var(--ink)" }}>
              Comment se déroule une analyse
            </h2>
          </div>
          <div>
            {[
              { n: "01", title: "Saisissez une adresse", body: "Adresse via la Base Adresse Nationale, référence cadastrale ou clic sur la carte : la parcelle et son contour sont récupérés auprès de l'API Carto Cadastre de l'IGN." },
              { n: "02", title: "Les sources sont croisées", body: "Zonage GPU, règlement PDF de la zone analysé automatiquement, mutations DVF alentour, risques Géorisques, zonage fiscal A/B/C, bâti OpenStreetMap et altimétrie IGN." },
              { n: "03", title: "Verdict et bilan", body: "Enveloppe constructible en maximum théorique, visualisation 3D, comparables de marché et bilan promoteur ajustable. Export PDF et lien de partage activable." },
            ].map((step) => (
              <div key={step.n} className="process-row">
                <div className="process-num">{step.n}</div>
                <div className="pt-1.5 md:pt-3">
                  <h3 className="font-display mb-2.5 text-xl font-normal md:text-2xl" style={{ color: "var(--ink)" }}>{step.title}</h3>
                  <p className="max-w-2xl text-[14.5px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PÉRIMÈTRE & LIMITES ===== */}
      <section id="perimetre" className="scene-veil border-t py-28" style={{ borderColor: "var(--line-strong)" }}>
        <div className="mx-auto max-w-[1180px] px-6">
          <div className="mb-14 max-w-3xl">
            <h2 className="font-display text-4xl font-normal leading-[1.05] tracking-tight md:text-5xl" style={{ color: "var(--ink)" }}>
              Ce que l&apos;outil fait,<br />et ce qu&apos;il ne fait pas.
            </h2>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              La liste ci-dessous correspond au produit tel qu&apos;il fonctionne aujourd&apos;hui.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-px lg:grid-cols-2" style={{ background: "var(--line-strong)", border: "1px solid var(--line-strong)" }}>
            <div>
              <div className="h-full p-7" style={{ background: "var(--paper-raised)" }}>
                <div className="mono-label mb-5" style={{ color: "var(--brand)" }}>Inclus</div>
                <ul className="space-y-3 text-[13.5px] leading-relaxed" style={{ color: "var(--ink)" }}>
                  {[
                    "Identification de la parcelle et de son contour (cadastre IGN).",
                    "Zonage d'urbanisme lu dans le Géoportail de l'Urbanisme quand la commune y publie son document.",
                    "Analyse automatisée du règlement de zone : emprise au sol, retraits, espaces verts.",
                    "Risques recensés sur la commune et aléa retrait-gonflement des argiles (Géorisques).",
                    "Servitudes d'utilité publique (ABF, PPRI, PPRT, sites classés) via l'API Carto du GPU, vérification en mairie indispensable.",
                    "Mutations DVF autour de la parcelle, rayon de 500 m par défaut.",
                    "Potentiel solaire réel de la parcelle (PVGIS, Commission européenne) : irradiation annuelle mesurée et orientation optimale.",
                    "Enveloppe constructible : maximum théorique, hors retraits, prospects et gabarit.",
                    "Visualisation 3D du terrain et de son environnement bâti.",
                    "Bilan promoteur paramétrable, export PDF et lien de partage.",
                    "Détection des contraintes bloquantes vérifiée à chaque déploiement sur un jeu de cas de référence.",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5"><IconCheck />{item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <div className="h-full p-7" style={{ background: "var(--paper-raised)" }}>
                <div className="mono-label mb-5" style={{ color: "var(--ink-soft)" }}>Non inclus à ce jour</div>
                <ul className="space-y-3 text-[13.5px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>
                  {[
                    "Les communes dont le document d'urbanisme n'est pas publié sur le GPU : le zonage n'y est pas garanti.",
                    "Toute valeur d'instruction officielle : l'outil ne délivre ni certificat d'urbanisme, ni autorisation.",
                    "Une API publique, le SSO ou la marque blanche : non disponibles à ce jour.",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5"><IconX />{item}</li>
                  ))}
                </ul>
                <p className="mt-6 border-t pt-5 text-[12px] leading-relaxed" style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}>
                  {DISCLAIMER_SHORT}{" "}
                  <a href={`${APP_URL}/cgv`} className="underline transition hover:opacity-70">Conditions générales</a>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PAUSE 03 — le potentiel constructible ===== */}
      <ScrollBeat
        progress={0.93}
        kicker="Potentiel"
        title="Ce que le terrain permet de bâtir"
        body="L'enveloppe constructible maximale théorique se dessine. Elle ne remplace pas la vérification en mairie, et l'outil indique quand il ne sait pas."
        source="Enveloppe théorique, à confirmer en mairie"
      >
        <TrackedCta
          href={CALENDLY_URL}
          eventName="book_demo"
          eventParams={{ cta_location: "scene_beat" }}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-brand inline-flex items-center gap-2 px-7 text-sm font-semibold"
          style={{ height: 52 }}
        >
          Prendre rendez-vous
          <IconArrow />
        </TrackedCta>
      </ScrollBeat>

      {/* ===== PRICING ===== */}
      <section id="tarifs" className="scene-veil border-t py-28" style={{ borderColor: "var(--line-strong)" }}>
        <div className="mx-auto max-w-[1180px] px-6">
          <div className="mb-14 max-w-3xl">
            <h2 className="font-display text-4xl font-normal leading-[1.05] tracking-tight md:text-5xl" style={{ color: "var(--ink)" }}>
              Tarifs et quotas d&apos;analyses
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              Choisissez l&apos;offre adaptée à votre volume d&apos;analyses ou échangeons sur votre projet. Les quotas des offres payantes sont comptés sur une fenêtre glissante de 30 jours ; l&apos;essai gratuit offre 2 analyses au total, non renouvelées.
            </p>
          </div>

          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-px sm:grid-cols-2 xl:grid-cols-4" style={{ background: "var(--line-strong)", border: "1px solid var(--line-strong)" }}>
            {PUBLIC_PLAN_LIST.map((plan) => {
              return (
                <div key={plan.id}>
                <div
                  className="relative flex h-full flex-col"
                  style={{ background: "var(--paper-raised)" }}
                >
                  <div className="flex flex-1 flex-col p-7">
                  <div className="text-[15px] font-semibold" style={{ color: "var(--ink)" }}>{plan.name}</div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-normal xl:text-[32px]" style={{ color: "var(--ink)" }}>{plan.priceLabel}</span>
                  </div>
                  {/* Mention fiscale inutile sur l'offre gratuite ; elle reste sous chaque prix payant. */}
                  {plan.id === "FREE" ? null : (
                    <p className="mt-1.5 text-[12px] leading-snug" style={{ color: "var(--ink-soft)" }}>{PRICE_TAX_NOTICE}</p>
                  )}
                  <p className="mt-2 text-[13px]" style={{ color: "var(--ink-soft)" }}>{plan.tagline}</p>
                  <div className="mt-4 px-3 py-2 text-[13px]" style={{ background: "var(--brand-soft)", color: "var(--ink)" }}>
                    {plan.quotaLabel}
                  </div>
                  {plan.includes ? (
                    <p className="mt-6 text-[13px] font-semibold" style={{ color: "var(--ink)" }}>{plan.includes}</p>
                  ) : null}
                  <ul className={`${plan.includes ? "mt-3" : "mt-6"} flex-1 space-y-2.5 text-[13px]`} style={{ color: "var(--ink)" }}>
                    {plan.features.map((feature) => (
                      <li key={feature.label} className="flex gap-2" style={!feature.included ? { color: "var(--ink-soft)" } : undefined}>
                        {feature.included ? <IconCheck /> : <IconX />}
                        <span>
                          {feature.label}
                          {feature.note ? <span style={{ color: "var(--ink-soft)" }}> · {feature.note}</span> : null}
                        </span>
                      </li>
                    ))}
                    {plan.includes ? null : (
                      <li className="flex gap-2">
                        <IconCheck />
                        <span>{plan.retentionLabel}</span>
                      </li>
                    )}
                  </ul>
                  {plan.id === "FREE" ? (
                    <TrackedCta
                      href={APP_SIGNUP_URL}
                      eventName="start_free_trial"
                      eventParams={{ cta_location: "pricing", plan: plan.id }}
                      className="btn-brand mt-7 flex h-11 w-full items-center justify-center text-sm font-medium"
                    >
                      Essayer gratuitement
                    </TrackedCta>
                  ) : plan.id === "ENTERPRISE" ? (
                    <TrackedCta
                      href={CALENDLY_URL}
                      eventName="book_demo"
                      eventParams={{ cta_location: "pricing", plan: plan.id }}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost mt-7 flex h-11 w-full items-center justify-center text-sm font-medium"
                    >
                      Nous contacter
                    </TrackedCta>
                  ) : (
                    // Starter/Pro : paiement direct, sans compte préalable — voir
                    // app/checkout/{starter,pro}/page.tsx côté app (guest checkout
                    // Stripe, lien au compte après paiement sur /welcome).
                    <TrackedCta
                      href={`${APP_URL}/checkout/${plan.id.toLowerCase()}`}
                      eventName="start_paid_checkout"
                      eventParams={{ cta_location: "pricing", plan: plan.id }}
                      className="btn-brand mt-7 flex h-11 w-full items-center justify-center text-sm font-medium"
                    >
                      Souscrire
                    </TrackedCta>
                  )}
                  </div>
                </div>
                </div>
              );
            })}
          </div>

          <p className="mt-8 max-w-3xl text-[12px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>
            Les capacités listées sont celles réellement disponibles à ce jour ; celles marquées « sur demande » font l&apos;objet d&apos;un accord au cas par cas et ne constituent pas un engagement contractuel.{" "}
            <a href={`${APP_URL}/cgv`} className="underline transition hover:opacity-70">Conditions générales</a>.
          </p>
        </div>
      </section>

      <div className="scene-veil">
        <FaqSection />
      </div>

      {/* ===== CTA — feuille de plan encadrée, repères d'angle ===== */}
      <section className="scene-veil border-t py-24" style={{ borderColor: "var(--line-strong)" }}>
        <div className="mx-auto max-w-[1180px] px-6">
          <div className="reg-marks grid-paper relative overflow-hidden p-12 md:p-16" style={{ border: "1px solid var(--brand)" }}>
            <div className="relative grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <h2 className="font-display text-3xl font-normal leading-tight tracking-tight md:text-4xl" style={{ color: "var(--ink)" }}>
                  Parlons d&apos;une parcelle<br />que vous connaissez déjà.
                </h2>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>
                  Présentez-nous un terrain ou une opération : nous pourrons vous montrer comment Fonciable aide à en qualifier le potentiel.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <TrackedCta
                  href={CALENDLY_URL}
                  eventName="book_demo"
                  eventParams={{ cta_location: "final_cta" }}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brand inline-flex items-center justify-center gap-2 px-6 text-sm font-semibold"
                  style={{ height: 52 }}
                >
                  Prendre rendez-vous
                  <IconArrow />
                </TrackedCta>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SOLUTIONS — entrée vers les pages métier =====
           Un bloc de contenu plutôt qu'un menu déroulant : l'entrée reste
           atteignable au clavier et en mobile sans introduire un composant
           client à gérer (focus, échappement, fermeture au clic extérieur). */}
      <section id="solutions" className="scene-veil border-t py-24" style={{ borderColor: "var(--line-strong)" }} aria-labelledby="solutions-heading">
        <div className="mx-auto max-w-[1180px] px-6">
          <div className="mb-12 max-w-3xl">
            <h2 id="solutions-heading" className="font-display text-4xl font-normal leading-[1.05] tracking-tight md:text-5xl" style={{ color: "var(--ink)" }}>
              Choisir la page qui correspond à votre métier
            </h2>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              Selon le moment où vous intervenez sur un terrain, la question n&apos;est pas la même. Chaque page détaille la méthode, les données mobilisées et les limites à connaître.
            </p>
          </div>
          <div className="spec-grid">
            {SOLUTION_PAGES.map((page) => (
              <div key={page.slug} className="col-span-6 md:col-span-3">
                <Link href={page.slug} className="card-lift flex h-full flex-col p-7">
                  <h3 className="font-display m-0 text-xl font-normal" style={{ color: "var(--ink)" }}>{page.navLabel}</h3>
                  <p className="mt-3 flex-1 text-[13.5px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>{page.summary}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-[13px] font-medium" style={{ color: "var(--brand)" }}>
                    {page.linkLabel}
                    <IconArrow />
                  </span>
                </Link>
              </div>
            ))}
          </div>
          {/* Guides de fond (IMPLEMENTATION_PLAN § E) : méthode et textes
              officiels, chacun relié aux pages Solutions. */}
          <div className="mt-14">
            <h3 className="font-display mb-6 text-2xl font-normal tracking-tight" style={{ color: "var(--ink)" }}>Guides pratiques</h3>
            <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-4 p-0 md:grid-cols-2">
              {GUIDE_PAGES.map((page) => (
                <li key={page.slug}>
                  <Link href={page.slug} className="inline-flex items-center gap-2 text-[14.5px] font-medium transition hover:opacity-70" style={{ color: "var(--brand)" }}>
                    {page.linkLabel}
                    <IconArrow />
                  </Link>
                  <p className="mt-1 text-[13px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>{page.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      </main>

      {/* Pied de page partagé avec les pages métier (components/SiteFooter.tsx). */}
      <div className="scene-veil">
        <SiteFooter />
      </div>
      </div>
    </div>
  );
}
