import Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

/*
 * Le vrai chemin d’un appel au modèle (src/server/ia/claude.ts), sans base ni prestataire : le mode factice éteint, le
 * prestataire remplacé par un faux (definirFournisseur) qui rend la réponse que le test lui donne. Le budget, le suivi
 * des coûts, les alertes et le journal sont simulés : on regarde ce qu’ils reçoivent. L’adaptateur du SDK
 * (prestataireSDK) est lu à part, avec le vrai client du SDK sur un faux `fetch` : ce que le SDK envoie, et ce qu’il
 * rend au suivi en flux.
 */
vi.mock("@/server/env", async (original) => {
  const o = await original<typeof import("@/server/env")>();
  /* iaFactice lit l’env() de son module, pas celui-ci : on le remplace aussi */
  return { ...o, env: () => ({ ...o.env(), BLUSH_IA_FACTICE: false, ANTHROPIC_API_KEY: "cle-fictive" }), iaFactice: () => false };
});
/* La réservation d’une lecture d’avant l’import ou d’un appel sans compte (reserver) : ce qu’elle reçoit, et quand elle est rendue */
const reservation = vi.hoisted(() => ({ rendue: 0 }));
vi.mock("@/server/budget", () => ({
  controlerBudget: vi.fn(async (): Promise<string | null> => "payeur"),
  reserver: vi.fn(async () => ({ rendre: async () => void reservation.rendue++ })),
}));
vi.mock("@/server/ia/usage", () => ({ noterCout: vi.fn(async () => {}) }));
vi.mock("@/server/alertes", () => ({ alerter: vi.fn(async () => {}) }));
/* L’alerte du crédit épuisé, une par heure (src/server/ia/credit.ts) : la limite simulée, sans base */
vi.mock("@/server/limites", () => ({ sousLaLimite: vi.fn(async () => true) }));
vi.mock("@/server/journal", async (original) => ({ ...(await original<typeof import("@/server/journal")>()), journal: vi.fn() }));

import type { Requete } from "@prompts/lib/contextes";
import { alerter } from "@/server/alertes";
import { controlerBudget, reserver } from "@/server/budget";
import { avecEcheance } from "@/server/echeance";
import { ErreurTache } from "@/server/erreurs";
import { journal } from "@/server/journal";
import { sousLaLimite } from "@/server/limites";
import { appeler, cout, coutMaximal, definirFournisseur, prestataireSDK, type Avance, type Demande, type Ecoute, type Fournisseur, type MessageRecu } from "@/server/ia/claude";
import { noterCout } from "@/server/ia/usage";

const Format = z.object({ ok: z.boolean() });
const VERDICT: Requete = { tache: "04-verdict", blocs: [{ texte: "la conv" }] };
const USAGE = { input_tokens: 1_000_000, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };

/** Une réponse du modèle : ses blocs, et comment il s’est arrêté. */
const message = (content: MessageRecu["content"], autres: Partial<MessageRecu> = {}): MessageRecu => ({
  content,
  usage: USAGE,
  model: "claude-opus-5-5",
  stop_reason: "end_turn",
  ...autres,
});
const texte = (t: string) => ({ type: "text" as const, text: t });
const repli = { type: "fallback" as const, from: { model: "premier" }, to: { model: "second" }, trigger: { category: "cyber" } };

type Envoi = Parameters<Fournisseur["envoyer"]>;
/** Le faux prestataire : ce qu’il reçoit, et ce qu’il fait de chaque envoi (rendre un message, lever une erreur, écrire en flux). */
function faux(...reponses: ((...envoi: Envoi) => Promise<MessageRecu>)[]) {
  const envois: Envoi[] = [];
  definirFournisseur({ envoyer: async (...envoi) => (envois.push(envoi), reponses[envois.length - 1]!(...envoi)) });
  return envois;
}
const rend = (m: MessageRecu) => async () => m;

beforeEach(() => {
  vi.clearAllMocks();
  reservation.rendue = 0;
});
afterEach(() => definirFournisseur(null));

