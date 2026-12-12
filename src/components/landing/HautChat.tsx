import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { NBSP } from "@/lib/format";
import { delai } from "@/lib/motion";
import { CONV_DU_HAUT, HAUT_CHAT, type BulleDuHaut } from "@/contenu/landing-chat";
import { BULLE_DE_BLUSH, Bubble, coinsDeBulle, placeDansLeGroupe } from "@/components/ui/messages";
import type { Retour } from "./cta";
import { LogoBulle } from "./ilots";
import { Container, CtaButton, SousLeBouton } from "./parts";

/*
 * Le haut de la landing (proposé et retenu le 12 décembre 2026, textes et règles : src/contenu/landing-chat.ts), à la
 * place du héros « Tu relis votre conv à 2 h du mat ? » (Hero.tsx, retiré, dans l’historique) : ce qu’elle fait
 * (« Avant de lui répondre »), le titre (« Montre son message à BLUSH »), ce qu’il a de plus que les autres, le bouton,
 * puis une soirée avec BLUSH, dans les bulles du vrai chat. Le bouton passe avant la conv, comme le bouton d’achat
 * sous le nom d’un produit : à 390 × 844, le titre, le bouton, son message à elle et le moment daté que BLUSH lui cite
 * tiennent dans le premier écran. Sur ordinateur, la conv passe à droite. Puis (children) les convs qui défilent, comme
 * avant. Rendu sur le serveur : seul le logo part en îlot.
 */

/** La lueur blanche derrière le haut de la page. */
const GLOW = "pointer-events-none absolute left-1/2 top-0 -z-10 h-[640px] w-[1100px] -translate-x-1/2 bg-[radial-gradient(closest-side,white,rgba(255,255,255,0))]";

/** « BLUSH » dans le titre, dans une bulle rose reçue, inclinée, qui arrive après le reste (les guillemets ne sont lus que par les lecteurs d’écran). */
function Said({ children }: { children: string }) {
  return (
    <span
      data-pop=""
      className="mx-[0.04em] inline-block whitespace-nowrap rounded-[0.5em_0.5em_0.5em_0.16em] px-[0.34em] pb-[0.12em] pt-[0.04em] align-[0.06em] text-[0.86em] leading-[1.1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_18px_34px_-18px_rgba(232,53,138,0.75)] [background:var(--rose-blush)]"
      style={{ transform: "rotate(-2deg)", "--r": "-2deg", ...delai(0.45) }}
    >
      <span className="sr-only">«{NBSP}</span>
      {children}
      <span className="sr-only">{NBSP}»</span>
    </span>
  );
}

/** `children` : ce qui suit dans le haut (les convs qui défilent). `retour` : qui revient (cta.ts). */
export function HautChat({ retour, children }: { retour: Retour; children?: ReactNode }) {
  return (
    <section className={cn("relative isolate pt-7 lg:pt-20", children ? "pb-10 lg:pb-14" : "pb-12 lg:pb-16")}>
      <span aria-hidden="true" className={GLOW} />
      {/* Téléphone : le texte, le bouton, puis la conv. Ordinateur : le texte et le bouton à gauche, la conv à droite */}
      <Container className="grid justify-items-center lg:grid-cols-[minmax(0,1fr)_400px] lg:grid-rows-[auto_auto] lg:justify-items-start lg:gap-x-16">
        <div className="flex flex-col items-center text-center lg:col-start-1 lg:row-start-1 lg:items-start lg:self-end lg:text-left">
          <p className="m-0 text-detail font-black text-elle-ink lg:text-[19px]">{HAUT_CHAT.avant}</p>
          <h1 className="m-0 mt-1 text-[34px] font-black leading-[1.16] tracking-[-0.035em] [text-wrap:balance] sm:text-[52px] lg:mt-3 lg:text-[64px]">
            {HAUT_CHAT.titre} <Said>BLUSH</Said>
          </h1>
          <p className="m-0 mt-3 max-w-[480px] text-detail font-extrabold leading-[1.5] text-soft [text-wrap:balance] lg:mt-6 lg:text-[19px]">{HAUT_CHAT.sous}</p>
        </div>
        <div className="mt-5 flex flex-col items-center text-center lg:col-start-1 lg:row-start-2 lg:mt-9 lg:items-start lg:self-start lg:text-left">
          <CtaButton retour={retour} />
          <SousLeBouton retour={retour} />
        </div>
        <ConvDuHaut className="mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center" />
      </Container>
      {children}
    </section>
  );
}

/* Une bulle posée dans le fil : qui l’envoie, et ce qu’elle montre (un texte, ou le message de lui cité par BLUSH) */
type Piece = { de: BulleDuHaut["de"]; cle: string; corps: ReactNode; cite?: boolean };

