import type { Metadata } from "next";
import { CONV_ENTIERE } from "@/contenu/conversation-entiere";
import { CHEMIN_CONV_ENTIERE, QUESTIONS_CONV_ENTIERE } from "@/contenu/questions-frequentes";
import { DonneesStructurees, donneesDUnePageProduit } from "@/lib/donnees-structurees";
import { pagePublique } from "@/lib/referencement";
import { URL_SITE } from "@/server/env";
import { ConvEntiereScreen } from "./ConvEntiereScreen";

/* Une page publique : indexée par les moteurs (src/lib/referencement.ts), dans le plan du site et /llms.txt */
export const metadata: Metadata = pagePublique(CHEMIN_CONV_ENTIERE, { title: CONV_ENTIERE.titreMoteurs, description: CONV_ENTIERE.description });

/** Ce que les moteurs et les assistants comprennent de la page : elle, ce dont elle parle (BLUSH), ses questions. */
const DONNEES_STRUCTUREES = donneesDUnePageProduit(
  { chemin: CHEMIN_CONV_ENTIERE, nom: CONV_ENTIERE.titreMoteurs, description: CONV_ENTIERE.description, questions: QUESTIONS_CONV_ENTIERE },
  URL_SITE,
);

/** Statique : ses textes vivent dans src/contenu (conversation-entiere.ts, questions-frequentes.ts). */
export default function Page() {
  return (
    <>
      <DonneesStructurees donnees={DONNEES_STRUCTUREES} />
      <ConvEntiereScreen />
    </>
  );
}
