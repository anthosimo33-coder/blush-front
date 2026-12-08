import "server-only";
import { unstable_rethrow } from "next/navigation";
import { after } from "next/server";
import type { z } from "zod";
import type { CleJson, CleRoute, ReponseErreur, Routes } from "@/types/api";
import { AIDE_SANS_BULLES } from "@/contenu/aide";
import { codePublic, ERREURS_API, type CodeErreur } from "@/types/erreurs-api";
import { alerter } from "./alertes";
import { ErreurPublique, ErreurTache, estBudget, estCredit } from "./erreurs";
import { journal, journalErreur } from "./journal";
import { signalerUnePanne } from "./pannes";

/*
 * Les réponses des routes /api : du JSON, celui que dit leur ligne du contrat (src/types/api.ts), et des erreurs qui ne
 * disent jamais rien d’interne.
 */
const json = (corps: unknown, status: number, entetes: Record<string, string>) => Response.json(corps, { status, headers: { "cache-control": "no-store", ...entetes } });

/**
 * La réponse d’une route, sous le type de sa ligne du contrat (Routes, src/types/api.ts) : le compilateur vérifie
 * qu’elle le suit, et le navigateur la lit sous ce même type (appel, src/services/api.ts). La clé nomme la route qui
 * répond : tests/unit/contrat.test.ts vérifie que c’est bien la sienne. Le type ne retire rien : un objet qui a des
 * champs en plus (une variable, pas un littéral) passe, et ses champs partent avec lui. Une route n’envoie que ce que
 * dit sa ligne en l’écrivant champ par champ.
 */
export const repondre = <K extends CleJson>(_route: K, corps: Routes[K]["reponse"], status = 200, entetes: Record<string, string> = {}) => json(corps, status, entetes);

/**
 * Une erreur de la liste (src/types/erreurs-api.ts), avec son statut : un code a toujours le même. « bulles » porte
 * toujours les numéros d’aide (AIDE_SANS_BULLES, src/contenu/aide.ts) : un message qui n’atteint pas le modèle faute de
 * bulles peut être un message de détresse, et aucune détection ne tourne avant lui sur le serveur (l’écran, lui, dit les
 * numéros d’urgence quand ses mots font penser à un danger : detresseProbable, src/lib/detresse.ts).
 */
export const erreur = (code: CodeErreur, entetes: Record<string, string> = {}) =>
  json({ erreur: code, ...(code === "bulles" ? { aide: AIDE_SANS_BULLES } : {}) } satisfies ReponseErreur, ERREURS_API[code], entetes);

/**
 * Ce que le navigateur apprend d’une erreur levée pendant une route : une ErreurPublique (un import refusé, un ajout sans
 * rien de neuf, un partage pas prêt…) son code ; une erreur d’étape (ErreurTache) son code public, le refus du modèle,
 * le vocal ou la panne ; le reste (un bug, la base) « panne ». La réponse d’un bloc (reponseErreur) comme le dernier
 * événement d’une réponse en flux (le chat) le lisent ici.
 */
export function codeDErreur(e: unknown): CodeErreur {
  if (e instanceof ErreurPublique) return e.code;
  if (e instanceof ErreurTache) return codePublic(e.code);
  return "panne";
}

/** L’alerte à l’équipe quand une étape échoue pendant une route : son sujet et ses lignes, sans contenu ; le code interne s’y ajoute. */
type AlerteDErreur = { sujet: string; lignes: string[] };

/**
 * Ce qui situe une erreur levée pendant une route. `route` : sa clé du contrat (« POST /api/chat »), écrite au journal
 * (jamais l’adresse demandée ni ses paramètres) ; `alerte` : une erreur d’étape part aussi à l’équipe.
 */
export type ContexteDErreur = { route?: CleRoute; alerte?: AlerteDErreur };

/**
 * Ce que l’équipe apprend d’une erreur levée pendant une route, jamais son message ni ses détails : le message d’une
 * erreur SQL cite ses paramètres (un email), celui d’un JSON illisible un morceau du contenu. Une ErreurPublique est
 * attendue : rien. Une erreur d’étape : son code interne (« refus:cyber », « delai »), au journal, et à l’équipe avec
 * `alerte` ; sauf le budget de l’IA atteint et le crédit épuisé, dont l’équipe est déjà prévenue (src/server/budget.ts,
 * src/server/ia/credit.ts). Le reste, une panne : son nom et son code seulement (« DrizzleQueryError », « ErreurInvariant » et « stories:curseur:aucune_ligne »,
 * journalErreur, src/server/journal.ts), puis, avec la clé de la route, comptée pour le jour et à l’équipe si c’est sa
 * première du jour (signalerUnePanne, src/server/pannes.ts). Chaque ligne nomme la route (`route`, sa clé du contrat).
 * La ligne du journal s’écrit tout de suite (avant la première attente) ; la promesse ne rejette jamais.
 */
export async function signalerErreur(e: unknown, { route, alerte }: ContexteDErreur = {}): Promise<void> {
  if (e instanceof ErreurPublique) return;
  if (e instanceof ErreurTache) {
    journal("route /api en échec", { route, code: e.code }, estBudget(e) ? "alerte" : "erreur");
    if (alerte && !estBudget(e) && !estCredit(e)) await alerter(alerte.sujet, [...alerte.lignes, `Erreur : ${e.code}`]);
    return;
  }
  journalErreur("route /api en panne", e, { route });
  if (route) await signalerUnePanne(route, e, "route");
}

