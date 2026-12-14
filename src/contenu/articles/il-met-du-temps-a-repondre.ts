import type { Article } from "./types";

/* Le délai de réponse d’un crush : à partir de quand il dit quelque chose, et quoi faire. Requête visée « il met du temps à répondre que faire », zone verte. */

/** Il met du temps à répondre : à partir de quand ça veut dire quelque chose, et que faire. */
export const IL_MET_DU_TEMPS_A_REPONDRE: Article = {
  slug: "il-met-du-temps-a-repondre",
  genre: "guide",
  theme: "Les délais",
  titre: "Il met du temps à répondre\u00a0: à partir de quand ça veut dire quelque chose, et que faire",
  surligne: { situation: "met du temps", action: "que faire" },
  description:
    "Vingt minutes ou une journée\u00a0: son délai se lit face à son propre rythme, pas face à une règle. Les signes qui comptent, des exemples inventés, et quoi faire sans courir après.",
  motCle: "il met du temps à répondre que faire",
  zone: "verte",
  publieLe: "2026-11-04",
  misAJourLe: "2026-12-14",
  changements: [
    { le: "2026-11-04", quoi: "Publication" },
    { le: "2026-11-05", quoi: "Pour se voir, quand une fille écrit à un garçon\u00a0: une perche plutôt qu’une invitation" },
    { le: "2026-12-14", quoi: "Des repères selon le délai, quoi lui répondre quand il revient des heures après, et le temps de réponse par SMS" },
  ],
  valideLe: "2026-12-14",
  sources: [
    {
      titre: "Kalman, Ravid, Raban et Rafaeli, «\u00a0Are you still waiting for an answer? The Chronemics of Asynchronous Written CMC\u00a0» (Open University of Israel)",
      url: "https://www.openu.ac.il/personal_sites/download/yoram-kalman/Are-you-still-waiting-for-an-answer.pdf",
      consulteLe: "2026-12-14",
    },
    {
      titre:
        "Teichmann et al., «\u00a0How the timing of texting triggers romantic interest after the first date\u00a0», Journal of Social and Personal Relationships, 2026 (université Leuphana de Lunebourg)",
      url: "https://doi.org/10.48548/pubdata-3929",
      consulteLe: "2026-12-14",
    },
    { titre: "Le Robert, «\u00a0ghoster\u00a0»", url: "https://dictionnaire.lerobert.com/definition/ghoster", consulteLe: "2026-12-14" },
  ],
  reponseCourte:
    "Quand il met du temps à répondre, compare ce délai à son rythme à lui, pas à une règle\u00a0: chacun répond selon sa journée. Ça compte quand ses réponses ralentissent par rapport à ce rythme, raccourcissent, ou quand c’est toujours toi qui relances. Que faire\u00a0: pas de message pour combler, une idée de sortie glissée une fois, puis de l’espace.",
  sections: [
    {
      question: "Combien de temps pour répondre, c’est normal\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Il n’existe pas de délai normal. Par SMS ou sur Insta, certains répondent en trente secondes, d’autres le soir en rentrant, d’autres le lendemain. Ça ne dit rien de ce qu’ils ressentent.",
        },
        {
          type: "paragraphe",
          texte:
            "Le seul repère qui tienne, c’est son habitude à lui. Une étude sur plus de 150\u00a0000 réponses en ligne le montre bien. Presque chacun y envoyait au moins 70\u00a0% de ses réponses dans son délai moyen, et presque toutes avant dix fois ce délai.",
        },
        {
          type: "paragraphe",
          texte:
            "Les chercheurs proposent même d’appeler «\u00a0silence\u00a0» une réponse qui n’arrive pas après dix fois le délai moyen. C’étaient des mails, des forums et un site de questions, d’avant les smartphones. Pas des convs de crush\u00a0: prends-le comme un ordre d’idée, pas comme une règle.",
        },
        {
          type: "paragraphe",
          texte: "Concrètement, chaque délai se lit face à ce qu’il fait d’habitude. Quelques repères, et ce que tu peux faire\u00a0:",
        },
        {
          type: "liste",
          elements: [
            "Deux ou trois heures en journée, alors qu’il répond d’habitude en vingt minutes\u00a0: c’est plus long, sans être rare. Il est sans doute pris\u00a0: tu n’ajoutes rien.",
            "Une soirée entière, alors que vous vous parlez d’habitude le soir\u00a0: c’est inhabituel, pas encore un signe. Laisse passer la nuit.",
            "Un jour entier, alors que vous vous écriviez chaque jour\u00a0: là, son rythme a changé. Regarde ce que contient sa réponse quand elle arrive.",
            "Plusieurs jours, alors qu’il répondait dans la journée\u00a0: c’est un vrai décalage. Écris une fois, léger, puis laisse-lui la suite.",
            "Des réponses un peu plus tardives chaque semaine, sans retour à son rythme d’avant\u00a0: là, c’est la conv qui change. Arrête de relancer, et regarde s’il revient de lui-même.",
          ],
        },
        { type: "blush", bulles: ["compare-le à lui, pas à ta pote qui répond en quatre secondes"] },
      ],
    },
    {
      question: "Pourquoi il met du temps à te répondre\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Le plus souvent, pour des raisons qui n’ont rien à voir avec toi. Il est en cours, au boulot, à l’entraînement, ou il a lu ton message entre deux choses et attend d’être posé pour répondre.",
        },
        {
          type: "paragraphe",
          texte:
            "Certains attendent d’avoir le temps de répondre vraiment, plutôt qu’en deux mots. D’autres écrivent peu, avec tout le monde\u00a0: leur lenteur est une habitude, pas un message.",
        },
        {
          type: "paragraphe",
          texte: "Et parfois, oui, il a moins envie, ou moins de place pour toi en ce moment. L’heure d’envoi ne tranche pas\u00a0; ce qu’il écrit en dit bien plus.",
        },
        {
          type: "conv",
          repliques: [
            { de: "autre", texte: "désolé je sors juste du boulot 😩" },
            { de: "autre", texte: "j’ai vu ta photo du chat ce midi, j’ai rigolé tout seul dans le métro" },
            { de: "autre", texte: "et du coup ton expo samedi, je peux passer\u00a0?" },
          ],
          legende: "Quatre heures plus tard, mais une vraie réponse, un détail retenu et une question\u00a0: ici, le délai vient de sa journée.",
        },
        { type: "blush", bulles: ["il répond tard mais il te pose une question\u00a0? il est dans la conv", "regarde ce qu’il y a dedans, pas l’heure d’envoi"] },
      ],
    },
    {
      question: "À partir de quand le délai veut dire quelque chose\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Le délai devient un signe quand il change. S’il répondait dans l’heure pendant vos premières semaines et qu’il met maintenant une journée, sans raison connue, c’est une information.",
        },
        {
          type: "paragraphe",
          texte:
            "Il pèse plus quand d’autres choses changent avec lui\u00a0: des messages plus courts, plus aucune question, des projets qui restent vagues. Et c’est toujours toi qui relances après un silence.",
        },
        {
          type: "conv",
          repliques: [
            { de: "moi", texte: "alors ce partiel, tu l’as eu\u00a0?" },
            { de: "moi", texte: "allô 😅" },
            { de: "autre", texte: "ouais ça va" },
          ],
          legende: "Une question, une relance, puis deux mots le lendemain, sans rien en retour\u00a0: ce n’est pas l’heure qui parle, c’est tout le reste.",
        },
        {
          type: "paragraphe",
          texte:
            "Quand plus rien ne revient du tout, ce n’est plus un délai. Le Robert a un mot pour ça, «\u00a0ghoster\u00a0»\u00a0: rompre tout contact du jour au lendemain, sans un mot d’explication.",
        },
        {
          type: "regarde",
          signes: [
            "Son délai de réponse habituel, et le tien, sur toute la conv",
            "Ce même délai sur les trois dernières semaines, face à toute la conv",
            "La semaine où ses messages ont nettement baissé, et s’il répond plus lentement depuis",
            "Qui relance quand un message reste plusieurs heures sans réponse",
            "La part de vos messages envoyés entre 22\u00a0h et 2\u00a0h du matin",
          ],
        },
        {
          type: "paragraphe",
          texte:
            "Sur des captures d’écran, les heures se lisent mal. BLUSH n’en tire alors ni délai, ni relance, ni heure du soir, ni la semaine où ses messages ont baissé. Il lit ce que disent les messages, et leur longueur. Un export Instagram ou WhatsApp, lui, garde l’heure exacte de chaque message.",
        },
        { type: "blush", bulles: ["deux mots le lendemain après des semaines de longs messages, ça raconte plus que l’heure d’envoi"] },
      ],
    },
    {
      question: "Que faire quand il met du temps à répondre\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte: "D’abord, n’ajoute rien. Ton message est parti\u00a0; un deuxième ou un troisième ne le fera pas arriver plus vite, et ils changent le ton de la conv.",
        },
        {
          type: "paragraphe",
          texte:
            "Ensuite, écris une seule fois\u00a0: quand il a répondu, ou si son silence dure bien plus que d’habitude. Glisse-lui alors une perche\u00a0: un endroit ou un projet dont tu as envie, et à lui de proposer de se voir. Si vous êtes deux garçons, pas de détour\u00a0: propose toi-même, avec un jour et une heure.",
        },
        {
          type: "conv",
          repliques: [
            { de: "moi", texte: "on a fini derniers au quiz d’hier soir, il me faut un vrai coéquipier 😩" },
            { de: "autre", texte: "je suis ton homme. vendredi on prend notre revanche\u00a0?" },
            { de: "moi", texte: "vendredi 20h, et interdit de chercher sur ton tel" },
          ],
          legende: "Il saisit la perche et pose le jour, toi l’heure\u00a0: tu sais où tu en es.",
        },
        {
          type: "paragraphe",
          texte: "Et si rien ne revient, ce silence est une réponse aussi. Tu n’as pas à courir après quelqu’un pour qu’il te parle.",
        },
        {
          type: "pieges",
          pieges: [
            "Envoyer trois messages d’affilée pour combler le silence",
            "Le faire attendre à ton tour pour qu’il sente ce que ça fait",
            "Te repasser ton dernier message en boucle, à chercher la faute",
          ],
        },
        { type: "blush", bulles: ["une perche, il la saisit ou il la laisse passer", "dans les deux cas t’as ta réponse"] },
      ],
    },
    {
      question: "Il te répond enfin, des heures après\u00a0: qu’est-ce que tu lui réponds\u00a0?",
      blocs: [
        {
          type: "paragraphe",
          texte:
            "Tu réponds à ce qu’il t’écrit, pas à l’heure où il l’écrit. Pas de «\u00a0enfin\u00a0!\u00a0», pas de «\u00a0t’étais où\u00a0?\u00a0»\u00a0: l’attente ne se rattrape pas en un message.",
        },
        {
          type: "paragraphe",
          texte: "Il revient avec une vraie réponse, et une excuse\u00a0? Réponds normalement, sur le ton d’avant. Lui faire payer l’attente gâcherait une conv qui va bien.",
        },
        {
          type: "paragraphe",
          texte:
            "Il revient avec deux mots, sans question\u00a0? Réponds simplement, sans en faire plus que lui, et sans relancer derrière. S’il traverse une période chargée, une question sur lui passe avant le reste.",
        },
        {
          type: "paragraphe",
          texte:
            "Il revient après plusieurs jours, comme si de rien n’était\u00a0? Tu peux répondre léger, sans lui demander de comptes. Et si ce silence t’a coupé l’envie, rien ne t’oblige à faire semblant.",
        },
        {
          type: "paragraphe",
          texte:
            "Pour se voir, glisse une perche et laisse-le poser le jour\u00a0; s’il reste flou, renvoie-lui la balle sans choisir la date. Entre deux garçons, pas besoin de perche\u00a0: propose un soir et une heure.",
        },
        {
          type: "conv",
          repliques: [
            { de: "autre", texte: "ça y est j’ai fini la série que tu m’avais conseillée 😭" },
            { de: "moi", texte: "un homme de goût. par contre le bowling à côté du ciné, toujours pas testé 👀" },
            { de: "autre", texte: "grave, faudra qu’on aille tester ça" },
            { de: "moi", texte: "je te laisse choisir le soir alors 😌" },
          ],
          legende: "Il revient quatre jours après, sans en parler. Tu restes légère, tu glisses une envie, et quand il reste vague, tu lui laisses choisir le soir.",
        },
        {
          type: "paragraphe",
          texte:
            "Pas besoin non plus de lui rendre son retard. Une expérience publiée en 2026 portait sur le premier message après un premier rendez-vous imaginé. Envoyé deux jours après, ce message faisait paraître son auteur moins fiable que s’il arrivait tout de suite ou le lendemain matin.",
        },
        { type: "blush", bulles: ["réponds à son message, pas à son retard"] },
      ],
    },
  ],
  faq: [
    {
      question: "Temps de réponse par SMS\u00a0: qu’est-ce que ça veut dire chez un homme\u00a0?",
      reponse:
        "Chez un homme comme chez n’importe qui, aucune grille ne traduit des heures en sentiments, par SMS comme ailleurs. Compare son délai d’aujourd’hui à celui qu’il a d’habitude. Puis regarde ce qu’il t’écrit\u00a0: une question, un détail retenu ou une envie de se voir en disent plus que l’heure d’envoi.",
    },
    {
      question: "Il met plusieurs jours à répondre, ça veut dire quoi\u00a0?",
      reponse:
        "Plusieurs jours, c’est long quand vous vous écriviez tous les jours\u00a0: regarde ce qui a changé. S’il revient chaque fois avec de vraies réponses, c’est sans doute sa façon d’écrire. Si ses messages se font rares et courts, c’est un vrai changement dans la conv, et tu as le droit de ralentir aussi.",
    },
    {
      question: "Combien de temps attendre avant de répondre à un message\u00a0?",
      reponse:
        "Pas de chrono à tenir\u00a0: réponds quand tu as quelque chose à dire. Une expérience publiée en 2026 auprès de 543 personnes a comparé trois moments pour écrire après un premier rendez-vous\u00a0: le lendemain matin donnait plus envie de continuer que tout de suite ou deux jours après. D’après les chercheurs, ce qui jouait, c’était l’impression d’un intérêt réciproque et d’une personne fiable.",
    },
    {
      question: "Elle met du temps à répondre, c’est pareil\u00a0?",
      reponse:
        "Pour le délai, oui\u00a0: on le compare à son habitude, et on regarde ce qu’il y a dans ses messages. Pour se voir, quand tu écris à une fille, propose toi-même, avec un jour et une heure.",
    },
  ],
  lies: ["il-ne-repond-plus", "il-voit-mes-messages", "interesse-par-message", "ghosting", "analyser-une-conversation-whatsapp", "analyser-une-conversation-instagram"],
};
