import type { Article } from "./types";

/* Lire une discussion WhatsApp : l’export ou des captures d’écran, comment exporter, pourquoi l’export peut manquer, ce que BLUSH en lit. Requête visée « analyser conversation whatsapp », zone verte. */

/** Analyser une conversation WhatsApp : export ou captures. */
export const ANALYSER_UNE_CONVERSATION_WHATSAPP: Article = {
  slug: "analyser-une-conversation-whatsapp",
  genre: "guide",
  theme: "Les convs WhatsApp",
  titre: "Analyser une conversation WhatsApp\u00a0: export ou captures",
  surligne: { situation: "WhatsApp", action: "Analyser" },
  description: "L’export ou des captures d’écran\u00a0: comment analyser une conversation WhatsApp, exporter une discussion sur iPhone ou Android, et ce que BLUSH en lit.",
  motCle: "analyser conversation whatsapp",
  zone: "verte",
  publieLe: "2026-12-14",
  misAJourLe: "2026-12-14",
  changements: [{ le: "2026-12-14", quoi: "Publication" }],
  valideLe: "2026-12-14",
  sources: [
    {
      titre: "Pages d’aide WhatsApp, «\u00a0Comment exporter votre historique des discussions\u00a0»",
      url: "https://faq.whatsapp.com/1180414079177245/?cms_platform=iphone&locale=fr_FR",
      consulteLe: "2026-12-14",
    },
    {
      titre: "Pages d’aide WhatsApp, «\u00a0À propos des discussions restreintes\u00a0»",
      url: "https://faq.whatsapp.com/715385484388016/?cms_platform=iphone&locale=fr_FR",
      consulteLe: "2026-12-14",
    },
    {
      titre: "Pages d’aide WhatsApp, «\u00a0À propos des messages éphémères\u00a0»",
      url: "https://faq.whatsapp.com/673193694148537/?locale=fr_FR",
      consulteLe: "2026-12-14",
    },
    {
      titre: "Pages d’aide WhatsApp, «\u00a0Comment demander des informations de compte\u00a0»",
      url: "https://faq.whatsapp.com/526463418847093/?locale=fr_FR",
      consulteLe: "2026-12-14",
    },
    {
      titre: "Pages d’aide WhatsApp, «\u00a0À propos du chiffrement de bout en bout\u00a0»",
      url: "https://faq.whatsapp.com/820124435853543/?locale=fr_FR",
      consulteLe: "2026-12-14",
    },
  ],
  reponseCourte:
    "Pour analyser une conversation WhatsApp, le plus simple est l’export. Touche le nom de la personne (iPhone) ou ⋮ puis «\u00a0Plus\u00a0» (Android), puis «\u00a0Exporter la discussion\u00a0» et «\u00a0Sans médias\u00a0». Le fichier se crée sur le moment et date chaque message à la minute. On y voit qui relance, et quand. Pour un seul moment, des captures d’écran font l’affaire.",
  sections: [
    {
      question: "Pourquoi l’export en dit plus que des captures d’écran\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Parce que l’export date chaque message de la discussion, à la minute près. Avec ces heures, BLUSH voit qui relance, qui fait attendre l’autre, et ce qui s’écrit tard le soir.",
        },
        {
          type: "paragraphe",
          texte:
            "Des captures d’écran gardent bien une scène, celle qui t’a fait douter par exemple. Mais BLUSH ne calcule rien avec leurs heures\u00a0: ni qui relance, ni qui fait attendre l’autre.",
        },
        {
          type: "conv",
          repliques: [
            { de: "autre", texte: "tu dors\u00a0?" },
            { de: "moi", texte: "pas encore, je finis mon épisode" },
            { de: "autre", texte: "moi non plus, impossible de dormir 😅" },
          ],
          legende: "Une capture montre trois bulles. L’export montre qu’elles partent après minuit, comme presque chaque soir depuis deux semaines.",
        },
        {
          type: "paragraphe",
          texte: "Sur BLUSH, les captures passent par la tuile «\u00a0Captures d’écran\u00a0». Compte 20 images au plus par envoi, et une vingtaine de messages lisibles en tout.",
        },
        {
          type: "paragraphe",
          texte:
            "Si votre histoire a commencé ailleurs, ajoute des captures de ce début à l’export. Il en faut une qui montre la date. BLUSH réunit alors le tout en une seule conv, si c’est bien la même personne.",
        },
        { type: "blush", bulles: ["après minuit, deux semaines de suite\u00a0? ça, une capture me le dit pas", "et c’est avec ces heures que je vois qui relance"] },
      ],
    },
    {
      question: "Comment exporter une discussion WhatsApp, sur iPhone et sur Android\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Depuis la discussion elle-même, en quatre étapes, une discussion à la fois. Rien à demander ni à attendre\u00a0: le fichier est prêt tout de suite. Et tu n’importes qu’une conv à laquelle tu as pris part.",
        },
        {
          type: "liste",
          elements: [
            "Sur ton téléphone, ouvre ta discussion avec la personne.",
            "Sur iPhone, touche son nom en haut de l’écran. Sur Android, touche ⋮, puis «\u00a0Plus\u00a0».",
            "Choisis «\u00a0Exporter la discussion\u00a0», puis «\u00a0Sans médias\u00a0» si WhatsApp te le demande.",
            "Enregistre le fichier\u00a0: dans «\u00a0Fichiers\u00a0» sur iPhone, dans Drive sur Android.",
          ],
        },
        {
          type: "paragraphe",
          texte:
            "Sur BLUSH, touche la tuile WhatsApp, puis «\u00a0Choisir le fichier enregistré\u00a0». Donne-le tel quel, en .zip ou en .txt. Une courte vidéo y montre aussi les étapes de l’export.",
        },
        {
          type: "pieges",
          pieges: [
            "Exporter un groupe au lieu de votre discussion à deux",
            "Prendre «\u00a0Avec tous les médias\u00a0» («\u00a0Joindre médias\u00a0» sur Android)\u00a0: le fichier s’alourdit pour rien, BLUSH n’en lit que le texte",
            "Chercher tes messages dans le rapport de ton compte WhatsApp\u00a0: il ne les contient pas",
          ],
        },
        { type: "blush", bulles: ["sans médias, c’est parfait pour moi", "le .zip ou le .txt, je prends les deux"] },
      ],
    },
    {
      question: "«\u00a0Exporter la discussion\u00a0» n’apparaît pas\u00a0: pourquoi\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Regarde d’abord si la «\u00a0Discussion restreinte\u00a0» est activée\u00a0: ce réglage bloque l’export, pour vous deux. Il remplace la «\u00a0Confidentialité avancée de la discussion\u00a0», qu’une discussion ancienne peut encore afficher.",
        },
        {
          type: "paragraphe",
          texte:
            "Tu le trouves en touchant son nom sur iPhone, ou ⋮ puis «\u00a0Afficher le contact\u00a0» sur Android. Chacun de vous deux peut l’activer ou le couper. Si c’est toi qui l’as mis, enlève-le\u00a0: l’export revient, pour toi comme pour l’autre.",
        },
        {
          type: "paragraphe",
          texte:
            "Si c’est l’autre, ne le coupe pas à sa place, même si WhatsApp le permet. Ce réglage sert à garder vos messages dans WhatsApp\u00a0: respecte-le, sans passer par des captures.",
        },
        {
          type: "paragraphe",
          texte: "Sur ordinateur, l’appli WhatsApp pour Windows ne propose pas l’export\u00a0: passe par ton téléphone.",
        },
        {
          type: "paragraphe",
          texte: "Même quand l’export marche, il ne contient pas tout\u00a0: ni le contenu des messages à vue unique, ni les messages éphémères déjà disparus.",
        },
        { type: "blush", bulles: ["c’est toi qui l’as mis\u00a0? tu l’enlèves, et on y va", "c’est l’autre\u00a0? on y touche pas, même en douce avec des captures"] },
      ],
    },
    {
      question: "Qu’est-ce que BLUSH voit dans une discussion WhatsApp\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Tes messages et les siens, mais surtout leur rythme\u00a0: à quelle heure ils partent, combien de temps ils attendent, qui relance. BLUSH lit les discussions à deux, à partir de 50 messages dans l’export.",
        },
        {
          type: "regarde",
          signes: [
            "Avec l’export, la semaine où ses messages ont chuté net, quand la baisse dure encore",
            "Combien de messages chacun envoie, et depuis combien de temps vous vous écrivez",
            "Les vocaux et les photos de chacun, comptés sans être ouverts ni écoutés",
            "Avec l’export, combien de vos messages partent tard, entre 22\u00a0h et 2\u00a0h",
            "Le mot qui revient le plus entre vous deux, hors prénoms et mots de tous les jours",
            "Les trois dernières semaines, comparées à tout le reste de votre histoire",
          ],
        },
        {
          type: "paragraphe",
          texte:
            "Après l’import, tu touches ton nom pour dire lequel des deux tu es. Si l’autre n’apparaît que sous un numéro, BLUSH te demande son prénom. Sous un surnom, il te propose de l’écrire.",
        },
        {
          type: "conv",
          repliques: [
            { de: "autre", texte: "pardon, j’étais à l’entraînement, je t’envoie un vocal" },
            { de: "moi", texte: "vas-y, je l’écoute en rentrant" },
          ],
          legende: "BLUSH compte ce vocal dans les envois de l’autre, sans l’écouter\u00a0: ce qu’il lit, c’est la phrase qui l’annonce.",
        },
        {
          type: "paragraphe",
          texte: "Sur Android, un export sans médias ne dit pas si c’était un vocal ou une photo. BLUSH compte alors des médias, sans les distinguer.",
        },
        {
          type: "paragraphe",
          texte: "Les coches bleues, elles, ne sont pas dans l’export. BLUSH ne sait donc pas qui a lu quoi, ni quand.",
        },
        { type: "blush", bulles: ["les vocaux de l’export, je les écoute pas, je les compte", "les coches bleues\u00a0? pas dans l’export, donc pas chez moi"] },
      ],
    },
    {
      question: "Qu’est-ce qui quitte ton téléphone quand tu importes l’export\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Ton export est ouvert sur ton appareil\u00a0: seuls les messages partent. Les photos, les vidéos et les vocaux ne quittent jamais ton téléphone. Ta conv est chiffrée, lue par BLUSH, et effacée après ton rapport.",
        },
        {
          type: "paragraphe",
          texte:
            "Sur WhatsApp, vos messages sont chiffrés de bout en bout\u00a0: WhatsApp ne peut pas les lire, vous seuls le pouvez. L’export sort de ce chiffrement\u00a0: c’est une copie en texte, lisible par quiconque l’ouvre.",
        },
        {
          type: "paragraphe",
          texte:
            "Ce fichier contient ses messages autant que les tiens. Garde-le pour toi\u00a0: ne l’envoie nulle part ailleurs, et ne le publie pas. Une fois la discussion importée, efface-le, dans «\u00a0Fichiers\u00a0» comme dans Drive.",
        },
        { type: "paragraphe", texte: "La personne avec qui tu parles n’est jamais contactée." },
        { type: "blush", bulles: ["ton export, je l’ouvre sur ton téléphone et j’en prends les messages", "tes photos et tes vocaux bougent pas de chez toi"] },
      ],
    },
  ],
  faq: [
    {
      question: "Exporter la discussion, sur WhatsApp, ça veut dire quoi\u00a0?",
      reponse:
        "C’est en faire une copie en texte, que tu enregistres sur ton téléphone. Une seule discussion à la fois, avec le jour, l’heure et l’auteur de chaque message. Ce n’est pas une sauvegarde\u00a0: le fichier ne se remet pas dans WhatsApp.",
    },
    {
      question: "Avec ou sans médias\u00a0: que choisir pour une lecture\u00a0?",
      reponse:
        "Sans médias. Le fichier est plus léger, et BLUSH ne lit que le texte. Les photos et les vocaux y restent signalés, et BLUSH les compte. Un export avec médias marche aussi\u00a0: seuls les messages partent.",
    },
    {
      question: "Peut-on analyser une discussion de groupe WhatsApp\u00a0?",
      reponse: "Pas sur BLUSH\u00a0: il lit seulement les discussions à deux. Exporte plutôt votre discussion privée, avec la personne qui t’intéresse.",
    },
    {
      question: "Y a-t-il une limite de messages pour l’export WhatsApp\u00a0?",
      reponse:
        "WhatsApp n’en annonce pas dans son aide, et BLUSH en demande au moins 50. Si la discussion est trop longue pour partir en entier, BLUSH en garde la partie récente, et te dit combien de mois il lit.",
    },
  ],
  lies: ["analyser-une-conversation-instagram", "il-voit-mes-messages", "il-met-du-temps-a-repondre", "ghosting", "il-ne-repond-plus"],
};
