import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { alerter } from "../alertes";
import { journal } from "../journal";
import { sousLaLimite, type Limite } from "../limites";

/*
 * Plus de crédit chez le prestataire d’IA. Du 6 au 8 décembre 2026, le solde de la Console est resté à 0 $ pendant deux
 * jours : chaque appel répondait une 400, chaque étape échouait sur « api:400:invalid_request_error », l’équipe ne
 * l’a su que par le mail d’une cliente, et rien ne repartait après la recharge (trois lectures payées relancées à la
 * main). Désormais, l’appel lève ErreurTache « credit » (src/server/ia/claude.ts), l’équipe est prévenue tout de suite
 * (mail et Telegram, une fois par heure au plus), l’étape s’arrête sans user ses essais, et le passage des 5 minutes la
 * relance une fois le crédit revenu (reprendreApresLeCredit, src/server/pipeline.ts).
 */

/** Les codes d’un plafond de dépense atteint (error.details.error_code d’une 429) : pas une limite de débit, rien ne passe avant qu’on le relève. */
const PLAFONDS_DE_DEPENSE = new Set(["enforced_spend_limit_reached", "contract_spend_limit_reached"]);

/** Ce que le corps d’une erreur de l’API dit d’elle : son type, son message et son code (l’erreur du SDK garde ce corps tel quel). */
type CorpsDErreur = { error?: { type?: unknown; message?: unknown; details?: { error_code?: unknown } | null } | null } | null;

/**
 * L’appel a-t-il échoué faute de crédit chez le prestataire ? Un problème de facturation (402 « billing_error »), un
 * plafond de dépense atteint (429 et son code), ou le solde épuisé : celui-là arrive en 400 « invalid_request_error »
 * sans code qui le distingue d’une requête mal formée (constaté le 6 décembre 2026), seul son message le dit (« Your
 * credit balance is too low… »). Le message n’est lu qu’ici, jamais écrit nulle part. S’il change de mots, le solde
 * épuisé redevient une panne comme une autre : l’étape échoue, et l’équipe en est prévenue étape par étape, comme avant.
 */
export function creditEpuise(e: unknown): boolean {
  if (!(e instanceof Anthropic.APIError)) return false;
  const { type, message, details } = (e.error as CorpsDErreur)?.error ?? {};
  if (e.status === 402 || type === "billing_error") return true;
  if (e.status === 429) return typeof details?.error_code === "string" && PLAFONDS_DE_DEPENSE.has(details.error_code);
  return e.status === 400 && type === "invalid_request_error" && typeof message === "string" && /credit balance/i.test(message);
}

/** L’alerte du crédit épuisé : une par heure au plus (chaque appel la redemanderait), dans le budget des alertes du jour (alerter). */
const ALERTE_DU_CREDIT: Limite = { max: 1, fenetreS: 3600 };

/**
 * Le crédit vient de manquer à un appel : l’équipe est prévenue (une importante : mail et Telegram), une fois par heure
 * au plus. Ne rejette jamais (alerter non plus) : l’appel lève ensuite ErreurTache « credit », quoi qu’il arrive ici.
 */
export async function signalerLeCreditEpuise(tache: string): Promise<void> {
  journal("plus de crédit pour l’IA", { tache }, "alerte");
  try {
    if (!(await sousLaLimite("ia:credit:alerte", ALERTE_DU_CREDIT))) return;
  } catch {
    /* La base en panne : l’alerte part quand même, mieux vaut deux mails que pas un */
  }
  await alerter(
    "plus de crédit pour l’IA",
    [
      "Le prestataire d’IA refuse les appels : le solde de la Console Claude est épuisé, ou son plafond de dépense est atteint.",
      "Plus rien ne se lit : ni les lectures, ni le chat, ni les captures.",
      "",
      "À faire : platform.claude.com → Facturation → Ajouter des fonds (et le rechargement automatique, pour la prochaine fois).",
      "Les lectures arrêtées repartent seules dans le quart d’heure qui suit la recharge, et leurs mails partent avec.",
      "Le chat et les captures, non : la personne doit réessayer.",
      "",
      `Premier appel refusé de l’heure : ${tache}`,
    ],
    { importante: true },
  );
}
