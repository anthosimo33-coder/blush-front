import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Questions } from "@/components/landing/Questions";
import { CONV_ENTIERE } from "@/contenu/conversation-entiere";
import { FICHE_ASSISTANTS, PAGE_CONV_ENTIERE } from "@/contenu/fiche-assistants";
import { CATALOGUE, prixDe } from "@/contenu/offres";
import { CHEMIN_CONV_ENTIERE, GUIDES_EXPORT, QUESTIONS_ACCUEIL, QUESTIONS_CONV_ENTIERE } from "@/contenu/questions-frequentes";
import { donneesDuSite, donneesDUnePageProduit } from "@/lib/donnees-structurees";
import { pagesPubliques } from "@/lib/referencement";
import { URL_SITE } from "@/server/env";

/*
 * Ce que BLUSH dit de lui aux assistants (16 décembre 2026) : la fiche de
 * /llms.txt (src/contenu/fiche-assistants.ts), les questions de la landing et de /conversation-entiere
 * (src/contenu/questions-frequentes.ts), et leurs données structurées (FAQPage). Les prix suivent le catalogue, aucun
 * texte ne dit « IA » ni ne nomme un prestataire, et chaque lien mène à une page publique.
 */

/* La police des bulles (next/font) ne se charge que dans la compilation de Next */
vi.mock("@/lib/fonts", () => ({ figtree: { variable: "" } }));

/** Un nom d’IA ou de prestataire, ou « IA » seul : jamais dans un texte de BLUSH (AGENTS.md). */
const NOM_D_IA = /(?<![\p{L}])(IA|AI|Claude|Anthropic|ElevenLabs|Mistral|OpenAI|GPT|ChatGPT)(?![\p{L}])/u;
/** Ce que la marque n’écrit jamais : « situationship », un verdict « gratuit », l’enregistrement d’écran retiré de l’import. */
const INTERDITS = /situationship|verdict gratuit|enregistrement d’écran|filme ton écran/iu;

/** Tous les nouveaux textes : la fiche, les questions et leurs liens, la page de l’export. */
const TEXTES = [
  ...FICHE_ASSISTANTS.flatMap((p) => [p.titre, ...p.lignes]),
  ...[...QUESTIONS_ACCUEIL, ...QUESTIONS_CONV_ENTIERE].flatMap(({ q, r, liens }) => [q, r, ...(liens ?? []).map((l) => l.label)]),
  PAGE_CONV_ENTIERE.phrase,
  JSON.stringify(CONV_ENTIERE),
];

describe("ce que BLUSH dit de lui aux assistants", () => {
  it("aucun texte ne dit « IA » ni ne nomme un prestataire, ni rien de ce que la marque n’écrit pas", () => {
    for (const t of TEXTES) {
      expect(t).not.toMatch(NOM_D_IA);
      expect(t).not.toMatch(INTERDITS);
    }
  });

  it("chaque question finit par un point d’interrogation précédé d’une insécable, et chaque lien mène à une page publique", () => {
    const publiques = new Set(pagesPubliques().map((p) => p.chemin));
    for (const { q, liens } of [...QUESTIONS_ACCUEIL, ...QUESTIONS_CONV_ENTIERE]) {
      expect(q, q).toMatch(/\u00a0\?$/);
      for (const l of liens ?? []) expect(publiques.has(l.href as never), l.href).toBe(true);
    }
    for (const g of GUIDES_EXPORT) expect(publiques.has(g.href as never), g.href).toBe(true);
    expect(publiques.has(CHEMIN_CONV_ENTIERE)).toBe(true);
  });

  it("les prix de la fiche et des questions sont ceux du catalogue, avec les réponses du chat de chaque offre", () => {
    const tout = TEXTES.join("\n");
    for (const offre of ["rapport", "premium", "pack10", "pack25", "pack60"] as const) expect(tout, offre).toContain(prixDe(offre));
    const prix = QUESTIONS_ACCUEIL.find((x) => x.q.startsWith("Combien"))!.r;
    expect(prix).toContain(`${prixDe("rapport")} le rapport`);
    expect(prix).toContain(`${CATALOGUE.rapport.bulles}\u00a0réponses de BLUSH`);
    expect(prix).toContain(`${prixDe("premium")} avec Premium et ${CATALOGUE.premium.bulles}\u00a0réponses`);
    expect(prix).toMatch(/sans abonnement\.$/);
  });

  it("/llms.txt : la phrase de BLUSH, puis sa fiche et ses questions, avant ses pages, dont celle de l’export avec sa phrase", async () => {
    const { GET } = await import("@/app/llms.txt/route");
    const t = await GET().text();
    const pages = t.indexOf("## Pages");
    for (const { titre, lignes } of FICHE_ASSISTANTS) {
      expect(t.indexOf(`## ${titre}`), titre).toBeGreaterThan(0);
      expect(t.indexOf(`## ${titre}`), titre).toBeLessThan(pages);
      for (const l of lignes) expect(t).toContain(`- ${l}`);
    }
    for (const { q, r } of QUESTIONS_ACCUEIL) expect(t).toContain(`### ${q}\n\n${r}`);
    expect(t).toContain(`(${URL_SITE}${CHEMIN_CONV_ENTIERE}): ${PAGE_CONV_ENTIERE.phrase}`);
  });

  it("les données structurées : la landing et la page de l’export donnent leurs questions telles qu’elles les affichent", () => {
    const faqDe = (graphe: readonly object[]) =>
      graphe.find((n) => (n as { "@type": string })["@type"] === "FAQPage") as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] } | undefined;
    const enPaires = (faq: ReturnType<typeof faqDe>) => faq?.mainEntity.map((m) => [m.name, m.acceptedAnswer.text]);
    expect(enPaires(faqDe(donneesDuSite(URL_SITE, "11.90", QUESTIONS_ACCUEIL)["@graph"]))).toEqual(QUESTIONS_ACCUEIL.map(({ q, r }) => [q, r]));
    /* Sans questions, pas de FAQPage : l’appli reste le 3e nœud */
    expect(faqDe(donneesDuSite(URL_SITE, "11.90")["@graph"])).toBeUndefined();
    const page = donneesDUnePageProduit(
      { chemin: CHEMIN_CONV_ENTIERE, nom: CONV_ENTIERE.titreMoteurs, description: CONV_ENTIERE.description, questions: QUESTIONS_CONV_ENTIERE },
      URL_SITE,
    )["@graph"];
    expect(enPaires(faqDe(page))).toEqual(QUESTIONS_CONV_ENTIERE.map(({ q, r }) => [q, r]));
    expect(page).toContainEqual(expect.objectContaining({ "@type": "WebPage", "@id": `${URL_SITE}${CHEMIN_CONV_ENTIERE}`, description: CONV_ENTIERE.description }));
  });

  it("la section des questions : chaque question et sa réponse dans la page, volets fermés compris, la première ouverte", () => {
    const html = renderToStaticMarkup(createElement(Questions, { id: "q", titre: "Avant d’importer ta conv", questions: QUESTIONS_ACCUEIL }));
    /* renderToStaticMarkup échappe l’apostrophe droite, pas la courbe : les textes se retrouvent tels quels */
    for (const { q, r } of QUESTIONS_ACCUEIL) {
      expect(html).toContain(q);
      expect(html).toContain(r);
    }
    expect(html.match(/<details/g)).toHaveLength(QUESTIONS_ACCUEIL.length);
    expect(html.match(/<details[^>]* open=""/g)).toHaveLength(1);
  });
});
