import type { Jour } from "@/contenu/articles/types";
import { NB_CHAPITRES } from "@/contenu/chapitres";
import { FAITS_LANDING } from "@/contenu/landing";
import { GUIDES_EXPORT } from "@/contenu/questions-frequentes";

/*
 * /conversation-entiere : la page de l’export, une page produit sur un seul usage, comme celles que les assistants
 * recommandent sur une question précise (relevé de l’équipe du 16 décembre 2026 : un site recommandé en premier l’était
 * par sa page sur un seul usage, pas par son accueil).
 * Pourquoi l’export : sur 30 jours (15 décembre 2026), une conv exportée achète bien plus souvent que des captures
 * (/admin), et les sites que les assistants citent à la place de BLUSH lisent surtout quelques captures.
 * Les guides WhatsApp et Instagram disent comment exporter ; cette page dit ce que BLUSH en tire. Rangée comme une fiche
 * produit : chaque bloc a son titre et sa description. Aucun nom d’IA, et BLUSH n’est jamais « une IA » (AGENTS.md).
 * Textes signés par l’utilisateur le 16 décembre 2026.
 */

/** Le jour du dernier vrai changement de texte de la page (le plan du site le donne aux moteurs). */
export const CONV_ENTIERE_MISE_A_JOUR: Jour = "2026-12-16";

export const CONV_ENTIERE = {
  /** Le titre pour les moteurs (« · BLUSH » s’ajoute au bout) et la description sous le lien. */
  titreMoteurs: "Toute ta conv avec ton crush, pas trois captures",
  description:
    "Exporte ta conv WhatsApp ou Instagram\u00a0: BLUSH lit des milliers de messages et te dit ce qui se passe vraiment entre vous, messages à l’appui, et quoi lui répondre.",
  /** Le haut de la page : le surtitre, le titre, la phrase sous le titre. */
  surtitre: "L’export WhatsApp ou Instagram",
  titre: "Toute votre histoire, pas un moment.",
  chapo:
    "Des captures montrent un moment. Ton export montre tout le reste\u00a0: BLUSH lit des milliers de messages et te dit ce qui se passe vraiment entre vous, messages à l’appui.",
  /** Ce que l’export montre et que trois captures ne montrent pas : un bloc par chose, son chapitre du rapport en étiquette. */
  montre: {
    titre: "Ce que ton export lui montre",
    sous: "Des mois de messages, avec l’heure de chacun. De quoi voir ce que trois captures cachent.",
    blocs: [
      {
        etiquette: "Chapitre\u00a02",
        titre: "Le jour où ça a changé",
        texte: "Des réponses plus courtes, moins de questions, des soirs sans message\u00a0: BLUSH retrouve quand c’est arrivé, messages à l’appui.",
      },
      {
        etiquette: "Chapitre\u00a07",
        titre: "Qui fait le plus d’efforts",
        texte: "Qui écrit en premier, qui revient après un silence, qui pose les questions. Sur toute votre conv, pas sur un soir.",
      },
      {
        etiquette: "Avec l’export",
        titre: "Ses temps de réponse",
        texte: "L’export date chaque message\u00a0: BLUSH voit si ses réponses arrivent plus tard qu’avant, et à quelles heures vous vous parlez.",
      },
      {
        etiquette: "Chapitre\u00a06",
        titre: "Ce que tu fais sans le voir",
        texte: "Tes habitudes aussi\u00a0: ce que tu fais sans t’en rendre compte, et ce que ça change entre vous.",
      },
    ],
  },
  /** Comment ça marche, en trois étapes : exporter (les guides), importer, lire puis parler à BLUSH. */
  etapes: {
    titre: "En trois étapes",
    liste: [
      {
        titre: "Exporte ta conv",
        texte: "Depuis WhatsApp ou Instagram, sans les médias. Nos guides montrent chaque étape, sur iPhone et sur Android.",
      },
      {
        titre: "Importe-la dans BLUSH",
        texte: `Il l’analyse en ${FAITS_LANDING[0].valeur} environ, et te dit combien de messages il a lus.`,
      },
      {
        titre: "Lis ton rapport, puis parle-lui",
        texte: `${NB_CHAPITRES}\u00a0chapitres sur vous deux et ton vocal. Ensuite, montre-lui son prochain message\u00a0: il se souvient de toute votre conv.`,
      },
    ],
  },
  /** Les guides qui disent comment exporter, sous les étapes. */
  guides: GUIDES_EXPORT,
  /** Le titre des questions, en bas. */
  questions: "Tes questions sur l’export",
} as const;
