/*
 * Le haut de la landing (/), proposé et retenu le 12 décembre 2026 : tenir la promesse des pubs Meta réalignées (la V8)
 * dès le premier écran. Leur promesse : le soir où elle hésite à lui répondre, elle montre son message à BLUSH, qui a
 * lu toute leur conv et s’en souvient. La pub vend le chat ; la page le montrait seulement plus bas (le bloc noir du
 * quotidien). Ici, le geste d’abord (son message, montré avant de répondre), puis BLUSH qui cite un moment daté de leur
 * conv, et la phrase qu’elle écrit, elle. Le haut d’avant (« Tu relis votre conv à 2 h du mat ? », Hero.tsx) est
 * dans l’historique.
 *
 * Ce que BLUSH dit tient dans ce que le chat sait vraiment : il ne relit pas la conv (la conv brute est effacée après
 * le rapport), il répond depuis sa mémoire (des moments datés avec leurs messages en preuve, ses habitudes à lui, et
 * les chiffres : qui écrit en premier, qui relance). Ici, une habitude (son « on verra » quand elle parle de se voir)
 * et le message qui la prouve, daté comme dans le chat (« Lucas · 14/03 23:02 », src/server/ecrans/messages.ts).
 * Jamais « j’ai cherché dans toute ta conv ». Elle écrit sa réponse elle-même : BLUSH ne lui écrit pas à sa place (les
 * lectrices des pubs y tenaient : « il écrit à ta place » a fait retirer « te dit quoi lui répondre » du bloc des pubs).
 * Les mots des pubs : « montre son message », « toute ta conv », « s’en souvient ». Les captures ne sont pas poussées
 * (elles achètent 7 fois moins que l’export) : « toutes les applis marchent » les dit sans les nommer. Rien de leur
 * prix : il n’est pas dans les pubs non plus. La scène est inventée (celle de la pub « Le souffleur », rejouée avec un autre prénom).
 */

/** Une bulle de la conv d’exemple : la sienne (`toi`, bleue), ou celle de BLUSH, avec le message de lui qu’elle cite. */
export type BulleDuHaut = { de: "toi"; texte: string } | { de: "blush"; texte: string; cite?: { texte: string; legende: string } };

/** Le haut : ce qu’elle fait (au-dessus du titre), le titre en deux morceaux (« BLUSH » dans sa bulle rose), puis ce qu’il a de plus que les autres. */
export const HAUT_CHAT = {
  avant: "Avant de lui répondre",
  /** Le titre : « Montre son message à », puis BLUSH dans sa bulle (HautChat.tsx, Said). */
  titre: "Montre son message à",
  /*
   * Le seul avis qui a tout lu (le titre de la pub « Comme une amie ») : la conv entière est la preuve, le souvenir la
   * promesse. Puis l’effort, dit avant le bouton (18 décembre 2026, la correction 1 du rapport sur l’import des visiteurs
   * des pubs Meta) : « export WhatsApp ou Insta » laissait croire qu’il fallait l’une de ces deux applis, et rien ne
   * disait le temps que ça prend. Toutes les applis (les captures, l’export Instagram), et la minute de l’export
   * WhatsApp, le plus courant ; pas celle d’Instagram, qui prépare son fichier en quelques minutes à quelques heures
   */
  sous: "Le seul qui a lu toute votre conv, et qui s’en souvient. Toutes les applis marchent\u00a0: l’export WhatsApp prend 1\u00a0minute.",
} as const;

/** Les bulles, dans l’ordre où elles arrivent. */
const BULLES: readonly BulleDuHaut[] = [
  { de: "toi", texte: "il devait venir samedi. ce soir\u00a0: «\u00a0on\u00a0verra\u00a0🙂\u00a0»" },
  { de: "toi", texte: "je lui mets «\u00a0pas de souci\u00a0»\u00a0?" },
  {
    de: "blush",
    texte: "c’est sa phrase quand tu parles de vous voir. déjà le 14 mars\u00a0:",
    cite: { texte: "on verra, je te redis 😊", legende: "Lucas · 14/03 23:02" },
  },
  { de: "blush", texte: "et toi, samedi, t’en as envie\u00a0?" },
  { de: "toi", texte: "moi, samedi, j’ai envie de te voir. tu\u00a0me\u00a0dis\u00a0?" },
  { de: "blush", texte: "envoie. tel quel." },
];

/**
 * La conv d’exemple du haut, comme dans le vrai chat (src/app/app/accueil/bulles.tsx) : ses messages en bleu, les
 * réponses de BLUSH en bulles blanches, le message de lui cité dans la sienne, en gris, daté. 4 secondes de lecture :
 * elle hésite, BLUSH se souvient, elle écrit ce qu’elle veut, BLUSH lui dit de l’envoyer.
 */
export const CONV_DU_HAUT = {
  /** Au-dessus de la conv : ce que BLUSH a lu (la preuve), comme l’en-tête d’un contact. */
  lu: "a lu vos 7 mois de messages",
  /** Sous la conv : c’est un exemple (rien n’est une vraie conv). */
  legende: "Exemple · un samedi qui glisse",
  bulles: BULLES,
} as const;
