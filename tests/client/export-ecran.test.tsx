import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ExportScreen } from "@/app/importer/export/ExportScreen";
import { CASE_IMPORT, texteCaseImport } from "@/contenu/consentements";
import { uploadExport } from "@/services/api";
import { readJourney, resetJourney, setJourney } from "@/state/journey";
import { ErreurApi } from "@/types/erreurs-api";
import { HISTOIRE } from "../aide/rapport-exemple";

/*
 * L’écran de l’export (src/app/importer/export/ExportScreen.tsx) : l’accord de l’import, sans case (la ligne juste
 * au-dessus du bouton, le geste du bouton le donne ; refusé par le serveur, plus rien ne part), et la vidéo de l’export
 * (VIDEOS_EXPORT, src/contenu/parcours.ts) : sans vidéo, ni bouton ni feuille ; avec, la feuille la joue. L’envoi est
 * simulé, et les adresses des vidéos aussi.
 */
const routeur = { push: vi.fn(), replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => routeur, usePathname: () => "/importer/export", useSearchParams: () => new URLSearchParams() }));
vi.mock("@/services/api", async (vrai) => ({ ...(await vrai<typeof import("@/services/api")>()), uploadExport: vi.fn(), prechargerExport: vi.fn() }));
/** Les vidéos de l’export, par appli : null comme aujourd’hui, sauf quand un cas en pose une. */
const videos = vi.hoisted(() => ({ whatsapp: null as string | null, instagram: null as string | null }));
vi.mock("@/contenu/parcours", async (vrai) => ({ ...(await vrai<typeof import("@/contenu/parcours")>()), VIDEOS_EXPORT: videos }));
const envoi = vi.mocked(uploadExport);

beforeEach(() => {
  for (const f of Object.values(routeur)) f.mockReset();
  envoi.mockReset();
  const source = { id: "s1", app: "whatsapp", mode: "export", fileName: "_chat.txt", label: "WhatsApp", period: "", messageCount: 2 } as const;
  envoi.mockResolvedValue({ source, story: { ...HISTOIRE, sources: [source] } });
  videos.whatsapp = null;
  videos.instagram = null;
});

/** Le fichier qui arrive du choix du système (l’entrée cachée de l’écran). */
const fichierChoisi = () =>
  act(async () => {
    fireEvent.change(screen.getByLabelText("Fichier de la conversation exportée"), { target: { files: [new File(["x"], "_chat.txt", { type: "text/plain" })] } });
  });
const bouton = () => screen.getByRole("button", { name: "Choisir le fichier enregistré" });

describe("l’écran de l’export et l’accord de l’import", () => {
  it("aucune case : la ligne de l’accord juste au-dessus du bouton, qui choisit le fichier ; il part avec la version de l’accord", async () => {
    render(<ExportScreen initialApp="whatsapp" />);
    expect(screen.queryByRole("checkbox")).toBeNull();
    const ligne = screen.getByText((_, el) => el?.tagName === "P" && el.textContent === texteCaseImport());
    expect(ligne.nextElementSibling).toBe(bouton());
    expect(screen.getByRole("link", { name: CASE_IMPORT.lien }).getAttribute("href")).toBe("/conditions");
    fireEvent.click(bouton());
    await fichierChoisi();
    expect(envoi).toHaveBeenCalledTimes(1);
    expect(envoi.mock.calls[0]?.[1]).toBe(CASE_IMPORT.version);
    expect(routeur.push).toHaveBeenCalledWith("/importer/ok");
  });

  it("refusé par le serveur (une version périmée) : la ligne laisse place au message, et plus rien ne part avant la page rechargée", async () => {
    envoi.mockRejectedValueOnce(new ErreurApi("consentement", 422));
    render(<ExportScreen initialApp="whatsapp" />);
    await fichierChoisi();
    expect(screen.getByRole("alert").textContent).toContain(CASE_IMPORT.perimee);
    envoi.mockClear();
    fireEvent.click(bouton());
    await fichierChoisi();
    expect(envoi).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: CASE_IMPORT.recharger }));
  });
});

describe("une nouvelle conv redemande « qui est toi »", () => {
  it("après un mauvais fichier et le retour arrière : le « c’est moi » de la conv d’avant ne reste pas coché sur la nouvelle", async () => {
    /* La conv d’avant : « Qui es-tu ? » rempli en entier, toi en « p1 » */
    setJourney({ exportFileName: "ami.txt", me: "p1", pronom: "il", guess: "parle", goal: "comprendre" });
    try {
      render(<ExportScreen initialApp="whatsapp" />);
      fireEvent.click(bouton());
      await fichierChoisi();
      expect(routeur.push).toHaveBeenCalledWith("/importer/ok");
      /* Les « p0 »/« p1 » de la nouvelle conv ne sont pas ceux d’avant : « Continuer » attendra qu’on se choisisse */
      expect(readJourney()).toMatchObject({ exportFileName: "_chat.txt", me: null, pronom: "il", guess: "parle", goal: "comprendre" });
    } finally {
      resetJourney();
    }
  });
});

