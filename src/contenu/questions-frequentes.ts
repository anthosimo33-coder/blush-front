import type { Route } from "next";
import { cheminDe } from "@/contenu/articles";
import { ANALYSER_UNE_CONVERSATION_INSTAGRAM } from "@/contenu/articles/analyser-une-conversation-instagram";
import { ANALYSER_UNE_CONVERSATION_WHATSAPP } from "@/contenu/articles/analyser-une-conversation-whatsapp";
import { NB_CHAPITRES } from "@/contenu/chapitres";
import { CATALOGUE, prixDe } from "@/contenu/offres";

/*
 * Les questions qu’on pose avant d’importer sa conv, avec leurs réponses : en bas de la landing (« Avant d’importer ta
 * conv »), en bas de /conversation-entiere, et dans /llms.txt. Les assistants (ChatGPT, Perplexity…) recommandent un
 * site d’après ce que ses pages disent mot pour mot : la question telle qu’on la tape, puis une réponse qui suffit seule.
 * Le 16 décembre 2026, sur « un site français qui analyse ma conv avec mon crush », ChatGPT citait six sites par leur
 * page d’accueil, tous avec une FAQ, et pas BLUSH (relevé de l’équipe).
 * Les règles d’une FAQ de BLUSH (22 octobre) : elle rassure et redit ce qu’on gagne, sans soulever de peur. Aucun nom
 * d’IA, et BLUSH n’est jamais « une IA » (AGENTS.md). Les prix et les bulles viennent du catalogue.
 * Textes signés par l’utilisateur le 16 décembre 2026.
 */

/** Une question et sa réponse, en texte simple (les données structurées la reprennent telle quelle) ; `liens` : les pages qui vont plus loin. */
export type QuestionFrequente = { q: string; r: string; liens?: readonly { href: Route; label: string }[] };

/** La page sur l’export (src/app/conversation-entiere), que la landing et /llms.txt citent. */
export const CHEMIN_CONV_ENTIERE = "/conversation-entiere";

/** Les deux guides qui montrent comment exporter sa conv, pas à pas (leur adresse tirée du registre : un slug changé suit). */
export const GUIDES_EXPORT = [
  { href: cheminDe(ANALYSER_UNE_CONVERSATION_WHATSAPP) as Route, label: "Exporter une conv WhatsApp" },
  { href: cheminDe(ANALYSER_UNE_CONVERSATION_INSTAGRAM) as Route, label: "Exporter une conv Instagram" },
] as const;

/** Ce que coûtent le rapport et Premium, et ce qu’ils donnent, en une phrase. */
const PRIX_EN_UNE_PHRASE = `${prixDe("rapport")} le rapport (${NB_CHAPITRES}\u00a0chapitres sur vous deux, ton vocal de 30\u00a0secondes et ${CATALOGUE.rapport.bulles}\u00a0réponses de BLUSH dans le chat), ou ${prixDe("premium")} avec Premium et ${CATALOGUE.premium.bulles}\u00a0réponses.`;

/** Les questions de la landing. */
export const QUESTIONS_ACCUEIL: readonly QuestionFrequente[] = [
  {
    q: "Comment marche BLUSH\u00a0?",
    r: "Tu importes ta conv\u00a0: l’export WhatsApp ou Instagram, ou des captures d’écran. BLUSH la lit, te dit ce qui se passe vraiment entre vous, messages à l’appui, puis t’aide à lui répondre dans le chat.",
  },
  {
    q: "Ça marche avec quelles applis\u00a0?",
    r: "WhatsApp et Instagram, par leur export\u00a0: toute votre conv, avec l’heure de chaque message. Les autres, iMessage, Hinge, Tinder…, par captures d’écran.",
    liens: [{ href: CHEMIN_CONV_ENTIERE, label: "Pourquoi l’export en dit plus" }],
  },
  {
    q: "BLUSH me dit si c’est réciproque\u00a0?",
    r: "Il te dit ce que montrent vos messages\u00a0: qui relance, qui pose des questions, ce qui a changé entre vous et quand. Chaque fois avec les passages qui le montrent, et à quel point il en est sûr. Il ne devine pas ce que l’autre ressent.",
  },
  {
    q: "Et pour savoir quoi lui répondre\u00a0?",
    r: "Ton rapport finit par ça. Ensuite, tu montres son prochain message à BLUSH dans le chat\u00a0: il a lu votre conv, il s’en souvient, et il t’aide à trouver ta réponse.",
  },
  {
    q: "Combien ça coûte\u00a0?",
    r: `${PRIX_EN_UNE_PHRASE} Tu paies une fois, sans abonnement.`,
  },
  {
    q: "Ma conv reste privée\u00a0?",
    r: "Oui. Ta conv est chiffrée et personne chez BLUSH ne la lit. L’autre n’en saura rien\u00a0: BLUSH ne lui écrit jamais. Et tu effaces tout quand tu veux.",
  },
  {
    q: "BLUSH parle français\u00a0?",
    r: "Oui. BLUSH est une appli française\u00a0: il lit ta conv et te répond en français, avec tes mots.",
  },
];

/** Les questions de /conversation-entiere : l’export, une longue conv, ce que BLUSH en fait. */
export const QUESTIONS_CONV_ENTIERE: readonly QuestionFrequente[] = [
  {
    q: "Même une conv de plusieurs mois\u00a0?",
    r: "Oui. BLUSH compte chacun de vos messages pour ses chiffres, et lit le texte de milliers de messages. Sur une conv immense, il en lit le début puis toute la partie la plus récente.",
  },
  {
    q: "Comment j’exporte ma conv\u00a0?",
    r: "Dans WhatsApp, depuis la conv\u00a0: «\u00a0Exporter la discussion\u00a0», puis «\u00a0Sans médias\u00a0». Dans Instagram\u00a0: «\u00a0Exporter vos informations\u00a0», tes messages seuls, au format JSON. Nos guides montrent chaque étape, sur iPhone et sur Android.",
    liens: GUIDES_EXPORT,
  },
  {
    q: "Et les vocaux, les photos\u00a0?",
    r: "BLUSH voit qu’un vocal ou une photo a été envoyé, par qui et quand, sans les écouter ni les ouvrir\u00a0: l’export sans médias lui suffit.",
  },
  {
    q: "Je n’ai que des captures, ça marche\u00a0?",
    r: "Oui, BLUSH lit aussi les captures, de n’importe quelle appli. L’export lui donne en plus l’heure de chaque message et toute votre histoire.",
  },
  {
    q: "Combien ça coûte\u00a0?",
    r: `${PRIX_EN_UNE_PHRASE} Tu paies une fois, sans abonnement, quelle que soit la longueur de ta conv.`,
  },
  {
    q: "Ma conv reste privée\u00a0?",
    r: "Oui. Ta conv est chiffrée et personne chez BLUSH ne la lit. BLUSH ne garde pas ta conv brute après ton rapport, et tu effaces tout quand tu veux.",
  },
];
