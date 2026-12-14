import type { Article } from "./types";

/* Lire une conv d’Instagram : captures d’écran ou export de ses messages, comment exporter, ce que BLUSH en lit. Requête visée « analyse conversation instagram », zone verte. */

/** Analyser une conversation Instagram : captures d’écran ou export. */
export const ANALYSER_UNE_CONVERSATION_INSTAGRAM: Article = {
  slug: "analyser-une-conversation-instagram",
  genre: "guide",
  theme: "Les convs Instagram",
  titre: "Analyser une conversation Instagram\u00a0: captures d’écran ou export",
  surligne: { situation: "Instagram", action: "Analyser" },
  description:
    "Captures d’écran ou export de tes messages\u00a0: lequel choisir pour analyser une conversation Instagram, comment exporter tes DM pas à pas, et ce que BLUSH en lit.",
  motCle: "analyse conversation instagram",
  zone: "verte",
  publieLe: "2026-12-14",
  misAJourLe: "2026-12-14",
  changements: [{ le: "2026-12-14", quoi: "Publication" }],
  valideLe: "2026-12-14",
  sources: [
    {
      titre: "Pages d’aide Instagram, «\u00a0Consulter vos informations Instagram et en exporter une copie\u00a0»",
      url: "https://help.instagram.com/181231772500920",
      consulteLe: "2026-12-14",
    },
    {
      titre: "CNIL, «\u00a0Réseaux sociaux\u00a0: téléchargez tout ce que vous avez publié en un clic\u00a0!\u00a0», 17 février 2025",
      url: "https://www.cnil.fr/fr/reseaux-sociaux-telechargez-tout-ce-que-vous-avez-publie-en-un-clic",
      consulteLe: "2026-12-14",
    },
    {
      titre: "CNIL, «\u00a0Le droit à la portabilité\u00a0: obtenir et réutiliser une copie de vos données\u00a0»",
      url: "https://www.cnil.fr/fr/comprendre-mes-droits/le-droit-la-portabilite-obtenir-et-reutiliser-une-copie-de-vos-donnees",
      consulteLe: "2026-12-14",
    },
  ],
  reponseCourte:
    "Pour analyser une conversation Instagram, tu as deux chemins. Des captures d’écran suffisent pour un échange récent, et se font tout de suite. L’export de tes messages garde votre histoire, avec l’heure de chaque message. C’est lui qui montre qui relance, et en combien de temps. Il se demande dans les paramètres d’Instagram.",
  sections: [
    {
      question: "Captures d’écran ou export de tes messages\u00a0: lequel choisir\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Des captures d’écran suffisent pour un échange précis d’une vingtaine de messages, celui d’hier soir ou de la semaine dernière. Pour toute votre histoire, depuis le premier message, il te faut l’export.",
        },
        {
          type: "paragraphe",
          texte:
            "La vraie différence, ce sont les heures. Sur des captures, elles sont approximatives\u00a0: BLUSH n’en tire ni délai de réponse ni relance. L’export, lui, garde l’heure exacte de chaque message.",
        },
        {
          type: "conv",
          repliques: [
            { de: "moi", texte: "j’ai testé le resto de ramen dont tu m’avais parlé 🍜" },
            { de: "autre", texte: "alors, verdict\u00a0?" },
            { de: "moi", texte: "une tuerie, t’as d’autres adresses comme ça\u00a0?" },
          ],
          legende: "Sur une capture, l’échange a l’air banal. Avec l’export, BLUSH voit si c’est toujours toi qui écris en premier, jour après jour.",
        },
        {
          type: "paragraphe",
          texte:
            "Tu n’as pas à choisir une fois pour toutes. Une même conv peut réunir un export et des captures, pour combler un trou. Un message présent dans les deux n’est gardé qu’une fois.",
        },
        {
          type: "blush",
          bulles: ["une capture, c’est un instant. l’export, c’est toute l’histoire", "pour savoir qui relance et au bout de combien de temps, il me faut l’export"],
        },
      ],
    },
    {
      question: "Comment exporter tes messages Instagram\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "L’export se demande dans les paramètres de ton propre compte Instagram. Selon les comptes, le menu s’appelle «\u00a0Compte Meta\u00a0» ou «\u00a0Espace Comptes\u00a0». Dans l’appli, sur iPhone comme sur Android, les étapes sont les mêmes\u00a0:",
        },
        {
          type: "liste",
          elements: [
            "Ouvre ton profil, puis le menu en haut à droite.",
            "Va dans «\u00a0Compte Meta\u00a0» (ou «\u00a0Espace Comptes\u00a0»), puis «\u00a0Vos informations et autorisations\u00a0».",
            "Choisis «\u00a0Exporter vos informations\u00a0», puis «\u00a0Créer une exportation\u00a0», et ton profil.",
            "Prends «\u00a0Exporter vers l’appareil\u00a0».",
            "Ne garde que tes messages dans les types d’informations, choisis le format JSON et la plage de dates la plus large.",
            "Mets les médias en qualité basse\u00a0: le fichier sera plus léger.",
            "Lance l’export avec «\u00a0Démarrer l’exportation\u00a0».",
          ],
        },
        {
          type: "paragraphe",
          texte: "Sur ordinateur, commence par «\u00a0Plus\u00a0», puis «\u00a0Paramètres\u00a0»\u00a0: la suite est la même, à deux libellés près.",
        },
        {
          type: "paragraphe",
          texte:
            "Quand le fichier est prêt, Instagram t’envoie un e-mail et une notification. Il prévient que ça peut prendre jusqu’à 30 jours. Le fichier reste ensuite 4 jours dans «\u00a0Téléchargements disponibles\u00a0».",
        },
        {
          type: "paragraphe",
          texte:
            "Sur BLUSH, donne le fichier tel que tu l’as reçu, sans le décompresser. S’il contient toutes tes convs, BLUSH te demande laquelle lire. Pour une conv très longue, il lit les derniers mois, et te dit combien.",
        },
        {
          type: "pieges",
          pieges: [
            "Laisser une plage de dates trop courte, et perdre le début de votre histoire",
            "Tout cocher\u00a0: le fichier devient lourd, alors que seuls les messages servent",
            "Oublier le fichier plus de 4 jours dans «\u00a0Téléchargements disponibles\u00a0»",
          ],
        },
        { type: "blush", bulles: ["seulement les messages, en json", "et le fichier, tu me le donnes tel quel, sans le dézipper"] },
      ],
    },
    {
      question: "Comment faire de bonnes captures d’une conversation Instagram\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Prends des captures nettes, dans l’ordre, sans trou entre elles. Fais défiler la conv écran par écran, en gardant un message en commun d’une capture à l’autre. BLUSH ne le compte pas deux fois.",
        },
        {
          type: "liste",
          elements: [
            "Une vingtaine de messages au moins\u00a0: en dessous, BLUSH attend la suite pour lire.",
            "Jusqu’à 20 captures par envoi.",
            "Au moins une capture où l’on voit le jour.",
            "Des captures entières, sans recadrer\u00a0: le nom en haut de l’écran et les dates aident BLUSH.",
            "L’ordre se règle en les faisant glisser, et BLUSH les range aussi par date.",
          ],
        },
        {
          type: "paragraphe",
          texte: "Sur des captures, BLUSH reconnaît les messages, les dates et qui parle. Il ne mesure pas les délais de réponse\u00a0: pour ça, il lui faut l’export.",
        },
        { type: "blush", bulles: ["garde au moins une capture où on voit le jour", "et ne recadre pas, laisse-moi tout l’écran"] },
      ],
    },
    {
      question: "Qu’est-ce qu’on peut lire dans une conversation Instagram\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "On y lit ce que vous vous écrivez, et comment ça circule entre vous\u00a0: qui lance, qui relance, qui pose des questions. BLUSH lit les convs à deux, pas les groupes.",
        },
        {
          type: "regarde",
          signes: [
            "Avec l’export, qui écrit le premier chaque jour, et qui relance après un long silence",
            "Les messages restés sans réponse, et ceux envoyés par-dessus",
            "Avec l’export, le temps que chacun met à répondre",
            "La longueur de tes messages et des siens, mois après mois",
            "Qui pose des questions à l’autre, et combien",
            "Les réponses aux stories, repérées à part des autres messages",
          ],
        },
        {
          type: "conv",
          repliques: [
            { de: "autre", texte: "attends, c’est où ça\u00a0? 😍" },
            { de: "moi", texte: "lisbonne, le meilleur pastel de nata de ma vie" },
            { de: "autre", texte: "il me faut l’adresse, je note pour cet été" },
          ],
          legende: "Ici, la conv s’ouvre sur une réponse à une story\u00a0: BLUSH la compte comme un message, et la repère à part.",
        },
        {
          type: "paragraphe",
          texte:
            "Dans l’export, un reel ou une publication envoyés comptent comme un envoi, sans que BLUSH les ouvre. Un vocal ou une photo, il sait qu’ils ont été envoyés, pas ce qu’ils contiennent.",
        },
        {
          type: "paragraphe",
          texte: "Et les cœurs posés sur un message ne comptent pas\u00a0: BLUSH lit les messages eux-mêmes, et ce qu’ils disent de vous deux.",
        },
        { type: "blush", bulles: ["un cœur sur ton message, je le compte pas", "ce que je lis, c’est ce que vous vous écrivez"] },
      ],
    },
    {
      question: "Que devient ton export, sur BLUSH et chez toi\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Sur BLUSH, seule la conv que tu choisis part\u00a0: les autres, les photos et les vocaux restent sur ton appareil. Ta conv est chiffrée, lue par BLUSH, et effacée après ton rapport. La personne avec qui tu parles n’est jamais contactée.",
        },
        {
          type: "paragraphe",
          texte:
            "Chez toi, l’export contient aussi les messages de l’autre personne. Pour la CNIL, ton droit à récupérer tes données «\u00a0ne doit pas porter atteinte aux droits et libertés de tiers\u00a0». Ne le partage pas, et ne le publie pas.",
        },
        {
          type: "paragraphe",
          texte:
            "La CNIL déconseille aussi de télécharger ce genre d’archive sur un ordinateur public, ou sur celui du travail. Une fois ta conv importée, efface le fichier ou range-le dans un dossier chiffré, et supprime l’e-mail d’Instagram.",
        },
        {
          type: "paragraphe",
          texte: "Et tu n’importes qu’une conv à laquelle tu as pris part\u00a0: la tienne, jamais celle de quelqu’un d’autre.",
        },
        { type: "blush", bulles: ["seule la conv que tu choisis part chez moi", "les autres et tes photos restent chez toi"] },
      ],
    },
  ],
  faq: [
    {
      question: "Peut-on exporter une seule conversation Instagram\u00a0?",
      reponse:
        "Non\u00a0: Instagram exporte tous tes messages d’un coup, sur la période choisie. Sur BLUSH, tu choisis ensuite la conv à lire dans le fichier, et les autres restent sur ton appareil.",
    },
    {
      question: "Combien de temps faut-il pour recevoir l’export Instagram\u00a0?",
      reponse:
        "Instagram prévient que ça peut prendre jusqu’à 30 jours. Tu reçois un e-mail et une notification quand il est prêt, puis tu as 4 jours pour le télécharger. En attendant, des captures d’écran suffisent pour lire un échange récent.",
    },
    {
      question: "JSON ou HTML\u00a0: quel format choisir pour l’export Instagram\u00a0?",
      reponse:
        "JSON. Chaque message y garde son heure exacte, et c’est le format que demande l’écran d’import de BLUSH. Le HTML se lit aussi, mais ses heures s’arrêtent à la minute. Et un passage sans date lisible peut s’y perdre.",
    },
    {
      question: "L’export Instagram contient-il les messages de l’autre personne\u00a0?",
      reponse:
        "Oui\u00a0: sur la période choisie, il contient toute la conv, ses messages comme les tiens. Ne le partage pas et ne le publie pas, et efface-le une fois ta conv importée. Sur BLUSH, seule la conv que tu choisis part, et l’autre personne n’est jamais contactée.",
    },
  ],
  lies: ["il-voit-mes-messages", "il-met-du-temps-a-repondre", "il-ne-repond-plus", "breadcrumbing", "analyser-une-conversation-whatsapp"],
};