describe("appeler : la réponse du modèle", () => {
  it("lit la sortie, note son coût (au tarif du modèle) sous son étiquette, au compte de qui paie", async () => {
    faux(rend(message([texte('{"ok":true}')])));
    const a = await appeler(VERDICT, Format, { storyId: "histoire", etiquette: "verdict" });
    expect(a).toEqual({ sortie: { ok: true }, refus: false, stop: "end_turn", cout: 4 });
    expect(noterCout).toHaveBeenCalledWith(
      expect.objectContaining({ storyId: "histoire", tache: "verdict", modele: "claude-opus-5-5", entree: 1_000_000, micros: 4_000_000, payeur: "payeur" }),
    );
  });

  it("le coût d’un repli : chaque modèle à son tarif (usage.iterations) ; un modèle sans prix, au plus cher, et le journal le dit (QUAL-2)", async () => {
    const million = { input_tokens: 1_000_000, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
    /* Sans repli : le tarif du modèle qui a répondu */
    expect(cout(million, "claude-opus-5-5")).toBe(4);
    expect(cout(million, "claude-sonnet-5-5")).toBe(2);
    /* Le nôtre a refusé (un peu lu), un autre a tout écrit : chacun à son prix */
    const usage = {
      ...million,
      iterations: [
        { type: "message", model: "claude-opus-5-5", input_tokens: 500_000, output_tokens: 0 },
        { type: "fallback_message", model: "claude-fable-5-1", input_tokens: 1_000_000, output_tokens: 100_000 },
      ],
    };
    expect(cout(usage, "claude-fable-5-1")).toBeCloseTo(2 + 10 + 5, 6);
    faux(rend(message([texte('{"ok":true}')], { usage, model: "claude-fable-5-1" })));
    expect((await appeler(VERDICT, Format, { storyId: "histoire" })).cout).toBeCloseTo(17, 6);
    expect(noterCout).toHaveBeenCalledWith(expect.objectContaining({ modele: "claude-fable-5-1", micros: 17_000_000 }));
    /* Un modèle que la table ne connaît pas : au plus cher, jamais à zéro */
    expect(cout(million, "claude-inconnu-9")).toBe(10);
    expect(journal).toHaveBeenCalledWith("modèle sans prix, compté au plus cher", { modele: "claude-inconnu-9" }, "alerte");
    /* Le modèle factice n’écrit rien : rien à compter */
    expect(cout({}, "factice")).toBe(0);
  });

  it("un texte qui n’est pas la sortie attendue : pas de sortie, pas de refus", async () => {
    faux(rend(message([texte("je ne sais pas")])), rend(message([texte('{"ok":"oui"}')])));
    expect((await appeler(VERDICT, Format)).sortie).toBeNull();
    expect((await appeler(VERDICT, Format)).sortie).toBeNull();
  });

  it("un refus : sa catégorie et l’identifiant de la requête au journal, jamais de contenu", async () => {
    faux(rend(message([texte('{"ok":true}')], { stop_reason: "refusal", stop_details: { category: "cyber" }, _request_id: "req_1" })));
    expect(await appeler(VERDICT, Format, { storyId: "histoire" })).toMatchObject({ sortie: null, refus: true, categorie: "cyber" });
    expect(journal).toHaveBeenCalledWith("refus du modèle", { tache: "04-verdict", categorie: "cyber", requete: "req_1" }, "alerte");
  });

  it("un repli sur un autre modèle : seul ce qu’il a écrit compte, l’équipe est prévenue pour une conv", async () => {
    faux(rend(message([texte('{"ok":'), repli, texte('{"ok":false}')])));
    expect((await appeler(VERDICT, Format, { storyId: "histoire" })).sortie).toEqual({ ok: false });
    expect(journal).toHaveBeenCalledWith("repli sur un autre modèle", expect.objectContaining({ categorie: "cyber", de: "premier", vers: "second" }), "alerte");
    expect(alerter).toHaveBeenCalledWith("repli sur un autre modèle", expect.arrayContaining(["Catégorie du refus : cyber", "De premier vers second"]));
  });

  it("un repli sans conv (des captures avant l’import) : au journal seulement, pas d’alerte (S-19)", async () => {
    faux(rend(message([repli, texte('{"ok":true}')])));
    expect((await appeler(VERDICT, Format)).sortie).toEqual({ ok: true });
    expect(alerter).not.toHaveBeenCalled();
  });

  it("`differer` : le coût et l’alerte passent après la réponse", async () => {
    faux(rend(message([repli, texte('{"ok":true}')])));
    const apres: (() => Promise<unknown>)[] = [];
    await appeler(VERDICT, Format, { storyId: "histoire", differer: (t) => apres.push(t) });
    expect(noterCout).not.toHaveBeenCalled();
    expect(apres).toHaveLength(2);
    await Promise.all(apres.map((t) => t()));
    expect(noterCout).toHaveBeenCalledTimes(1);
    expect(alerter).toHaveBeenCalledTimes(1);
  });
});

describe("appeler : l’envoi", () => {
  it("une autre erreur du prestataire remonte telle quelle", async () => {
    faux(async () => {
      throw new Anthropic.InternalServerError(500, undefined, "panne", new Headers());
    });
    await expect(appeler(VERDICT, Format)).rejects.toBeInstanceOf(Anthropic.InternalServerError);
  });

  it("plus de crédit chez le prestataire (le solde épuisé, la facturation, un plafond de dépense) : ErreurTache « credit », l’équipe prévenue une fois par heure ; une autre 400 et une limite de débit remontent telles quelles", async () => {
    const erreur = (statut: number, type: string, message: string, code?: string) => async (): Promise<MessageRecu> => {
      throw Anthropic.APIError.generate(statut, { type: "error", error: { type, message, ...(code ? { details: { error_code: code } } : {}) } }, undefined, new Headers());
    };
    faux(
      /* Le solde épuisé, tel qu’il est arrivé le 6 décembre 2026 : une 400 sans code, que seul son message distingue */
      erreur(400, "invalid_request_error", "Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits."),
      erreur(402, "billing_error", "Billing error"),
      erreur(429, "rate_limit_error", "Spend limit reached", "enforced_spend_limit_reached"),
      erreur(400, "invalid_request_error", "max_tokens: trop grand"),
      erreur(429, "rate_limit_error", "Number of requests has exceeded your rate limit"),
    );
    vi.mocked(sousLaLimite).mockResolvedValueOnce(true).mockResolvedValueOnce(false).mockResolvedValueOnce(false);
    for (let k = 0; k < 3; k++) await expect(appeler(VERDICT, Format, { storyId: "histoire", etiquette: "verdict" })).rejects.toMatchObject({ code: "credit" });
    await expect(appeler(VERDICT, Format)).rejects.toBeInstanceOf(Anthropic.BadRequestError);
    await expect(appeler(VERDICT, Format)).rejects.toBeInstanceOf(Anthropic.RateLimitError);
    /* Une alerte importante (mail et Telegram) pour les trois refus de l’heure, et une ligne au journal pour chacun, sans le message */
    expect(alerter).toHaveBeenCalledTimes(1);
    expect(alerter).toHaveBeenCalledWith("plus de crédit pour l’IA", expect.arrayContaining([expect.stringContaining("Ajouter des fonds")]), { importante: true });
    expect(vi.mocked(journal).mock.calls.filter(([e]) => e === "plus de crédit pour l’IA")).toEqual(
      Array.from({ length: 3 }, () => ["plus de crédit pour l’IA", { tache: "verdict" }, "alerte"]),
    );
  });

  it("d’un bloc ou en flux : le flux pour les longues sorties (le rapport) et pour une sortie suivie, toujours écouté (ce qu’un arrêt en route a coûté)", async () => {
    const envois = faux(...Array.from({ length: 3 }, () => rend(message([texte('{"ok":true}')]))));
    await appeler(VERDICT, Format);
    await appeler({ tache: "05-rapport", blocs: [{ texte: "la conv" }] }, Format);
    await appeler(VERDICT, Format, { surAvance: () => {} });
    expect(envois.map(([, , e]) => [e.flux, !!e.ecoute])).toEqual([
      [false, false],
      [true, true],
      [true, true],
    ]);
  });

  it("arrêté en route : ce que le prestataire a annoncé (l’entrée) et la sortie estimée sur ce qui s’est écrit sont notés, au compte de qui paie, sous l’envoi et le lot ; sans début de réponse, rien", async () => {
    faux(
      async (_p, _o, { ecoute }) => {
        ecoute!.usage!({ input_tokens: 10_000, output_tokens: 1, cache_creation_input_tokens: 2_000, cache_read_input_tokens: null }, "claude-sonnet-5-5");
        ecoute!.reflexion("r".repeat(300));
        ecoute!.texte("t".repeat(100));
        throw new Anthropic.APIUserAbortError();
      },
      async () => {
        throw new Anthropic.APIUserAbortError();
      },
    );
    const lecture = { tache: "01-captures" as const, blocs: [{ texte: "les captures" }] };
    const options = { etiquette: "captures_video", envoi: "empreinte-de-l-envoi", lot: "empreinte-du-lot", surAvance: () => {} };
    await expect(appeler(lecture, Format, options)).rejects.toBeInstanceOf(Anthropic.APIUserAbortError);
    /* 400 caractères écrits : une centaine de jetons ; 10 000 lus à 2 $ et 2 000 écrits en cache à 2,5 $ (le million), 100 écrits à 10 $ */
    expect(noterCout).toHaveBeenCalledTimes(1);
    expect(noterCout).toHaveBeenCalledWith(
      expect.objectContaining({
        tache: "captures_video",
        modele: "claude-sonnet-5-5",
        entree: 10_000,
        sortie: 100,
        cacheEcrit: 2_000,
        cacheLu: 0,
        micros: 10_000 * 2 + 2_000 * 2.5 + 100 * 10,
        payeur: "payeur",
        envoi: "empreinte-de-l-envoi",
        lot: "empreinte-du-lot",
      }),
    );
    /* La réservation se rend après la note */
    expect(reservation.rendue).toBe(1);
    await expect(appeler(lecture, Format, options)).rejects.toBeInstanceOf(Anthropic.APIUserAbortError);
    expect(noterCout).toHaveBeenCalledTimes(1);
  });

  it("suit ce qui s’écrit ; un repli repart de zéro ; un suivi qui plante ne fait pas échouer la réponse", async () => {
    faux(async (_p, _o, { ecoute }) => {
      ecoute!.reflexion("hmm");
      ecoute!.texte('{"ok":');
      ecoute!.bloc("fallback");
      ecoute!.texte('{"ok":true}');
      return message([texte('{"ok":'), repli, texte('{"ok":true}')]);
    });
    const vues: Avance[] = [];
    const surAvance = (a: Avance) => {
      vues.push(a);
      throw new Error("le suivi plante pour lea@exemple.test");
    };
    const erreur = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await appeler(VERDICT, Format, { surAvance })).sortie).toEqual({ ok: true });
    expect(vues).toEqual([
      { reflexion: 3, texte: 0, ecrit: "" },
      { reflexion: 3, texte: 6, ecrit: '{"ok":' },
      { reflexion: 0, texte: 11, ecrit: '{"ok":true}' },
    ]);
    /* Le suivi plante à chaque morceau : une seule ligne au journal, avec la tâche, sans le message */
    expect(erreur.mock.calls.map((c) => JSON.parse(String(c[0])) as unknown)).toEqual([
      { evenement: "suivi de l’avance en erreur", niveau: "erreur", tache: "04-verdict", erreur: "Error" },
    ]);
    erreur.mockRestore();
  });

  it("le délai et les nouvelles tentatives du SDK tiennent dans le temps qui reste : partagé en flux, plein d’un bloc, l’échéance arrête tout", async () => {
    const ok = rend(message([texte('{"ok":true}')]));
    const envois = faux(ok, ok, ok, ok, ok);
    const enFlux = { surAvance: () => {} };
    await appeler(VERDICT, Format);
    await appeler(VERDICT, Format, enFlux);
    await avecEcheance(200_000, () => appeler(VERDICT, Format, enFlux));
    await avecEcheance(200_000, () => appeler(VERDICT, Format));
    await avecEcheance(100_000, () => appeler(VERDICT, Format));
    /* Sans échéance (un script) : trois tentatives, de 600 s d’un bloc, de 200 s jusqu’au début du flux ; rien d’autre ne les arrête */
    expect(envois[0]![1]).toEqual({ timeout: 600_000, maxRetries: 2 });
    expect(envois[1]![1]).toEqual({ timeout: 200_000, maxRetries: 2 });
    /* 200 s, en flux : deux tentatives, qui attendent le début du flux chacune sa part du temps qui reste (moins la marge de delaiAppel) */
    expect(envois[2]![1].maxRetries).toBe(1);
    expect(envois[2]![1].timeout * 2).toBeLessThanOrEqual(195_000);
    expect(envois[2]![1].timeout).toBeGreaterThan(90_000);
    /* 200 s, d’un bloc : un verdict long garde tout le temps qui reste ; une deuxième tentative ne part qu’après un échec rapide */
    expect(envois[3]![1].maxRetries).toBe(1);
    expect(envois[3]![1].timeout).toBeGreaterThan(190_000);
    expect(envois[3]![1].timeout).toBeLessThanOrEqual(195_000);
    /* Avec une échéance, le signal arrête l’appel entier avant elle */
    for (const e of envois.slice(2)) expect(e[1].signal).toBeInstanceOf(AbortSignal);
    /* 100 s : une seule */
    expect(envois[4]![1].maxRetries).toBe(0);
    expect(envois[4]![1].timeout).toBeLessThanOrEqual(95_000);
  });

  it("plus le temps avant l’échéance : l’appel ne part pas (« delai »)", async () => {
    const envois = faux();
    await expect(avecEcheance(10_000, () => appeler(VERDICT, Format))).rejects.toMatchObject({ code: "delai" } satisfies Partial<ErreurTache>);
    expect(envois).toHaveLength(0);
  });

  it("le budget du jour atteint : rien ne part", async () => {
    vi.mocked(controlerBudget).mockRejectedValueOnce(new ErreurTache("budget"));
    const envois = faux();
    await expect(appeler(VERDICT, Format)).rejects.toMatchObject({ code: "budget" });
    expect(envois).toHaveLength(0);
  });

  it("passe au prestataire la requête et sa partie, avec les paramètres du SDK", async () => {
    const envois = faux(rend(message([texte('{"ok":true}')])));
    await appeler(VERDICT, Format, { partie: "plan" });
    expect(envois[0]![0]).toMatchObject({ requete: VERDICT, partie: "plan", params: { model: expect.any(String), messages: [{ role: "user" }] } });
  });

  it("le montage partagé : le socle seul en système, aucun format imposé, et la sortie lue même dans un bloc de code", async () => {
    const envois = faux(rend(message([texte('Voilà :\n```json\n{"ok":true}\n```')])), rend(message([texte('{"ok":true}')])));
    const partage: Requete = { ...VERDICT, partage: true };
    expect((await appeler(partage, Format)).sortie).toEqual({ ok: true });
    await appeler(VERDICT, Format);
    const [p, d] = envois.map((e) => e[0].params);
    /* Le même socle en tête des deux systèmes ; le montage d’origine y ajoute le prompt de la tâche */
    const [sp, sd] = [p!.system, d!.system].map((x) => (x as { text: string }[])[0]!.text) as [string, string];
    expect(sd.startsWith(sp)).toBe(true);
    expect(sd.length).toBeGreaterThan(sp.length);
    expect(p!.output_config).toEqual({ effort: "medium" });
    expect(d!.output_config).toMatchObject({ effort: "medium", format: { type: "json_schema" } });
  });

  it("les tâches du montage partagé relisent le socle du verdict : même système, modèle, réflexion et effort", async () => {
    const taches = ["04-verdict", "05-rapport", "06-vocal", "07-memoire"] as const;
    const envois = faux(...taches.map(() => rend(message([texte('{"ok":true}')]))));
    for (const tache of taches) await appeler({ tache, partage: true, blocs: [{ texte: "x" }] }, Format);
    const [v, ...autres] = envois.map((e) => e[0].params);
    /* Comparés par égalité (un booléen) : un échec n’affiche pas le socle dans les journaux de la CI, qui sont publics */
    for (const p of autres) for (const cle of ["model", "system", "thinking", "output_config"] as const) expect(JSON.stringify(p![cle]) === JSON.stringify(v![cle])).toBe(true);
  });

  it("une lecture d’avant l’import : son coût est noté avec l’empreinte de son envoi (la mesure des imports)", async () => {
    faux(rend(message([texte('{"ok":true}')])), rend(message([texte('{"ok":true}')])));
    await appeler({ tache: "01-captures", blocs: [{ texte: "les captures" }] }, Format, { etiquette: "captures_video", envoi: "empreinte-de-l-envoi" });
    await appeler(VERDICT, Format, { storyId: "histoire" });
    expect(vi.mocked(noterCout).mock.calls.map(([c]) => [c.tache, c.envoi ?? null])).toEqual([
      ["captures_video", "empreinte-de-l-envoi"],
      ["04-verdict", null],
    ]);
  });

  it("`auDebut` : appelé une fois, au premier événement de la réponse (pas avant), et l’appel passe en flux ; s’il plante, la réponse ne tombe pas", async () => {
    const vu: string[] = [];
    const envois = faux(async (_p, _o, { ecoute }) => {
      vu.push("envoyé");
      ecoute!.bloc("thinking");
      ecoute!.reflexion("hmm");
      ecoute!.texte('{"ok":true}');
      return message([texte('{"ok":true}')]);
    });
    const erreur = vi.spyOn(console, "error").mockImplementation(() => {});
    const auDebut = () => {
      vu.push("début");
      throw new Error("le signal plante");
    };
    expect((await appeler(VERDICT, Format, { auDebut })).sortie).toEqual({ ok: true });
    expect(vu).toEqual(["envoyé", "début"]);
    expect(envois[0]![2].flux).toBe(true);
    expect(erreur).toHaveBeenCalledTimes(1);
    erreur.mockRestore();
  });

  it("une lecture d’avant l’import (sans conv), sans compte ou d’un compte : réserve d’abord ce qu’elle peut coûter au plus (coutMaximal) au budget de qui la paie, puis le rend, réussie ou en échec ; une conv à un compte ne réserve rien", async () => {
    const lecture = { tache: "01-captures" as const, blocs: [{ texte: "les captures" }, { image: { media: "image/jpeg" as const, base64: "AA==" } }] };
    const envois = faux(rend(message([texte('{"ok":true}')])), async () => {
      throw new Anthropic.InternalServerError(500, undefined, "panne", new Headers());
    });
    vi.mocked(controlerBudget).mockResolvedValueOnce(null);
    await appeler(lecture, Format);
    expect(vi.mocked(reserver)).toHaveBeenCalledWith(null, coutMaximal(envois[0]![0].params) * 1e6);
    expect(reservation.rendue).toBe(1);
    /* Le compte connecté qui envoie ses captures : sa réservation à lui */
    await expect(appeler(lecture, Format, { compte: { id: "00000000-0000-4000-8000-000000000001", email: "lea@exemple.test" } })).rejects.toBeInstanceOf(
      Anthropic.InternalServerError,
    );
    expect(vi.mocked(reserver)).toHaveBeenLastCalledWith("payeur", expect.any(Number));
    expect(reservation.rendue).toBe(2);
    /* Le compte de la conv paie : rien à réserver ; une conv sans compte, la part sans compte */
    faux(rend(message([texte('{"ok":true}')])), rend(message([texte('{"ok":true}')])));
    await appeler(lecture, Format, { storyId: "histoire" });
    expect(vi.mocked(reserver)).toHaveBeenCalledTimes(2);
    vi.mocked(controlerBudget).mockResolvedValueOnce(null);
    await appeler(lecture, Format, { storyId: "brouillon" });
    expect(vi.mocked(reserver)).toHaveBeenLastCalledWith(null, expect.any(Number));
  });

  it("la réservation qui ne se rend pas (la base coupée) : la lecture, déjà payée, revient quand même, et le journal le dit", async () => {
    faux(rend(message([texte('{"ok":true}')])));
    vi.mocked(controlerBudget).mockResolvedValueOnce(null);
    vi.mocked(reserver).mockResolvedValueOnce({ rendre: () => Promise.reject(new Error("connexion coupée")) });
    const erreur = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await appeler({ tache: "01-captures", blocs: [{ texte: "les captures" }] }, Format)).sortie).toEqual({ ok: true });
    expect(erreur.mock.calls.map((c) => (JSON.parse(String(c[0])) as { evenement: string }).evenement)).toEqual(["réservation du budget de l’IA non rendue"]);
    erreur.mockRestore();
  });

  it("sans compte, la part du budget épuisée par la réservation : « budget », et rien ne part", async () => {
    vi.mocked(controlerBudget).mockResolvedValueOnce(null);
    vi.mocked(reserver).mockRejectedValueOnce(new ErreurTache("budget"));
    const envois = faux();
    await expect(appeler({ tache: "01-captures", blocs: [{ texte: "les captures" }] }, Format)).rejects.toMatchObject({ code: "budget" });
    expect(envois).toHaveLength(0);
  });

  it("ce qu’une demande peut coûter au plus : le système écrit en cache, chaque image à 1 600 jetons, un jeton pour trois caractères, la sortie jusqu’à son plafond", () => {
    const image = { type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data: "AA==" } };
    const p = {
      model: "claude-sonnet-5-5",
      max_tokens: 32_000,
      system: [{ type: "text" as const, text: "s".repeat(3000) }],
      messages: [{ role: "user" as const, content: [{ type: "text" as const, text: "t".repeat(300) }, image, image] }],
    };
    /* 1 000 jetons de système à 2,5 $, 100 + 3 200 d’entrée à 2 $, 32 000 de sortie à 10 $ (le million) */
    expect(coutMaximal(p)).toBeCloseTo((1000 * 2.5 + 3300 * 2 + 32_000 * 10) / 1e6, 9);
    expect(coutMaximal({ ...p, system: "s".repeat(3000), messages: [{ role: "user", content: "t".repeat(300) }] })).toBeCloseTo((1000 * 2.5 + 100 * 2 + 32_000 * 10) / 1e6, 9);
  });

  it("lit les captures avec Sonnet (une transcription), et le reste avec Opus", async () => {
    const envois = faux(rend(message([texte('{"ok":true}')])), rend(message([texte('{"ok":true}')])));
    await appeler({ tache: "01-captures", blocs: [{ texte: "les captures" }] }, Format);
    await appeler(VERDICT, Format);
    expect(envois.map((e) => e[0].params.model)).toEqual(["claude-sonnet-5-5", "claude-opus-5-5"]);
  });

  it("demande la réflexion résumée : par défaut, notre modèle l’envoie vide, et les jauges qui avancent sur sa longueur resteraient figées (IA-3)", async () => {
    const envois = faux(rend(message([texte('{"ok":true}')])));
    await appeler(VERDICT, Format);
    expect(envois[0]![0].params.thinking).toEqual({ type: "adaptive", display: "summarized" });
  });
});

