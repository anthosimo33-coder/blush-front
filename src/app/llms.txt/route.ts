import { articlesDu, cheminDe, RUBRIQUES } from "@/contenu/articles";
import type { Genre } from "@/contenu/articles/types";
import { FICHE_ASSISTANTS, PAGE_CONV_ENTIERE } from "@/contenu/fiche-assistants";
import { PAS_BLUSH_DE_LUKA } from "@/contenu/homonyme";
import { PHRASE_D_IDENTITE } from "@/contenu/identite";
import { QUESTIONS_ACCUEIL } from "@/contenu/questions-frequentes";
import { PAGES_PUBLIQUES } from "@/lib/referencement";
import { URL_SITE } from "@/server/env";

/*
 * /llms.txt : BLUSH présenté aux assistants, en Markdown (le format proposé sur llmstxt.org) : sa phrase, sa fiche (ce
 * qu’on envoie, ce qu’on reçoit, les prix, la confidentialité, les limites : src/contenu/fiche-assistants.ts), les
 * questions de la landing, puis ses pages publiques et ses articles, tirés des mêmes listes que le plan du site
 * (src/lib/referencement.ts, src/contenu/articles).
 * Statique, refait à chaque build. Aucun effet attendu sur Google, qui ne lit pas ce fichier (son journal, 15 juin
 * 2026) : il sert aux assistants qui le lisent. Pas de nom d’IA ici non plus.
 */
export const dynamic = "force-static";

/** L’adresse complète d’un chemin du site. */
const adresse = (chemin: string) => `${URL_SITE}${chemin === "/" ? "" : chemin}`;

/** La partie d’une rubrique : son hub, puis ses articles et leur description ; rien tant qu’elle est vide. */
function rubrique(genre: Genre): string[] {
  const articles = articlesDu(genre);
  if (!articles.length) return [];
  const { chemin, nom } = RUBRIQUES[genre];
  return ["", `## ${nom}`, "", `- [${nom}](${adresse(chemin)})`, ...articles.map((a) => `- [${a.titre}](${adresse(cheminDe(a))}): ${a.description}`)];
}

/** La fiche : un titre par partie, une ligne par fait. */
const fiche = () => FICHE_ASSISTANTS.flatMap(({ titre, lignes }) => ["", `## ${titre}`, "", ...lignes.map((l) => `- ${l}`)]);

/** Les questions de la landing, chacune son titre et sa réponse. */
const questions = () => ["", "## Questions fréquentes", ...QUESTIONS_ACCUEIL.flatMap(({ q, r }) => ["", `### ${q}`, "", r])];

/** Une page fixe dans la liste : son nom et son adresse, et sa phrase quand elle en a une (la page de l’export). */
const lignePage = ({ chemin, nom }: { chemin: string; nom: string }) =>
  `- [${nom}](${adresse(chemin)})${chemin === PAGE_CONV_ENTIERE.chemin ? `: ${PAGE_CONV_ENTIERE.phrase}` : ""}`;

/** Le texte du fichier. */
function texteLlms(): string {
  return [
    "# BLUSH",
    "",
    `> ${PHRASE_D_IDENTITE}`,
    "",
    `BLUSH (askblush.com) est une appli web en français. Le site\u00a0: ${URL_SITE}`,
    "",
    PAS_BLUSH_DE_LUKA,
    ...fiche(),
    ...questions(),
    "",
    "## Pages",
    "",
    ...PAGES_PUBLIQUES.map(lignePage),
    ...rubrique("guide"),
    ...rubrique("lexique"),
    "",
  ].join("\n");
}

export function GET() {
  return new Response(texteLlms(), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