describe("le retour dans l’appli de Meta (etapeDuRetour)", () => {
  const FACEBOOK = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/470.0.0.40.94;]";
  /** Les étapes de la frise de l’export (pas celles du parcours, en haut de l’écran), dans l’ordre. */
  const etapes = () => [...screen.getByText("Ouvre votre conv").closest("ol")!.children].map((li) => li.textContent);
  /** Rend l’écran dans le navigateur d’`ua`, puis remet celui du DOM simulé, même si le cas échoue. */
  const dans = (ua: string, rendre: () => void) => {
    const espion = vi.spyOn(navigator, "userAgent", "get").mockReturnValue(ua);
    try {
      rendre();
    } finally {
      espion.mockRestore();
    }
  };

  it("dans Facebook, l’export WhatsApp finit par le retour dans Facebook, jamais vers Safari", () => {
    dans(FACEBOOK, () => {
      render(<ExportScreen initialApp="whatsapp" />);
      const liste = etapes();
      expect(liste).toHaveLength(5);
      expect(liste.at(-1)).toBe("5Reviens dans Facebook\u00a0: cette page reste ouverte, puis touche «\u00a0Choisir le fichier enregistré\u00a0»");
      expect(liste.join(" ")).not.toMatch(/Safari|Chrome/);
    });
  });

  it("ni dans un vrai navigateur, ni pour Instagram (son fichier met des heures), ni en mode tournage", () => {
    dans("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1", () => {
      render(<ExportScreen initialApp="whatsapp" />);
      expect(etapes()).toHaveLength(4);
    });
    cleanup();
    dans(FACEBOOK, () => {
      render(<ExportScreen initialApp="instagram" />);
      expect(document.body.textContent).not.toContain("Reviens dans");
    });
    cleanup();
    dans(FACEBOOK, () => {
      render(<ExportScreen initialApp="whatsapp" tournage />);
      expect(etapes()).toHaveLength(4);
    });
  });
});

describe("l’attente d’Instagram, et les captures en attendant", () => {
  /** Le lien vers les captures, nommé par tout son texte (l’attente, puis l’invitation). */
  const lien = () => screen.queryByRole("link", { name: /quelques minutes à quelques heures/ });

  it("sur Instagram : l’attente dite, et le lien vers ses captures ; en ajout, il garde l’ajout", () => {
    render(<ExportScreen initialApp="instagram" />);
    expect(lien()?.textContent).toBe("Instagram met de quelques minutes à quelques heures à préparer ton fichierPas envie d’attendre\u00a0? Commence avec des captures.");
    expect(lien()?.getAttribute("href")).toBe("/importer/captures?app=instagram");
    cleanup();
    render(<ExportScreen initialApp="instagram" ajout />);
    expect(lien()?.getAttribute("href")).toBe("/importer/captures?app=instagram&mode=ajout");
  });

  it("ni sur WhatsApp (son fichier arrive tout de suite), ni en mode tournage", () => {
    render(<ExportScreen initialApp="whatsapp" />);
    expect(lien()).toBeNull();
    cleanup();
    render(<ExportScreen initialApp="instagram" tournage />);
    expect(lien()).toBeNull();
  });
});

describe("la vidéo de l’export", () => {
  it("sans vidéo (aujourd’hui) : ni le bouton « Voir la vidéo », ni sa feuille", () => {
    render(<ExportScreen initialApp="whatsapp" />);
    expect(screen.queryByRole("button", { name: /Voir la vidéo/ })).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.querySelector("video")).toBeNull();
  });

  it("avec une vidéo pour cette appli : le bouton ouvre la feuille, qui la joue (contrôles, muette au départ, dans la page)", () => {
    videos.whatsapp = "/videos/export-whatsapp.mp4";
    render(<ExportScreen initialApp="whatsapp" />);
    fireEvent.click(screen.getByRole("button", { name: /Voir la vidéo/ }));
    const video = screen.getByRole("dialog").querySelector("video")!;
    expect(video.getAttribute("src")).toBe("/videos/export-whatsapp.mp4");
    expect(video.hasAttribute("controls")).toBe(true);
    expect(video.muted).toBe(true);
    expect(video.hasAttribute("playsinline")).toBe(true);
    expect(video.autoplay).toBe(true);
    expect(video.getAttribute("poster")).toBe("/videos/export-whatsapp.jpg");
  });

  it("une vidéo pour une autre appli seulement : pas de bouton sur celle-ci", () => {
    videos.instagram = "/videos/export-instagram.mp4";
    render(<ExportScreen initialApp="whatsapp" />);
    expect(screen.queryByRole("button", { name: /Voir la vidéo/ })).toBeNull();
  });
});