/* ———— L’adaptateur du SDK, sur un faux `fetch` ———— */

const PARAMS: Demande["params"] = { model: "claude-opus-5-5", max_tokens: 100, messages: [{ role: "user", content: "la conv" }] };
const DEMANDE: Demande = { requete: VERDICT, partie: null, params: PARAMS };
const OPTIONS = { timeout: 5_000, maxRetries: 0 };
const MESSAGE_SDK = {
  id: "msg_1",
  type: "message",
  role: "assistant",
  model: "claude-opus-5-5",
  stop_reason: "end_turn",
  stop_sequence: null,
  usage: { input_tokens: 10, output_tokens: 5 },
};

/** Une réponse en flux, comme l’API l’écrit : un événement par bloc `event:` / `data:`. */
const flux = (...evenements: Record<string, unknown>[]) =>
  new Response(evenements.map((e) => `event: ${String(e.type)}\ndata: ${JSON.stringify(e)}\n\n`).join(""), {
    headers: { "content-type": "text/event-stream", "request-id": "req_flux" },
  });
const json = (corps: unknown, status = 200) => new Response(JSON.stringify(corps), { status, headers: { "content-type": "application/json", "request-id": "req_1" } });

/** Un client du SDK dont `fetch` rend, envoi après envoi, les réponses données ; et ce qu’il a reçu (corps, en-têtes). */
function clientSDK(...reponses: (() => Response)[]) {
  const recus: { corps: Record<string, unknown>; beta: string | null }[] = [];
  const client = new Anthropic({
    apiKey: "cle-fictive",
    maxRetries: 0,
    fetch: async (_url, init) => {
      recus.push({ corps: JSON.parse(String(init?.body)) as Record<string, unknown>, beta: new Headers(init?.headers).get("anthropic-beta") });
      return reponses[recus.length - 1]!();
    },
  });
  return { sdk: prestataireSDK(() => client), recus };
}

