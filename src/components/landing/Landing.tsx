import { TESTIMONIALS } from "@/contenu/landing";
import { QUESTIONS_ACCUEIL } from "@/contenu/questions-frequentes";
import { ConvsExemples } from "./ConvsExemples";
import type { Retour } from "./cta";
import { HautChat } from "./HautChat";
import { CaTeParle, DejaEssaye, NuitAvecBlush } from "./LaNuit";
import { Apparitions } from "./ilots";
import { Facts, LandingFrame, Quotidien, Reviews } from "./parts";
import { PiedDePage } from "./PiedDePage";
import { Questions } from "./Questions";

/*
 * La landing (/) : la promesse en bulles, les convs qui défilent (on en touche une, BLUSH montre son verdict), ce
 * qu’elle vit, ce qu’elle a déjà essayé et une nuit avec BLUSH (LaNuit.tsx, d’après l’avatar client), le quotidien en
 * bloc noir, les avis (seulement s’il y en a de vrais, src/contenu/landing.ts), les faits, les questions qu’on se pose
 * avant d’importer (Questions.tsx, depuis le 16 décembre 2026), puis le pied de page en grand bloc rose, qui fait le
 * dernier appel (PiedDePage.tsx).
 * `retour` : qui revient, connecté (src/app/retour) ; ses boutons mènent alors à son accueil.
 * Le haut (HautChat.tsx, depuis le 12 décembre 2026) : le geste des pubs Meta, son message montré à BLUSH avant de
 * répondre, dans les bulles du vrai chat.
 * Un composant serveur : seuls ses îlots (ilots.tsx, ilots-pied.tsx, ConvsExemples.tsx) partent dans le navigateur.
 */
export function Landing({ retour = null }: { retour?: Retour }) {
  /* Les avis à montrer : les vrais seulement (aucun : pas de section) */
  const reviews = TESTIMONIALS;
  return (
    <LandingFrame retour={retour} pied={<PiedDePage retour={retour} />}>
      <HautChat retour={retour}>
        <ConvsExemples retour={retour} />
      </HautChat>
      <CaTeParle />
      <DejaEssaye />
      <NuitAvecBlush />
      <Quotidien />
      <Reviews items={reviews} />
      <Facts />
      <Questions id="questions-titre" titre="Avant d’importer ta conv" questions={QUESTIONS_ACCUEIL} />
      <Apparitions cle={reviews.length} />
    </LandingFrame>
  );
}