/**
 * Un travail lancé pendant la réponse et qui doit finir après elle (compter une panne, l’alerte) : after() garde la
 * fonction en vie jusqu’à sa fin sur Vercel. Hors d’une requête (un test qui appelle reponseErreur seul), after() lève :
 * le travail va alors à son terme sans lui.
 */
function jusquAuBout(travail: Promise<void>): void {
  try {
    after(() => travail);
  } catch {
    /* Hors d’une requête : rien à garder en vie, la promesse court seule (elle ne rejette jamais) */
  }
}

/**
 * La réponse d’une erreur levée pendant une route, la même partout : son code (codeDErreur), sans rien d’interne. Elle
 * est signalée (signalerErreur, avec la clé de la route) ; `alerte` : une erreur d’étape part aussi à l’équipe, une fois
 * la réponse envoyée. Une panne s’écrit au journal tout de suite, puis se compte (et alerte) pendant que la réponse part.
 * Les erreurs de Next lui-même (redirect, notFound, le rendu dynamique) repartent telles quelles.
 */
export function reponseErreur(e: unknown, { route, alerte }: ContexteDErreur = {}): Response {
  unstable_rethrow(e);
  if (alerte && e instanceof ErreurTache) after(() => signalerErreur(e, { route, alerte }));
  else jusquAuBout(signalerErreur(e, { route }));
  return erreur(codeDErreur(e));
}

/**
 * L’enveloppe commune d’une route /api (S-44) : une erreur que la route ne rattrape pas (une base qui tombe pendant
 * compteDe, un bug) répond comme les autres (reponseErreur : « panne », signalée sans son message, sous la clé de la
 * route), au lieu de remonter jusqu’à Next. Next, lui, écrit l’erreur entière dans les logs (console.error, avant même
 * src/instrumentation.ts) : le message d’une erreur SQL cite ses paramètres, un email. Chaque gestionnaire de
 * src/app/api s’écrit donc `export const POST = route("POST /api/…", async (req) => …)`, jamais `export async function`
 * (tests/unit/enveloppe-routes.test.ts le vérifie, et que la clé est bien la sienne).
 */
export function route<A extends unknown[]>(cle: CleRoute, traiter: (...args: A) => Promise<Response>): (...args: A) => Promise<Response> {
  return async (...args) => {
    try {
      return await traiter(...args);
    } catch (e) {
      return reponseErreur(e, { route: cle });
    }
  };
}

/**
 * Fait oublier au navigateur ce qu’il garde de BLUSH : son cache, et son stockage (où tu t’étais arrêté dans le rapport,
 * le parcours de l’onglet, les clés de src/state/cles.ts…), à la déconnexion et quand on efface tout. Pas les cookies :
 * l’en-tête les effacerait aussi sur les autres sous-domaines ; ceux de BLUSH s’effacent un par un.
 */
export const OUBLIER_LE_NAVIGATEUR = { "clear-site-data": '"cache", "storage"' };

/** Une requête qui modifie quelque chose doit venir de l’appli elle-même (contre les requêtes forgées depuis un autre site). */
export function memeOrigine(req: Request): boolean {
  const origine = req.headers.get("origin");
  const hote = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origine || !hote) return false;
  try {
    return new URL(origine).host === hote;
  } catch {
    return false;
  }
}

/**
 * Le corps JSON d’une requête, vérifié par un schéma (celui de sa ligne du contrat, src/types/api.ts, que la route peut
 * resserrer) : null s’il n’est pas du JSON ou ne le suit pas. La route répond alors son propre code (texte, email,
 * invalide…), ou fait sans (une relance, une déconnexion de cet appareil seulement).
 */
export async function lireCorps<S extends z.ZodType>(req: Request, schema: S): Promise<z.output<S> | null> {
  let brut: unknown;
  try {
    brut = await req.json();
  } catch {
    return null;
  }
  const lu = schema.safeParse(brut);
  return lu.success ? lu.data : null;
}

/**
 * Un audio (MP3) à lire dans le navigateur. Il cite la conv : le navigateur ne le garde pas (sur un appareil partagé,
 * il ne resterait pas lisible après la déconnexion). Safari lit l’audio par morceaux : on répond aux plages (Range).
 */
export function reponseAudio(req: Request, audio: Buffer): Response {
  const entetes = { "content-type": "audio/mpeg", "accept-ranges": "bytes", "cache-control": "private, no-store" };
  /* « bytes=debut-fin », l’un des deux pouvant manquer (« bytes=-500 » : les 500 derniers octets) */
  const [, de = "", a = ""] = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/) ?? [];
  if (de || a) {
    const total = audio.length;
    const debut = de ? +de : Math.max(0, total - +a);
    const fin = de && a ? Math.min(+a, total - 1) : total - 1;
    if (debut >= total || debut > fin) return new Response(null, { status: 416, headers: { "content-range": `bytes */${total}` } });
    return new Response(new Uint8Array(audio.subarray(debut, fin + 1)), {
      status: 206,
      headers: { ...entetes, "content-range": `bytes ${debut}-${fin}/${total}`, "content-length": String(fin - debut + 1) },
    });
  }
  return new Response(new Uint8Array(audio), { headers: { ...entetes, "content-length": String(audio.length) } });
}
