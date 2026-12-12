import { TESTIMONIALS } from "@/contenu/landing";
import { ConvsExemples } from "./ConvsExemples";
import type { Retour } from "./cta";
import { HautChat } from "./HautChat";
import { Hero } from "./Hero";
import { CaTeParle, DejaEssaye, NuitAvecBlush } from "./LaNuit";
import { Apparitions } from "./ilots";
import { Facts, LandingFrame, Quotidien, Reviews } from "./parts";
import { PiedDePage } from "./PiedDePage";

/*
 * La landing (/) : la promesse en bulles, les convs qui défilent (on en touche une, BLUSH montre son verdict), ce
 * qu’elle vit, ce qu’elle a déjà essayé et une nuit avec BLUSH (LaNuit.tsx, d’après l’avatar client), le quotidien en
 * bloc noir, les avis (seulement s’il y en a de vrais, src/contenu/landing.ts), les faits, puis le pied de
 * page en grand bloc rose, qui fait le dernier appel (PiedDePage.tsx).
 * `retour` : qui revient, connecté (src/app/retour) ; ses boutons mènent alors à son accueil.
 * `haut` : le haut de la page. « chat » (une proposition du 12 décembre 2026, HautChat.tsx) : le geste des pubs Meta,
 * son message montré à BLUSH avant de répondre, dans les bulles du vrai chat. « avant » : le héros d’avant (Hero.tsx,
 * « Tu relis votre conv à 2 h du mat ? »), gardé à /accueil-avant jusqu’à la décision.
 * Un composant serveur : seuls ses îlots (ilots.tsx, ilots-pied.tsx, ConvsExemples.tsx) partent dans le navigateur.
 */
export function Landing({ retour = null, haut = "chat" }: { retour?: Retour; haut?: "chat" | "avant" }) {
  /* Les avis à montrer : les vrais seulement (aucun : pas de section) */
  const reviews = TESTIMONIALS;
  const Haut = haut === "chat" ? HautChat : Hero;
  return (
    <LandingFrame retour={retour} pied={<PiedDePage retour={retour} />}>
      <Haut retour={retour}>
        <ConvsExemples retour={retour} />
      </Haut>
      <CaTeParle />
      <DejaEssaye />
      <NuitAvecBlush />
      <Quotidien />
      <Reviews items={reviews} />
      <Facts />
      <Apparitions cle={reviews.length} />
    </LandingFrame>
  );
}
