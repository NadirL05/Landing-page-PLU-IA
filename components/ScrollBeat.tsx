import type { ReactNode } from "react";

/**
 * Pause de scène : une zone sans contenu produit où la scène fixe se lit
 * seule, avec une légende. `progress` est l'état de la scène quand cette
 * pause est au centre de l'écran (voir components/PageScene.tsx).
 *
 * La légende est affichée d'emblée : aucun texte masqué en attendant le
 * défilement (décision du 23/12/2026).
 */
export function ScrollBeat({
  progress,
  kicker,
  title,
  body,
  source,
  children,
}: {
  progress: number;
  kicker: string;
  title: string;
  body: string;
  source: string;
  children?: ReactNode;
}) {
  return (
    <section
      data-scene-beat={progress}
      aria-label={title}
      className="relative flex min-h-[88svh] items-end lg:items-center"
    >
      <div
        className="pointer-events-none absolute inset-0 max-lg:hidden"
        aria-hidden="true"
        style={{ background: "linear-gradient(90deg, color-mix(in srgb, var(--paper) 92%, transparent) 0%, color-mix(in srgb, var(--paper) 55%, transparent) 38%, transparent 62%)" }}
      />
      <div className="relative mx-auto w-full max-w-[1320px] px-6">
        <div className="text-veil max-lg:py-10 lg:max-w-[34rem]">
          <p className="kicker mb-3">{kicker}</p>
          <h2
            className="font-display text-[clamp(2.2rem,1.4rem+3vw,3.75rem)] font-normal leading-[1.04] tracking-[-0.025em]"
            style={{ color: "var(--ink)" }}
          >
            {title}
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed md:text-[17px]" style={{ color: "var(--ink-soft)" }}>
            {body}
          </p>
          <p className="mt-4 text-[13px]" style={{ color: "var(--ink-soft)" }}>{source}</p>
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
