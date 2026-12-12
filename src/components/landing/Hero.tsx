import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { NBSP } from "@/lib/format";
import { delai } from "@/lib/motion";
import type { Retour } from "./cta";
import { Container, CtaButton, SousLeBouton } from "./parts";

/*
 * Le héros (une proposition du 18 novembre 2026, tirée de l’avatar client : avatar-client/Avatar Client BLUSH.pdf) : son
 * moment à elle plutôt qu’une fonction, « votre conv » reçu, « à 2 h du mat » envoyé, puis la grande idée en une phrase
 * (la réponse est déjà dans la conv) ; puis (children) les convs qui défilent. Le titre d’avant, sur main : « Ta conv en
 * dit plus que tu crois. »
 */

/** La lueur blanche derrière le haut de la page (aussi celle du haut proposé le 12 décembre, HautChat.tsx). */
export const GLOW = "pointer-events-none absolute left-1/2 top-0 -z-10 h-[640px] w-[1100px] -translate-x-1/2 bg-[radial-gradient(closest-side,white,rgba(255,255,255,0))]";

/** `children` : ce qui suit dans le héros (les convs qui défilent). `retour` : qui revient (cta.ts). */
export function Hero({ retour, children }: { retour: Retour; children?: ReactNode }) {
  return (
    <section className={cn("relative isolate pt-14 lg:pt-24", children ? "pb-10 lg:pb-14" : "pb-12 lg:pb-16")}>
      <span aria-hidden="true" className={GLOW} />
      <Container className="flex flex-col items-center text-center">
        <h1 className="m-0 text-[38px] font-black leading-[1.26] tracking-[-0.035em] sm:text-[58px] lg:text-[74px]">
          <span className="block">
            Tu relis <Said>votre conv</Said>
          </span>{" "}
          <span className="block">
            <Said me>{"à 2\u00a0h du mat"}</Said>
            {NBSP}?
          </span>
        </h1>
        {/*
         * Ce que BLUSH lit, en toutes lettres : la seule phrase visible de la landing qui le dit en entier (les logos des
         * applis sont aria-hidden, et « Toutes tes applis, même par captures » vient bien plus bas), avec « ce qui se passe
         * vraiment entre vous », comme le titre de la page. Pas plus longue : à 320 × 568, le bouton reste dans le premier écran
         */}
        <p className="m-0 mt-6 max-w-[600px] text-carte font-extrabold leading-[1.5] text-soft [text-wrap:balance] lg:mt-8 lg:text-[21px]">
          La réponse est déjà écrite dedans. BLUSH lit tout, captures ou export Instagram et WhatsApp, et te dit où vous en êtes, et quoi répondre.
        </p>
        <CtaButton retour={retour} className="mt-8 lg:mt-10" />
        <SousLeBouton retour={retour} />
      </Container>
      {children}
    </section>
  );
}

/** Une expression du titre dans une bulle : reçue (rose BLUSH, à gauche) ou envoyée par toi (bleue, qui arrive après). Aussi « BLUSH » dans le titre de HautChat.tsx. */
export function Said({ me = false, children }: { me?: boolean; children: string }) {
  const r = me ? 1.5 : -2;
  return (
    <span
      data-pop={me ? "" : undefined}
      className={cn(
        "mx-[0.04em] inline-block whitespace-nowrap px-[0.34em] pb-[0.12em] pt-[0.04em] align-[0.06em] text-[0.86em] leading-[1.1]",
        me
          ? "rounded-[0.5em_0.5em_0.16em_0.5em] bg-bubble-me text-white shadow-[0_20px_36px_-18px_rgba(26,102,219,0.7)]"
          : "rounded-[0.5em_0.5em_0.5em_0.16em] text-white [background:var(--rose-blush)] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_18px_34px_-18px_rgba(232,53,138,0.75)]",
      )}
      style={{ transform: `rotate(${r}deg)`, "--r": `${r}deg`, ...delai(0.45) }}
    >
      <span className="sr-only">«{NBSP}</span>
      {children}
      <span className="sr-only">{NBSP}»</span>
    </span>
  );
}
