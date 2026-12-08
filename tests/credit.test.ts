import Anthropic from "@anthropic-ai/sdk";
import { and, eq, inArray } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/* Le relais de la chaîne (src/server/relais.ts) : chaque passage de main noté, sans appel réseau */
const relais = vi.hoisted(() => [] as [string, number][]);
vi.mock("@/server/relais", () => ({ RELAIS_MAX: 5, passerLaMain: async (histoire: string, rang: number) => (relais.push([histoire, rang]), true) }));

import { empreinte } from "@/server/chiffrement";
import { db, schema } from "@/server/db";
import { executerChaine, reprendreLesChainesEnPlan } from "@/server/pipeline";
import { etatDesTaches, planifier } from "@/server/taches";
import { avecFactice, compteDeTest, convPrete, debloquerLaConv } from "./aide/fixtures";

/*
 * Plus de crédit chez le prestataire d’IA (src/server/ia/credit.ts) : l’étape s’arrête sur « credit » sans user son
 * essai, l’équipe est prévenue une fois par heure, et le passage des 5 minutes la reprend (reprendreApresLeCredit,
 * src/server/pipeline.ts) : une seule pour sonder tant que le crédit manque, toutes une fois revenu. Du 6 au 8 décembre
 * 2026, trois lectures payées étaient restées en échec deux jours, jusqu’à une relance à la main.
 */

/** Le refus du prestataire au solde épuisé, tel qu’il est arrivé le 6 décembre 2026 : une 400 sans code, que seul son message distingue. */
const soldeEpuise = (): never => {
  throw Anthropic.APIError.generate(
    400,
    {
      type: "error",
      error: { type: "invalid_request_error", message: "Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits." },
    },
    undefined,
    new Headers(),
  );
};

/* En local (sans RESEND_API_KEY), une alerte qui part s’écrit dans la console (src/server/alertes.ts) */
const SUJET = "plus de crédit pour l’IA";
const CLES = ["ia:credit:alerte", "alertes", `alertes:sujet:${SUJET}`, "alertes:sujet:verdict en échec"].map((c) => empreinte(`limite:${c}`));
let lignes: string[] = [];
const envoyees = (sujet: string) => lignes.filter((l) => l.includes(`BLUSH · ${sujet}\n`)).length;

/* Les étapes que chaque test arrête sur « credit » : remises à « fini » à la fin, même s’il échoue, pour ne pas sonder à la place d’un autre */
let convs: string[] = [];
beforeEach(async () => {
  await db().delete(schema.rateLimits).where(inArray(schema.rateLimits.key, CLES));
  lignes = [];
  vi.spyOn(console, "log").mockImplementation((l: unknown) => void lignes.push(String(l)));
  convs = [];
  relais.length = 0;
});
afterEach(async () => {
  vi.restoreAllMocks();
  if (convs.length)
    await db()
      .update(schema.tasks)
      .set({ status: "fini", error: null })
      .where(and(inArray(schema.tasks.storyId, convs), eq(schema.tasks.error, "credit")));
});

/** Une conv payée (son rapport débloqué), « Qui es-tu ? » rempli, son verdict planifié (pas lancé). */
async function payee(prefixe: string, fichier = "01-a-deux-doigts.txt"): Promise<string> {
  const { id } = await convPrete(await compteDeTest(prefixe), fichier);
  await debloquerLaConv(id);
  await planifier(id, "verdict");
  convs.push(id);
  return id;
}

/** L’étape de cette conv arrêtée faute de crédit, il y a `minutes` minutes. */
const arreteeIlYA = (id: string, minutes: number) =>
  db()
    .update(schema.tasks)
    .set({ status: "echec", error: "credit", attempts: 1, updatedAt: new Date(Date.now() - minutes * 60_000) })
    .where(eq(schema.tasks.storyId, id));

const reprises = () => relais.map(([h]) => h);

describe("plus de crédit pour l’IA", () => {
  it("arrête le verdict sans user son essai ni planifier la suite, et prévient l’équipe une fois (pas d’alerte « verdict en échec »)", async () => {
    const [a, b] = [await payee("credit-arret-a"), await payee("credit-arret-b", "04-ghosting.txt")];
    await avecFactice(soldeEpuise, async () => {
      await executerChaine(a);
      await executerChaine(b);
    });
    for (const id of [a, b]) {
      const taches = await etatDesTaches(id, ["verdict", "rapport_plan"]);
      expect(taches.verdict).toMatchObject({ status: "echec", error: "credit", attempts: 0 });
      expect(taches.rapport_plan).toBeUndefined();
    }
    expect(envoyees(SUJET)).toBe(1);
    expect(envoyees("verdict en échec")).toBe(0);
  });

  it("le passage des 5 minutes : une étape pour sonder tant que le crédit manque, toutes une fois revenu, rien au-delà d’une semaine", async () => {
    const [recente, ancienne, autre, perimee] = [await payee("credit-recente"), await payee("credit-ancienne"), await payee("credit-autre"), await payee("credit-perimee")];
    await arreteeIlYA(recente, 2);
    await arreteeIlYA(ancienne, 30);
    await arreteeIlYA(autre, 40);
    await arreteeIlYA(perimee, 8 * 24 * 60);
    /* Une étape arrêtée il y a 2 minutes : le crédit manque sans doute encore, seule la plus récente repart */
    await reprendreLesChainesEnPlan();
    expect(reprises()).toContain(recente);
    expect(reprises()).not.toContain(ancienne);
    expect(reprises()).not.toContain(autre);
    expect((await etatDesTaches(recente, ["verdict"])).verdict).toMatchObject({ status: "attente", error: null, attempts: 1 });
    expect((await etatDesTaches(ancienne, ["verdict"])).verdict).toMatchObject({ status: "echec", error: "credit" });
    /* La sonde n’a pas échoué : plus rien d’arrêté depuis 10 minutes, les autres repartent, avec les essais qu’elles avaient */
    relais.length = 0;
    await reprendreLesChainesEnPlan();
    expect(reprises()).toEqual(expect.arrayContaining([ancienne, autre]));
    expect(reprises()).not.toContain(perimee);
    for (const id of [ancienne, autre]) expect((await etatDesTaches(id, ["verdict"])).verdict).toMatchObject({ status: "attente", error: null, attempts: 1 });
    expect((await etatDesTaches(perimee, ["verdict"])).verdict).toMatchObject({ status: "echec", error: "credit" });
  });
});
