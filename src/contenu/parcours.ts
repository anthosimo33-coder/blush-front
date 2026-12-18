import type { Route } from "next";
import type { AppliHote } from "@/lib/navigateur-integre";
import type { AppKind, ExportApp, Guess } from "@/types";

/* Les textes du parcours : les applis de l’import, « Qui es-tu ? », les étapes de l’export, celles de la lecture. */

/** Une tuile d’appli de l’import : son appli, ce qu’elle dit, et l’écran où elle mène. */
export type TuileImport = { app: AppKind; title: string; subtitle: string; href: Route };

/*
 * Écran 01 — Vous vous parlez où ? (pas de Snapchat). Les mêmes quatre tuiles servent à ajouter un morceau à la conv
 * (tuilesDAjout) : la feuille « Ajoute un morceau » de l’écran de la conv reçue et de l’histoire réunie.
 */
export const TUILES_IMPORT: readonly TuileImport[] = [
  { app: "whatsapp", title: "WhatsApp", subtitle: "Export en 1 minute", href: "/importer/export?app=whatsapp" },
  /* iMessage ne s’exporte pas : des captures (la vidéo de l’écran est retirée depuis le 3 novembre, VIDEO_A_L_IMPORT) */
  { app: "imessage", title: "iMessage", subtitle: "Captures de votre conv", href: "/importer/captures?app=imessage" },
  /* Instagram passe par son export (la lecture des captures arrive ensuite) */
  { app: "instagram", title: "Instagram", subtitle: "Export de tes messages", href: "/importer/export?app=instagram" },
  /*
   * Des captures de n’importe quelle appli : les applis de rencontre y passent, et qui n’a pas d’export Instagram ou
   * WhatsApp aussi (à la place des tuiles Hinge et « Autre appli », 22 octobre ; « Captures ou vidéo » jusqu’au
   * 3 novembre). Le sous-titre ne nomme plus d’appli de rencontre (18 décembre 2026) : les pubs Meta n’en parlent jamais,
   * et leurs visiteurs se parlent surtout par SMS ou Messenger
   */
  { app: "autre", title: "Captures d’écran", subtitle: "SMS, Messenger… toutes les applis", href: "/importer/captures?app=autre" },
];

/** Les tuiles de la feuille « Ajoute un morceau » : les mêmes, vers les mêmes écrans, en mode ajout (`mode=ajout`). */
export const tuilesDAjout = (): TuileImport[] =>
  TUILES_IMPORT.map((t) => ({ ...t, ...(t.app === "whatsapp" ? { subtitle: "Un autre export" } : {}), href: `${t.href}&mode=ajout` as Route }));

export const GUESS_LABELS: Record<Guess, { tile: string; quote: string }> = {
  parle: { tile: "On se parle", quote: "«\u00a0on se parle\u00a0»" },
  vus: { tile: "On s’est vus", quote: "«\u00a0on s’est vus\u00a0»" },
  flou: { tile: "C’est flou", quote: "«\u00a0c’est flou\u00a0»" },
  ensemble: { tile: "En couple", quote: "«\u00a0en couple\u00a0»" },
};

export const READING_STEPS = ["Votre histoire, du premier au dernier message", "Qui relance, qui propose, qui s’ouvre", "Le moment où tout a basculé", "Ton verdict"];

/**
 * L’écran de lecture d’une longue vidéo payée, pendant que BLUSH lit le début de la conv (gardé pour après le paiement,
 * src/server/suite-video.ts), avant le verdict : l’étape en cours et ce qu’elle prend.
 * TODO(produit): textes nouveaux (26 octobre, la lecture partielle des longues vidéos), à valider.
 */
export const LECTURE_DU_DEBUT = {
  etape: (faits: number, total: number) => `BLUSH lit le début de ta conv · ${faits} sur ${total}`,
  duree: "Ça prend environ deux minutes",
};

/**
 * Les étapes de la lecture d’une conv pas encore payée (le paywall d’abord) : ce que le code compte vraiment, sans le
 * modèle (les messages, qui ouvre et qui relance, les mots qui reviennent), puis le rapport prêt à s’écrire.
 */
export const READING_STEPS_AVANT_PAIEMENT = [
  "Vos messages, du premier au dernier",
  "Qui écrit, qui relance, qui répond vite",
  "Ce qui revient le plus souvent",
  "Ton rapport est prêt",
];

