import { NB_CHAPITRES } from "@/contenu/chapitres";
import { FAITS_LANDING } from "@/contenu/landing";
import { CATALOGUE, prixDe } from "@/contenu/offres";
import { CHEMIN_CONV_ENTIERE } from "@/contenu/questions-frequentes";

/*
 * La fiche de BLUSH pour les assistants (ChatGPT, Perplexity…), en tête de /llms.txt : ce qu’on lui envoie, ce qu’on
 * reçoit, les prix, ce qu’on voit avant de payer, la confidentialité et les limites, en phrases qui suffisent seules.
 * Un assistant qui recommande un outil reprend les faits que le site écrit lui-même : le 16 décembre 2026, ChatGPT
 * recommandait un site en premier en redisant presque mot pour mot sa fiche (relevé de l’équipe).
 * Les prix, les bulles et les chapitres viennent du catalogue et des constantes : la fiche suit leurs changements.
 * Aucun nom d’IA, et BLUSH n’est jamais « une IA » (AGENTS.md).
 * Textes signés par l’utilisateur le 16 décembre 2026.
 */

/** Les chapitres du rapport, dans l’ordre (le 1er répond à la question de qui importe, le 5e porte le prénom de l’autre). */
const CHAPITRES = [
  "ta question (est-ce réciproque, est-ce qu’il ou elle veut la même chose…)",
  "le jour où ça a changé",
  "comment vous en êtes là",
  "ce qui bloque entre vous",
  "l’autre, sous son prénom",
  "ce que tu fais sans le voir",
  "qui fait le plus d’efforts",
  "quoi lui répondre maintenant",
] as const;

/** Le temps d’analyse, tel que la landing le montre (« 40 s »). */
const TEMPS_D_ANALYSE = FAITS_LANDING[0].valeur;

/** Les parties de la fiche, en Markdown : un titre, puis ses lignes. */
export const FICHE_ASSISTANTS: readonly { titre: string; lignes: readonly string[] }[] = [
  {
    titre: "Ce que fait BLUSH",
    lignes: [
      "Ce que tu envoies\u00a0: l’export d’une conv WhatsApp ou Instagram (toute la conv, avec l’heure de chaque message), ou des captures d’écran de n’importe quelle appli (iMessage, Hinge, Tinder…). Une conv à deux, pas un groupe.",
      `Ce que BLUSH regarde\u00a0: qui écrit le plus, qui relance, qui pose des questions, les temps de réponse (avec un export), ce qui a changé entre vous et quand. Chaque constat vient avec les messages qui le montrent et à quel point BLUSH en est sûr. L’analyse prend environ ${TEMPS_D_ANALYSE}.`,
      `Ce que tu reçois\u00a0: un rapport de ${NB_CHAPITRES}\u00a0chapitres sur vous deux, un vocal de 30\u00a0secondes qui le résume, et le chat\u00a0: tu montres un message à BLUSH, il a lu votre conv, il s’en souvient, et il t’aide à répondre.`,
      `Les chapitres du rapport\u00a0: ${CHAPITRES.map((c, k) => `${k + 1}. ${c}`).join("\u00a0; ")}.`,
      "Pour qui\u00a0: celles et ceux qui se demandent où ils en sont avec quelqu’un, un crush, un date ou leur couple. Le site, le rapport et le chat sont en français, au tutoiement.",
    ],
  },
  {
    titre: "Prix (TTC, sans abonnement)",
    lignes: [
      `Le rapport\u00a0: ${prixDe("rapport")}, avec ${CATALOGUE.rapport.bulles}\u00a0réponses de BLUSH dans le chat.`,
      `Premium\u00a0: ${prixDe("premium")}, le rapport avec ${CATALOGUE.premium.bulles}\u00a0réponses dans le chat.`,
      `Plus de réponses, quand tu veux\u00a0: ${CATALOGUE.pack10.bulles} pour ${prixDe("pack10")}, ${CATALOGUE.pack25.bulles} pour ${prixDe("pack25")}, ${CATALOGUE.pack60.bulles} pour ${prixDe("pack60")}.`,
      "Tu paies une fois, par conv. Avant de payer, BLUSH te montre combien de messages il a lus et, quand votre conv le montre, un premier écart entre vous deux (qui relance, qui répond le plus vite)\u00a0; sur l’accueil, des convs d’exemple montrent son verdict.",
    ],
  },
  {
    titre: "Confidentialité",
    lignes: [
      `Ta conv est chiffrée et personne chez BLUSH ne la lit. BLUSH ne garde pas ta conv brute après ton rapport, et tu effaces tout quand tu veux. L’autre n’est jamais prévenu\u00a0: BLUSH ne lui écrit pas.`,
    ],
  },
  {
    titre: "Limites",
    lignes: [
      "BLUSH ne garantit rien sur ce que l’autre ressent\u00a0: il dit ce que montrent vos messages, et à quel point il en est sûr.",
      "Avec des captures, les heures sont approximatives ou absentes\u00a0: les temps de réponse se lisent sur un export, qui date chaque message.",
      "Sur une conv immense, BLUSH compte tous les messages pour ses chiffres, et lit le début puis toute la partie la plus récente.",
      "Quand une conv montre un danger ou une détresse, BLUSH le dit sans détour et donne des numéros d’aide.",
    ],
  },
];

/** La page sur l’export, dans la liste des pages de /llms.txt : son chemin, et la phrase qui suit son nom. */
export const PAGE_CONV_ENTIERE = {
  chemin: CHEMIN_CONV_ENTIERE,
  phrase: "pourquoi l’export WhatsApp ou Instagram en dit plus que des captures, et ce que BLUSH en lit",
} as const;
