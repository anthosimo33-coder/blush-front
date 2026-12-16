import { NBSP } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { ChiffresDePub, Pilotage as Chiffres } from "@/server/stats";
import { euros, nombre, PERSONNES_D_UN_TAUX, pluriel, pourcent, tauxLisible } from "./calculs";
import { Barre, Bloc } from "./morceaux";

/*
 * Les pubs Meta (/admin, rubrique « D’où ils viennent ») : les visites venues de Facebook par campagne et par pub (les
 * noms que portent les liens des pubs : utm_campaign, utm_content), combien importent et voient le paywall, et les
 * ventes réelles que chaque pub a amenées (la visite de chaque achat, figée à sa commande : src/server/visites.ts,
 * visiteDeLaCommande), même celles que Meta ne voit pas (sans l’accord du bandeau) ou que le canal du compte range
 * ailleurs (un compte d’avant le suivi revenu par une pub).
 */

/** Ce qui s’écrit à la place du nom d’une campagne ou d’une pub que la visite n’avait pas. */
const SANS_NOM = "Sans nom de pub";

export function PubsMeta({ p }: { p: Chiffres }) {
  const { campagnes, total } = p.pubs;
  const nommees = campagnes.flatMap((c) => c.pubs.filter((x) => c.campagne !== null || x.pub !== null));
  const maxVisiteurs = Math.max(1, ...campagnes.map((c) => c.visiteurs));
  return (
    <Bloc
      id="pubs"
      titre="Pubs Meta"
      sous="Les ventes réelles, par la visite qui les a amenées"
      aide={{ cle: "pubs", valeur: pluriel(total.acheteurs, "acheteur"), contexte: "venus d’une visite Facebook" }}
    >
      {campagnes.length ? (
        <>
          <div role="region" aria-label="Les pubs Meta, à faire défiler" tabIndex={0} className="-mx-2 mt-[18px] overflow-x-auto px-2">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <caption className="sr-only">Les visites venues de Facebook et leurs ventes, par campagne puis par pub, classées par chiffre d’affaires</caption>
              <thead>
                <tr className="text-micro font-black uppercase tracking-[0.06em] text-grey">
                  <th scope="col" className="pb-2.5 font-black">
                    Campagne · pub
                  </th>
                  <th scope="col" className="w-[20%] pb-2.5 pr-3 font-black">
                    Visiteurs
                  </th>
                  <th scope="col" className="pb-2.5 pr-3 text-right font-black">
                    Importent
                  </th>
                  <th scope="col" className="pb-2.5 pr-3 text-right font-black">
                    Paywall
                  </th>
                  <th scope="col" className="pb-2.5 pr-3 text-right font-black">
                    Achètent
                  </th>
                  <th scope="col" className="pb-2.5 text-right font-black">
                    CA
                  </th>
                </tr>
              </thead>
              {campagnes.map((c) => (
                <tbody key={c.campagne ?? "sans-nom"}>
                  <Ligne nom={c.campagne ?? SANS_NOM} c={c} max={maxVisiteurs} />
                  {c.pubs
                    .filter((x) => c.campagne !== null || x.pub !== null)
                    .map((x) => (
                      <Ligne key={x.pub ?? "sans-nom"} nom={x.pub ?? SANS_NOM} c={x} max={maxVisiteurs} pub />
                    ))}
                </tbody>
              ))}
            </table>
          </div>
          <p className="m-0 mt-3 text-note font-bold text-soft">
            Toutes les visites venues de Facebook{NBSP}: {pluriel(total.visiteurs, "visiteur")}, {pluriel(total.acheteurs, "acheteur")}, {euros(total.centimes)}.
            {total.ailleurs > 0 &&
              ` Dont ${pluriel(total.ailleurs, "acheteur")} que «\u00a0D’où ils viennent\u00a0» range ailleurs (un compte d’avant le suivi, ou venu d’un autre canal).`}
          </p>
          {!nommees.length && <p className="m-0 mt-2 text-note font-bold text-grey">Aucune visite ne porte encore le nom d’une campagne ou d’une pub.</p>}
          <p className="m-0 mt-2 text-legende font-bold text-grey">
            Les parts à partir de {PERSONNES_D_UN_TAUX}
            {NBSP}visiteurs. «{NBSP}Sans nom de pub{NBSP}»{NBSP}: un lien de Facebook sans nom de campagne ni de pub.
          </p>
        </>
      ) : (
        <p className="m-0 mt-[18px] text-note font-bold text-grey">Aucune visite venue de Facebook sur la période.</p>
      )}
    </Bloc>
  );
}

/** Une ligne du tableau : une campagne (en gras, filet au-dessus), ou une de ses pubs (en retrait). */
function Ligne({ nom, c, max, pub = false }: { nom: string; c: ChiffresDePub; max: number; pub?: boolean }) {
  const importent = tauxLisible(c.importent, c.visiteurs);
  const achetent = tauxLisible(c.acheteurs, c.visiteurs);
  return (
    <tr className={cn("text-detail", pub ? "font-bold text-soft" : "border-t border-sep font-extrabold")}>
      <th scope="row" className={cn("py-2.5 pr-3 text-left", pub ? "pl-4 font-bold" : "font-black")}>
        {nom}
      </th>
      <td className="py-2.5 pr-3">
        <span className="flex items-center gap-2.5">
          <Barre part={c.visiteurs / max} couleur={pub ? "var(--elle)" : "var(--toi)"} hauteur={pub ? "h-1.5" : "h-2.5"} />
          <span className="min-w-[44px] text-right tabular-nums">{nombre(c.visiteurs)}</span>
        </span>
      </td>
      <td className="py-2.5 pr-3 text-right tabular-nums">
        <span className="flex flex-col items-end leading-tight">
          {nombre(c.importent)}
          {importent !== null && <span className="text-micro text-grey">{pourcent(importent * 100)}</span>}
        </span>
      </td>
      <td className="py-2.5 pr-3 text-right tabular-nums">{nombre(c.paywall)}</td>
      <td className="py-2.5 pr-3 text-right tabular-nums">
        <span className="flex flex-col items-end leading-tight">
          {nombre(c.acheteurs)}
          {achetent !== null && <span className="text-micro text-grey">{pourcent(achetent * 100)}</span>}
        </span>
      </td>
      <td className="py-2.5 text-right tabular-nums">{euros(c.centimes)}</td>
    </tr>
  );
}