/*
 * Les étapes de l’export Instagram, les mêmes sur iPhone et Android : celles de l’aide d’Instagram (« Consulter vos
 * informations Instagram et en exporter une copie », help.instagram.com/181231772500920, lue le 14 décembre 2026),
 * et les libellés qu’elle n’écrit pas, vérifiés le même jour sur un téléphone (la case « Messages », « JSON », la plage
 * « Depuis le début », alors que « Dernière année » est cochée par défaut : sans elle, le début de l’histoire manque).
 * Selon les comptes, le menu s’appelle « Compte Meta » ou « Espace Comptes ». Le fichier, un .zip, peut mettre jusqu’à
 * 30 jours à arriver, puis reste 4 jours dans « Téléchargements disponibles » ; il se donne tel quel, sans le dézipper.
 */
const ETAPES_INSTAGRAM = [
  "Ton profil, puis ☰ et Compte Meta (ou Espace Comptes)",
  "Vos informations et autorisations, Exporter vos informations, puis Créer une exportation",
  "Exporter vers l’appareil, puis Messages seulement, Depuis le début, en JSON",
  "Démarrer l’exportation, puis choisis le fichier quand Instagram te prévient",
] as const;

/** Étapes d’export par appli (iMessage ne s’exporte pas : on filme son écran). La version iPhone/Android est choisie selon l’appareil. */
export const EXPORT_STEPS = {
  whatsapp: {
    menu: { contact: "Sophie", photo: "/convs/sophie.webp", items: ["Ajouter aux favoris", "Exporter la discussion", "Effacer la discussion"], highlight: 1 },
    steps: {
      all: [
        "Ouvre votre conv",
        "Touche son nom en haut (iPhone) ou ⋮ puis Plus (Android)",
        "Exporter la discussion, sans médias",
        "Enregistre dans Fichiers (iPhone) ou Drive (Android)",
      ],
      ios: ["Ouvre votre conv", "Touche son nom en haut", "Exporter la discussion, sans médias", "Enregistre dans Fichiers"],
      android: ["Ouvre votre conv", "Touche ⋮ puis Plus", "Exporter la discussion, sans médias", "Enregistre dans Drive"],
    },
  },
  /* L’écran du menu de son compte, où toucher l’étape 2 (ETAPES_INSTAGRAM, relues le 14 décembre 2026) */
  instagram: {
    menu: { contact: "Espace Comptes", items: ["Mot de passe et sécurité", "Vos informations et autorisations", "Préférences publicitaires"], highlight: 1 },
    steps: { all: ETAPES_INSTAGRAM, ios: ETAPES_INSTAGRAM, android: ETAPES_INSTAGRAM },
  },
} as const satisfies Record<ExportApp, unknown>;

/** Le bouton de l’écran de l’export qui ouvre le choix du fichier (ExportScreen), cité par sa dernière étape. */
export const BOUTON_DU_FICHIER = "Choisir le fichier enregistré";

/**
 * La dernière étape de l’export WhatsApp quand la page tourne dans le navigateur d’une appli de Meta (les visiteurs des
 * pubs, un lien reçu dans Messenger ou sur Instagram) : revenir dans cette appli, où la page est restée, puis choisir le
 * fichier. Jamais vers Safari ou Chrome : l’adresse n’a plus l’utm de la pub, la page y compterait une autre visite,
 * « Direct », et Meta ne relierait plus l’achat à sa pub. Pas pour Instagram : son fichier met des heures à arriver.
 * 18 décembre 2026, la correction 3 du rapport sur l’import des visiteurs des pubs Meta.
 */
export const etapeDuRetour = (appli: AppliHote) => `Reviens dans ${appli}\u00a0: cette page reste ouverte, puis touche «\u00a0${BOUTON_DU_FICHIER}\u00a0»`;

/**
 * La vidéo qui montre l’export, par appli : son adresse (un fichier de public/, « /videos/export-whatsapp.mp4 », son
 * image d’attente à côté, au même nom en .jpg), ou null tant qu’elle n’est pas fournie. Sans elle, l’écran de l’export
 * n’a ni le bouton « Voir la vidéo » ni sa feuille ; avec, la feuille la joue (src/app/importer/export/ExportScreen.tsx).
 * Celle de WhatsApp (32 s, filmée le 13 octobre) : le numéro, la photo et les contacts, les noms des fichiers et le
 * prénom de l’écran « Qui es-tu » y sont floutés ; sans le son.
 * TODO(produit): la vidéo d’Instagram n’est pas fournie.
 */
export const VIDEOS_EXPORT: Record<ExportApp, string | null> = {
  whatsapp: "/videos/export-whatsapp.mp4",
  instagram: null,
};

/** L’image d’attente d’une vidéo de l’export : le même fichier, en .jpg (affichée tant que la vidéo n’a pas démarré). */
export const imageDeLaVideo = (adresse: string) => adresse.replace(/\.mp4$/, ".jpg");
