/*
 * Les changements du produit qui touchent tout le monde, datés (jour de Paris de leur mise en ligne) : le résumé d’/admin
 * les pose sur les colonnes du payé, pour lire un avant et un après sans test A/B (le volume est trop petit pour en
 * faire). Un changement du prix, d’une offre, du paywall, de l’import ou du chat s’ajoute ici avec sa mise en ligne ; une
 * retouche qui ne peut pas bouger les ventes n’y a pas sa place. Du plus ancien au plus récent.
 * TODO(produit): les jours d’avant novembre sont ceux de leur fusion, à confirmer contre leur mise en ligne.
 */

/** Un changement du produit : son jour (AAAA-MM-JJ, à Paris), et ce qui a changé ce jour-là. */
export type Changement = { le: string; quoi: string };

export const CHANGEMENTS: readonly Changement[] = [
  { le: "2026-10-16", quoi: "Paywall\u00a0: un seul écran, sans verdict gratuit, et un titre tiré des chiffres de la conv" },
  { le: "2026-10-21", quoi: "Prix\u00a0: le rapport à 9,90\u00a0€, Premium à 14,90\u00a0€" },
  { le: "2026-10-22", quoi: "Landing et paywall\u00a0: les aperçus du rapport, les avis et les questions" },
  { le: "2026-10-25", quoi: "Offres\u00a0: le rapport à 9,90\u00a0€ avec 3 bulles, Premium à 19,90\u00a0€ avec 25 bulles" },
  { le: "2026-10-26", quoi: "Paywall\u00a0: «\u00a0Qu’est-ce qui coince\u00a0?\u00a0» après la carte refermée, et la note du rapport" },
  { le: "2026-10-27", quoi: "Paywall\u00a0: un titre pour les convs sans heures, et le titre «\u00a0volume\u00a0»" },
  { le: "2026-11-03", quoi: "Import\u00a0: la vidéo de l’écran retirée, des captures seules" },
  { le: "2026-11-09", quoi: "Chat à 0 bulle\u00a0: la réponse déjà écrite, à débloquer" },
  { le: "2026-11-10", quoi: "Prix\u00a0: le rapport à 11,90\u00a0€, l’offre unique ① à 9,90\u00a0€, le −50\u00a0% à 5,95\u00a0€" },
  {
    le: "2026-11-18",
    quoi: "Landing et paywall\u00a0: les textes de l’avatar client (titre «\u00a0à 2\u00a0h du mat\u00a0», «\u00a0paiement unique\u00a0», les avis remis dans l’ordre)",
  },
  { le: "2026-11-18", quoi: "Landing\u00a0: «\u00a0Ça te parle\u00a0?\u00a0», «\u00a0Tu as déjà tout essayé\u00a0» et une nuit avec BLUSH, sous les exemples" },
  {
    le: "2026-12-12",
    quoi: "Landing et paywall\u00a0: le haut «\u00a0Montre son message à BLUSH\u00a0» (le geste des pubs), «\u00a0sans abonnement\u00a0», et les réponses du chat sous le bouton du paywall",
  },
  {
    le: "2026-12-18",
    quoi: "Import\u00a0: l’effort et toutes les applis dits dès l’accueil, le retour dans Facebook ou Instagram après l’export, et l’attente d’Instagram avec les captures en attendant",
  },
];
