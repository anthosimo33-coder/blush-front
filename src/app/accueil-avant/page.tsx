import type { Metadata } from "next";
import { Landing } from "@/components/landing/Landing";

export const metadata: Metadata = {
  title: { absolute: "BLUSH · L’accueil d’avant" },
  robots: { index: false, follow: false },
};

/*
 * L’accueil d’avant le 12 décembre 2026 : la même landing que /, avec son héros d’avant (« Tu relis votre conv à 2 h du
 * mat ? », Hero.tsx) à la place du haut proposé pour les pubs Meta (HautChat.tsx). Gardée le temps de choisir, pour
 * comparer les deux pages côte à côte ; écartée des moteurs (robots.txt, CHEMINS_PRIVES, et ici). À retirer une fois le
 * haut choisi. Statique, comme /.
 */
export default function Page() {
  return <Landing haut="avant" />;
}