/* Les bulles du fil, une par pièce : le message cité par BLUSH suit le texte qui l’annonce, dans sa propre bulle (comme bulleEcrite, accueil/bulles.tsx) */
const PIECES: Piece[] = CONV_DU_HAUT.bulles.flatMap((b, i): Piece[] => {
  const texte: Piece = { de: b.de, cle: `${i}`, corps: b.texte };
  if (b.de === "toi" || !b.cite) return [texte];
  return [
    texte,
    {
      de: "blush",
      cle: `${i}-cite`,
      cite: true,
      corps: (
        <Bubble from="elle" caption={b.cite.legende} prive={false} className="max-w-full">
          {b.cite.texte}
        </Bubble>
      ),
    },
  ];
});

/* Les groupes du fil : les pièces qui se suivent du même côté (leurs coins se resserrent, le logo suit la dernière de BLUSH) */
const GROUPES = PIECES.reduce<Piece[][]>((acc, p) => {
  const dernier = acc.at(-1);
  if (dernier?.[0]?.de === p.de) dernier.push(p);
  else acc.push([p]);
  return acc;
}, []);

/** Le délai d’arrivée de chaque pièce : le fil se lit comme il s’écrit, une bulle après l’autre (rien en mouvement réduit). */
const ARRIVEE = new Map(PIECES.map((p, i) => [p.cle, 0.5 + i * 0.32]));

/**
 * La soirée avec BLUSH : l’en-tête du contact (BLUSH, et ce qu’il a lu), puis le fil, dans les bulles du vrai chat
 * (BULLE_DE_BLUSH, tes messages en bleu, le sien cité en gris et daté), et la légende « Exemple ».
 */
function ConvDuHaut({ className }: { className?: string }) {
  return (
    <figure className={cn("m-0 w-full max-w-[400px] rounded-[30px] bg-paper px-3 pb-3.5 pt-3 shadow-card lg:px-4 lg:pb-5 lg:pt-4", className)}>
      {/* L’en-tête du contact, en une ligne : BLUSH, et ce qu’il a lu */}
      <div className="flex items-center gap-2 border-b border-[rgba(17,17,20,0.06)] px-1 pb-2.5">
        <LogoBulle size={24} className="shrink-0" />
        <span className="min-w-0 truncate text-left text-legende font-extrabold text-grey">
          <span className="font-black text-ink">BLUSH</span> {CONV_DU_HAUT.lu}
        </span>
      </div>
      <div className="mt-2.5 flex flex-col gap-2 text-left">
        {GROUPES.map((g) => (
          <Groupe key={g[0]!.cle} pieces={g} />
        ))}
      </div>
      <figcaption className="mt-3 text-center text-micro font-extrabold text-grey">{CONV_DU_HAUT.legende}</figcaption>
    </figure>
  );
}

/** Un groupe de bulles du même côté : les tiennes à droite, en bleu ; celles de BLUSH à gauche, en blanc, son logo à côté de la dernière. */
function Groupe({ pieces }: { pieces: Piece[] }) {
  const n = pieces.length;
  const toi = pieces[0]!.de === "toi";
  return (
    <div className={cn("flex flex-col gap-[3px]", toi ? "items-end" : "items-start")}>
      {/* Qui parle, pour un lecteur d’écran (les couleurs et les côtés le disent aux yeux) */}
      <span className="sr-only">{toi ? "Toi\u00a0:" : "BLUSH\u00a0:"}</span>
      {pieces.map((p, i) => {
        const place = placeDansLeGroupe(i, n);
        const arrivee = delai(ARRIVEE.get(p.cle) ?? 0);
        if (toi)
          return (
            <span
              key={p.cle}
              data-rise=""
              style={arrivee}
              className={cn("max-w-[84%] rounded-[20px] bg-toi-ink px-3.5 py-[7px] font-message text-detail font-bold leading-[1.35] text-white", coinsDeBulle("toi", place))}
            >
              {p.corps}
            </span>
          );
        return (
          <span key={p.cle} data-rise="" style={arrivee} className="flex w-full items-end gap-2">
            {i === n - 1 ? <LogoBulle size={26} className="-mb-0.5 shrink-0" /> : <span aria-hidden="true" className="w-[26px] shrink-0" />}
            <span className={cn(BULLE_DE_BLUSH, "max-w-[86%]", coinsDeBulle("blush", place), p.cite ? "px-3 pb-2 pt-2.5" : "px-3.5 py-[7px]")}>
              {p.cite ? p.corps : <span className="text-detail font-bold leading-[1.4]">{p.corps}</span>}
            </span>
          </span>
        );
      })}
    </div>
  );
}