/** Un suivi qui note tout ce qu’il reçoit, dans l’ordre (l’usage : son modèle, ses jetons lus et écrits). */
function ecouteNotee() {
  const vu: string[] = [];
  const ecoute: Ecoute = {
    bloc: (t) => vu.push(`bloc ${t}`),
    reflexion: (d) => vu.push(`réflexion ${d}`),
    texte: (d) => vu.push(`texte ${d}`),
    usage: (u, m) => vu.push(`usage ${m ?? "-"} ${u.input_tokens ?? "?"}/${u.output_tokens ?? "?"}`),
  };
  return { ecoute, vu };
}

describe("prestataireSDK : le vrai client du SDK", () => {
  it("compte son délai à chaque tentative : un prestataire muet est attendu `timeout` par tentative, puis abandonné", async () => {
    const debuts: number[] = [];
    const client = new Anthropic({
      apiKey: "cle-fictive",
      fetch: (_url, init) =>
        new Promise<Response>((_, rejeter) => {
          debuts.push(Date.now());
          init?.signal?.addEventListener("abort", () => rejeter(init.signal?.reason ?? new Error("abort")));
        }),
    });
    const sdk = prestataireSDK(() => client);
    const debut = Date.now();
    await expect(sdk.envoyer(DEMANDE, { timeout: 50, maxRetries: 1 }, { flux: false, ecoute: null })).rejects.toBeInstanceOf(Anthropic.APIConnectionTimeoutError);
    expect(debuts).toHaveLength(2);
    /* Deux attentes de 50 ms et la pause du SDK entre elles (moins d’une seconde) : le délai ne couvre pas tout l’appel */
    expect(Date.now() - debut).toBeGreaterThanOrEqual(100);
    expect(Date.now() - debut).toBeLessThan(3_000);
  });

  it("d’un bloc : une seule requête, sans flux, et le message rendu tel quel", async () => {
    const { sdk, recus } = clientSDK(() => json({ ...MESSAGE_SDK, content: [{ type: "text", text: '{"ok":true}', citations: null }] }));
    const m = await sdk.envoyer(DEMANDE, OPTIONS, { flux: false, ecoute: null });
    expect(m.content).toEqual([{ type: "text", text: '{"ok":true}', citations: null }]);
    expect(m._request_id).toBe("req_1");
    expect(recus[0]!.corps.stream).toBeUndefined();
  });

  it("en flux : chaque bloc qui commence, la réflexion et le texte arrivent au suivi, repli compris ; puis le message entier", async () => {
    const { sdk, recus } = clientSDK(() =>
      flux(
        { type: "message_start", message: { ...MESSAGE_SDK, content: [], stop_reason: null } },
        { type: "content_block_start", index: 0, content_block: { type: "thinking", thinking: "", signature: "" } },
        { type: "content_block_delta", index: 0, delta: { type: "thinking_delta", thinking: "hmm" } },
        { type: "content_block_stop", index: 0 },
        { type: "content_block_start", index: 1, content_block: { type: "fallback", from: { model: "premier" }, to: { model: "second" }, trigger: { category: "cyber" } } },
        { type: "content_block_stop", index: 1 },
        { type: "content_block_start", index: 2, content_block: { type: "text", text: "", citations: null } },
        { type: "content_block_delta", index: 2, delta: { type: "text_delta", text: '{"ok":' } },
        { type: "content_block_delta", index: 2, delta: { type: "text_delta", text: "true}" } },
        { type: "content_block_stop", index: 2 },
        { type: "message_delta", delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 5 } },
        { type: "message_stop" },
      ),
    );
    const { ecoute, vu } = ecouteNotee();
    const m = await sdk.envoyer(DEMANDE, OPTIONS, { flux: true, ecoute });
    expect(recus[0]!.corps.stream).toBe(true);
    expect(vu).toEqual(["usage claude-opus-5-5 10/5", "bloc thinking", "réflexion hmm", "bloc fallback", "bloc text", 'texte {"ok":', "texte true}", "usage - ?/5"]);
    expect(m.content.map((b) => b.type)).toEqual(["thinking", "fallback", "text"]);
    expect(m.content.at(-1)).toMatchObject({ type: "text", text: '{"ok":true}' });
    expect(m.stop_reason).toBe("end_turn");
  });

  it("en flux, avec le vrai format de sortie : un refus en cours d’écriture, un repli, une sortie coupée arrivent jusqu’à la lecture, jamais en erreur du SDK", async () => {
    /* La mémoire du 13 octobre : le SDK lisait lui-même la sortie en flux, et levait « Error » sur un texte inachevé */
    const debut = { type: "message_start", message: { ...MESSAGE_SDK, content: [], stop_reason: null } };
    const bloc = (index: number, t: string) => [
      { type: "content_block_start", index, content_block: { type: "text", text: "", citations: null } },
      { type: "content_block_delta", index, delta: { type: "text_delta", text: t } },
      { type: "content_block_stop", index },
    ];
    const repliEnFlux = [
      { type: "content_block_start", index: 1, content_block: { type: "fallback", from: { model: "premier" }, to: { model: "second" }, trigger: { category: "cyber" } } },
      { type: "content_block_stop", index: 1 },
    ];
    const fin = (stop: string) => [{ type: "message_delta", delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 5 } }, { type: "message_stop" }];
    const { sdk, recus } = clientSDK(
      () => flux(debut, ...bloc(0, '{"ok":'), ...fin("refusal")),
      () => flux(debut, ...bloc(0, '{"ok":'), ...repliEnFlux, ...bloc(2, '{"ok":true}'), ...fin("end_turn")),
      () => flux(debut, ...bloc(0, '{"ok":tr'), ...fin("max_tokens")),
    );
    definirFournisseur(sdk);
    const memoire: Requete = { tache: "07-memoire", blocs: [{ texte: "la conv" }] };
    expect(await appeler(memoire, Format, { storyId: "histoire" })).toMatchObject({ sortie: null, refus: true });
    expect((await appeler(memoire, Format, { storyId: "histoire" })).sortie).toEqual({ ok: true });
    expect(await appeler(memoire, Format, { storyId: "histoire" })).toMatchObject({ sortie: null, refus: false, stop: "max_tokens" });
    /* Le format de sortie part quand même : le schéma JSON du schéma zod */
    expect(recus.map((r) => r.corps.stream)).toEqual([true, true, true]);
    expect(recus[0]!.corps.output_config).toMatchObject({ format: { type: "json_schema", schema: expect.objectContaining({ type: "object" }) } });
  });

  it("demande le repli du prestataire ; s’il le refuse, renvoie sans lui, et ne le redemande plus", async () => {
    const ok = () => json({ ...MESSAGE_SDK, content: [{ type: "text", text: '{"ok":true}', citations: null }] });
    const { sdk, recus } = clientSDK(() => json({ type: "error", error: { type: "invalid_request_error", message: "fallbacks: unknown option" } }, 400), ok, ok);
    expect((await sdk.envoyer(DEMANDE, OPTIONS, { flux: false, ecoute: null })).content).toHaveLength(1);
    await sdk.envoyer(DEMANDE, OPTIONS, { flux: false, ecoute: null });
    expect(recus.map((r) => [r.corps.fallbacks ?? null, r.beta?.includes("server-side-fallback") ?? false])).toEqual([
      ["default", true],
      [null, false],
      [null, false],
    ]);
    expect(journal).toHaveBeenCalledWith("repli refusé par l’API : on s’en passe", { tache: "04-verdict" }, "alerte");
  });

  it("une autre requête refusée remonte telle quelle, et le repli reste demandé", async () => {
    const { sdk, recus } = clientSDK(
      () => json({ type: "error", error: { type: "invalid_request_error", message: "max_tokens: trop grand" } }, 400),
      () => json({ ...MESSAGE_SDK, content: [] }),
    );
    await expect(sdk.envoyer(DEMANDE, OPTIONS, { flux: false, ecoute: null })).rejects.toBeInstanceOf(Anthropic.BadRequestError);
    await sdk.envoyer(DEMANDE, OPTIONS, { flux: false, ecoute: null });
    expect(recus.map((r) => r.corps.fallbacks)).toEqual(["default", "default"]);
  });
});
