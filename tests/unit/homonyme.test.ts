import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PiedDePage } from "@/components/landing/PiedDePage";
import { PAS_BLUSH_DE_LUKA, PAS_BLUSH_DE_LUKA_COURT } from "@/contenu/homonyme";
import { PHRASE_D_IDENTITE } from "@/contenu/identite";
import { donneesDuSite } from "@/lib/donnees-structurees";
import { URL_SITE } from "@/server/env";

/*
 * « askblush n’a aucun lien avec Blush de Luka » (src/contenu/homonyme.ts) : la phrase qui départage BLUSH de l’appli de
 * simulation de rencontres qui porte presque son nom, validée le 14 décembre 2026 (relevé GEO, questions 10 et 15).
 * Ses deux versions, puis chaque endroit où le site la dit : /llms.txt, les données structurées de la landing et le
 * pied de la landing. /a-propos la dit aussi : son test est dans tests/unit/pages-de-confiance.test.ts.
 */

/* La police des bulles (next/font) ne se charge que dans la compilation de Next ; le logo du pied lit la route */
vi.mock("@/lib/fonts", () => ({ figtree: { variable: "" } }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  usePathname: () => "/",
}));

describe("la phrase « pas Blush de Luka »", () => {
  it("ses deux versions : « askblush » en entier, l’éditeur nommé, « Blush » entre guillemets (insécables comprises), sans nom d’IA", () => {
    expect(PAS_BLUSH_DE_LUKA).toMatch(/^askblush \(BLUSH\) n’a aucun lien avec «\sBlush\s», l’appli de simulation de rencontres de Luka\.$/u);
    expect(PAS_BLUSH_DE_LUKA_COURT).toMatch(/^askblush n’a aucun lien avec l’appli de simulation de rencontres «\sBlush\s» de Luka\.$/u);
    for (const phrase of [PAS_BLUSH_DE_LUKA, PAS_BLUSH_DE_LUKA_COURT]) {
      expect(phrase).not.toMatch(/(?<![\p{L}])(IA|AI|Claude|Anthropic|ElevenLabs|Mistral|OpenAI|GPT)(?![\p{L}])/u);
      /* Elle ne répète pas la phrase de BLUSH, qu’elle suit sur /a-propos et /llms.txt */
      expect(phrase).not.toContain(PHRASE_D_IDENTITE);
    }
  });

  it("/llms.txt : la phrase entière, une seule fois, sous la phrase de BLUSH et avant ses pages", async () => {
    const { GET } = await import("@/app/llms.txt/route");
    const t = await GET().text();
    expect(t.split(PAS_BLUSH_DE_LUKA)).toHaveLength(2);
    expect(t.indexOf(PAS_BLUSH_DE_LUKA)).toBeGreaterThan(t.indexOf(PHRASE_D_IDENTITE));
    expect(t.indexOf(PAS_BLUSH_DE_LUKA)).toBeLessThan(t.indexOf("## Pages"));
  });

  it("les données structurées de la landing : l’appli dit ce qu’elle n’est pas, en version courte, à côté de sa phrase", () => {
    const appli = donneesDuSite(URL_SITE, "9.90")["@graph"].find((n) => n["@type"] === "WebApplication");
    expect(appli).toMatchObject({ description: PHRASE_D_IDENTITE, disambiguatingDescription: PAS_BLUSH_DE_LUKA_COURT });
  });

  it("le pied de la landing : la version courte, une fois, pour qui arrive comme pour qui revient", () => {
    for (const retour of [null, { sansConv: true } as const]) {
      const html = renderToStaticMarkup(createElement(PiedDePage, { retour }));
      expect(html.split(PAS_BLUSH_DE_LUKA_COURT), String(retour)).toHaveLength(2);
    }
  });
});
