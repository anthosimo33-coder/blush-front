"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from "react";
import { NB_CHAPITRES } from "@/contenu/chapitres";
import { AVIS_DU_HAUT, TEMOIGNAGES, TESTIMONIALS } from "@/contenu/landing";
import { CATALOGUE, enEuros, FORMULE_CHOISIE } from "@/contenu/offres";
import { DANS_LA_FEUILLE, FEUILLE_FORMULE, MESSAGES_LUS, NOTE_DES_AVIS, OFFRE_SUITE, PAYWALL } from "@/contenu/paiement";
import { hautDuPaywall } from "@/contenu/haut-du-paywall";
import { QUI_COINCE, type EtatQuiCoince } from "@/contenu/mesures";
import { bullesDuLot, DUREE_DU_CADEAU_MS, GAINS, lotSAppliqueA, prixAvecLot } from "@/contenu/roue";
import { cn } from "@/lib/cn";
import { useMomentVenu } from "@/lib/hooks";
import { formatCount, jourEnLettres } from "@/lib/format";
import { marquerJalon, useJalon, useJalonEnVue } from "@/lib/jalons";
import { moiEtAutre } from "@/lib/participants";
import { useAuPaiement } from "@/lib/presence";
import { setQueryData } from "@/lib/query";
import { useFeuilleDuPaiement } from "@/lib/requetes";
import { proposerOffreUnique } from "@/services/api";
import { BubbleLogo } from "@/components/brand/objects3d";
import { Perle } from "@/components/bulles/perles";
import { Option, RondACocher } from "@/components/bulles/pieces";
import { PetitBillet } from "@/components/paiement/Billet";
import { DebloquerAvecLAvance } from "@/components/paiement/FeuilleFormule";
import { PayerDansLaFeuille } from "@/components/paiement/integre/PayerDansLaFeuille";
import { OffreAvantDePartir, restant } from "@/components/paiement/OffreAvantDePartir";
import { MentionRenonciation, useAccord } from "@/components/juridique/cases";
import { FeuilleDeLaRoue } from "@/components/roue/FeuilleDeLaRoue";
import { CarteTemoignage } from "@/components/temoignages/CarteTemoignage";
import { AvatarPair } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { RadioGroup } from "@/components/ui/controls";
import { Icon } from "@/components/ui/icons";
import { Tag } from "@/components/ui/messages";
import { Toast } from "@/components/ui/surfaces";
import { ApercusDuRapport } from "./ApercusDuRapport";
import { FeuilleQuiCoince, type SuiteTropCher } from "./FeuilleQuiCoince";
import { CarteDuHaut, PreuveDuHaut, TitreDuHaut } from "./HautDuPaywall";
import type { ApercuDuPaywall, Formule, Goal, LotDeLaRoue, OffreId, Story, Testimonial } from "@/types";
import type { RoueDuCompte } from "@/types/api";

/*
 * Le paywall, avant toute lecture (décidé le 16 octobre), en version « prime » (les maquettes G3, G4 et l’ordinateur,
 * validées le 16 octobre) : la conv est importée, « Qui es-tu ? » rempli, et rien n’est encore parti au modèle.
 * La roue des cadeaux (FeuilleDeLaRoue), une fois par compte, s’ouvre par-dessus : pas à l’arrivée, mais au premier
 * des deux, la moitié de la page défilée ou ROUE_APRES_MS sur le paywall (décidé le 21 octobre), et jamais sur la carte
 * qu’on remplit (elle attend qu’on en sorte sans payer, comme l’offre ①). Son lot gagné vaut 15 minutes, dans le
 * bandeau du haut et sur les formules (prixAvecLot, bullesDuLot : le serveur fait payer le même prix).
 * Sur la page : vos prénoms, le haut du paywall (« Le mix », validé le 16 octobre : un titre parmi cinq, tiré de ce que
 * le code a compté, ses chiffres et la bulle de BLUSH, ./HautDuPaywall.tsx), la note des avis (seulement de vrais avis), les deux formules (Premium
 * choisie d’avance, ses cadeaux à 0 €), le bouton qui paie (Apple Pay ou la carte, dans BLUSH), la discrétion. En
 * descendant : les témoignages (de vrais clients seulement), un avant / après (marqué « exemple ») et les questions ; sur
 * téléphone, une barre en bas ramène au bouton qui paie quand il est sorti de l’écran. Ordinateur : le titre, sa carte et
 * l’avant / après à gauche, le paiement à droite, les témoignages dessous.
 * « Qu’est-ce qui coince ? » (décidé le 26 octobre, FeuilleQuiCoince) vient une fois par visite : la carte refermée sans
 * payer, au retour sur l’onglet, ou après QUESTION_APRES_MS sans payer ; jamais sur la carte qu’on remplit, ni avant la
 * roue qui attend. L’offre ① ne vient plus que de « C’est trop cher » (ou rouverte par le mail J+6) : jamais avec un lot de
 * la roue (le serveur la refuse aussi). Payé, « C’est débloqué » mène à la vraie lecture (/lecture).
 * Le tunnel d’/admin (src/lib/jalons.ts) : le paywall arrivé, jusqu’où l’on descend (les offres, les avis, les questions,
 * le bas), la formule touchée, puis le bouton qui paie et la feuille de Whop (PayerDansLaFeuille, `jalons`), celle de
 * l’offre ① comprise.
 */

/** Sans payer, « Qu’est-ce qui coince ? » arrive au bout de ce temps (ou au retour sur l’onglet, si c’est avant). */
const QUESTION_APRES_MS = 40_000;
/** Retenue pendant le paiement, l’offre ① (ou la roue) arrive ce temps après qu’on en est sorti : la feuille de la carte a fini de descendre. */
const OFFRE_APRES_LE_PAIEMENT_MS = 600;
/** La roue s’ouvre d’elle-même au bout de ce temps sur le paywall, ou avant si la page est défilée jusqu’à ROUE_A_LA_PART. */
const ROUE_APRES_MS = 5_000;
/** La part de la page défilée (0,5 : la moitié) qui ouvre la roue avant ROUE_APRES_MS. */
const ROUE_A_LA_PART = 0.5;

export function Paywall({
  story,
  apercu,
  temoignages = TESTIMONIALS,
  offreDirecte = false,
  enUnGeste,
  question,
}: {
  story: Story;
  apercu: ApercuDuPaywall;
  temoignages?: Testimonial[];
  /**
   * L’aperçu de l’équipe (`/apercu/paywall?question=…`) : « Qu’est-ce qui coince ? » ouverte d’avance sur une de ses
   * suites, ou l’offre ① montrée (`offre`), sans compte ni serveur (proposition).
   */
  question?: EtatQuiCoince | "offre";
  /** Arrivé par le mail J+6 de S1 (`/lecture?paywall=1&offre=1`) : la one time offer, rouverte, se demande tout de suite. */
  offreDirecte?: boolean;
  /**
   * Payé en un geste avec la carte gardée (une proposition du 22 octobre 2026 : un client qui lit la conv d’une autre
   * personne, venu du chat ; seul l’aperçu de l’équipe le donne, /apercu/achat/paywall).
   */
  enUnGeste?: EnUnGeste;
}) {
  const { moi, autre } = moiEtAutre(story);
  const elle = autre.pronoun !== "il";
  const haut = hautDuPaywall(apercu, { nom: autre.name, il: !elle });
  /* Sur téléphone, les cases (ou la courbe) disent ce que dit la phrase : elle ne reste que s’il n’y en a pas */
  const preuve = haut.cases.length > 0 || !!haut.courbe;
  const feuille = useFeuilleDuPaiement();
  const roue = feuille.data?.roue ?? null;
  /* La roue s’ouvre une fois, son moment venu (la moitié de la page ou ROUE_APRES_MS), si elle est à tourner ; ensuite,
     l’écran seul décide (elle reste ouverte le temps du tour) */
  const [vueRoue, setVueRoue] = useState<"attente" | "ouverte" | "fermee">("attente");
  const momentDeLaRoue = useMomentVenu(ROUE_APRES_MS, ROUE_A_LA_PART);
  /* Dans le paiement (la carte ouverte, Apple Pay, un paiement en route) ou payé : la roue attend d’en être sortie sans payer */
  const [enRoute, setEnRoute] = useState(false);
  const horsDuPaiement = useHorsDuPaiement(enRoute);
  /* Arrivé par le mail J+6 de S1 : la one time offer promise passe d’abord, la roue ne s’ouvre pas d’elle-même */
  const roueOuverte = vueRoue === "ouverte" || (vueRoue === "attente" && momentDeLaRoue && horsDuPaiement && roue?.etat === "a_tourner" && !offreDirecte);
  /* Le lot passé sous nos yeux (le minuteur à zéro) : les prix redeviennent ceux du catalogue */
  const [passe, setPasse] = useState(false);
  const lot = roue?.etat === "gagnee" && roue.valable && !passe ? roue.lot : null;
  const paiement = useRef<HTMLElement>(null);
  /* Le bouton qui paie : la barre du bas se montre dès qu’il n’est pas tout entier à l’écran */
  const bouton = useRef<HTMLDivElement>(null);
  useJalon("paywall");
  useJalonEnVue(paiement, "offres");

  const joue = (r: RoueDuCompte) => {
    setVueRoue((v) => (v === "fermee" ? v : "ouverte"));
    if (feuille.data) setQueryData("feuille", { ...feuille.data, roue: r });
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full flex-col">
      {lot && roue?.etat === "gagnee" && <BandeauDuCadeau key={roue.fin} lot={lot} reste={roue.reste} onPasse={() => setPasse(true)} />}
      {/* Sur téléphone, le bas laisse la place de la barre du bas (BarreDuBas, 74 px et l’encoche) : la dernière question n’est jamais dessous */}
      <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-3 px-4 pb-[calc(96px+env(safe-area-inset-bottom))] pt-3 lg:gap-8 lg:px-12 lg:py-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BubbleLogo size={16} />
            <span className="text-note font-black">askblush.com</span>
          </div>
          <AvatarPair me={moi.initial} other={autre.initial} size={26} />
        </div>
        <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-14">
          <section className="flex flex-col gap-3 lg:gap-6">
            <div className="flex flex-col gap-1.5 pt-1 lg:gap-3">
              {/* Sur téléphone, le nombre de messages lus et la note des avis passent dans l’en-tête des aperçus du rapport (moins de lignes au-dessus du titre) */}
              <span className="text-legende font-black text-grey max-lg:hidden lg:text-note">{PAYWALL.conv(formatCount(story.totalMessages))}</span>
              <TitreDuHaut titre={haut.titre} />
              {haut.sous && <p className={cn("m-0 text-detail font-extrabold leading-[1.4] text-soft lg:text-[19px] lg:leading-[1.42]", preuve && "max-lg:hidden")}>{haut.sous}</p>}
              <Preuves className="max-lg:hidden" />
            </div>
            <PreuveDuHaut haut={haut} className="lg:hidden" />
            <ApercusDuRapport autre={autre.name} il={!elle} objectif={apercu.objectif} messages={formatCount(story.totalMessages)} className="max-lg:mt-3" />
            <CarteDuHaut haut={haut} autre={autre.name} className="hidden lg:flex" />
            <Sommaire autre={autre.name} il={!elle} objectif={apercu.objectif} className="hidden lg:flex" />
            <AvantApres elle={elle} className="hidden lg:flex" />
          </section>
          <Paiement
            ref={paiement}
            refDuBouton={bouton}
            lot={lot}
            sansOffre={(roue?.etat === "a_tourner" && !offreDirecte) || roue?.etat === "gagnee"}
            offreDirecte={offreDirecte}
            autre={autre.name}
            surEnRoute={setEnRoute}
            {...(enUnGeste ? { enUnGeste } : {})}
            {...(question ? { question } : {})}
            roueOuverte={roueOuverte}
            roueEnAttente={roue?.etat === "a_tourner" && vueRoue !== "fermee" && !offreDirecte}
          />
        </div>
        <Sommaire autre={autre.name} il={!elle} objectif={apercu.objectif} className="mt-3 flex lg:hidden" />
        <Temoignages items={enPremier(temoignages, AVIS_DU_HAUT[haut.genre])} />
        <AvantApres elle={elle} className="lg:hidden" />
        <Questions autre={autre.name} />
        {/* Sur ordinateur, la carte du paiement n’est plus à l’écran en bas : un dernier bouton y ramène (sur téléphone, la barre du bas) */}
        <div className="mx-auto hidden w-full max-w-[420px] pt-2 lg:block">
          <Button arrow onClick={() => paiement.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
            {PAYWALL.finale(autre.name)}
          </Button>
        </div>
        <FinDuPaywall />
      </div>
      <BarreDuBas cible={paiement} bouton={bouton} lot={lot} />
      <FeuilleDeLaRoue open={roueOuverte} onJoue={joue} onFermer={() => setVueRoue("fermee")} />
    </main>
  );
}

/** Le bandeau du haut : le lot gagné à la roue et son minuteur (sa fin tirée du temps qu’il lui restait à l’heure du serveur). */
function BandeauDuCadeau({ lot, reste, onPasse }: { lot: LotDeLaRoue; reste: number; onPasse: () => void }) {
  const [fin] = useState(() => Date.now() + reste);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const passe = useRef(false);
  useEffect(() => {
    const t = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, fin - maintenant);
  useEffect(() => {
    if (ms > 0 || passe.current) return;
    passe.current = true;
    onPasse();
  }, [ms, onPasse]);
  return (
    <div
      role="status"
      className="flex min-h-[34px] items-center justify-center gap-2 bg-[linear-gradient(90deg,#FF7AB6,#E8358A)] px-4 text-center text-legende font-black text-white lg:min-h-10 lg:text-note"
    >
      <Icon name="sparkle" size={14} stroke={2.4} />
      <span>
        {GAINS[lot].bandeau} · encore{" "}
        <span role="timer" aria-live="off" className="tabular-nums" title={`${Math.round(DUREE_DU_CADEAU_MS / 60_000)} minutes en tout`}>
          {restant(ms)}
        </span>
      </span>
    </div>
  );
}

/** Sous le titre : la note des avis (de vrais avis seulement) et tout ce que BLUSH a lu ; rien tant qu’ils manquent. */
function Preuves({ className }: { className?: string }) {
  if (!NOTE_DES_AVIS && !MESSAGES_LUS) return null;
  return (
    <p className={cn("m-0 flex flex-wrap items-center gap-x-1.5 text-legende font-extrabold text-grey lg:text-note", className)}>
      {NOTE_DES_AVIS && (
        <>
          <span aria-hidden="true" className="text-attente">
            ★
          </span>
          <span className="font-black text-ink">{NOTE_DES_AVIS.note}</span>
          {PAYWALL.avis(NOTE_DES_AVIS.nombre)}
        </>
      )}
      {MESSAGES_LUS && PAYWALL.messagesLus(MESSAGES_LUS)}
    </p>
  );
}

type Choix = Formule | "avance";

/** Payer en un geste avec la carte gardée : la carte, et le paiement (l’aperçu de l’équipe le simule). */
type EnUnGeste = { carte: { marque: string; fin: string }; payer: (offre: OffreId) => Promise<"paye" | "carte" | "souci"> };

/** Le bouton qui paie en un geste, la carte gardée dessous, puis « C’est payé » (une proposition du 22 octobre 2026). */
function PayerEnUnGeste({
  geste,
  offre,
  libelle,
  surPaye,
  sous,
}: {
  geste: EnUnGeste;
  offre: OffreId;
  libelle: string;
  surPaye: (paye: boolean) => void;
  /** La ligne sous le bouton (ce que la formule donne), avant la renonciation. */
  sous?: ReactNode;
}) {
  const accord = useAccord();
  const [etat, setEtat] = useState<"pret" | "occupe" | "paye" | "carte" | "souci">("pret");
  if (etat === "paye")
    return (
      <p role="status" className="m-0 flex items-center justify-center gap-2.5 py-3 text-carte font-black text-vrai-ink">
        <span className="flex size-8 items-center justify-center rounded-full bg-vrai">
          <Icon name="check" size={17} stroke={3} className="text-white" />
        </span>
        {DANS_LA_FEUILLE.paye.titre} {DANS_LA_FEUILLE.paye.rapport}
      </p>
    );
  return (
    <span className="flex flex-col gap-2">
      {(etat === "carte" || etat === "souci") && <p className="m-0 text-center text-legende font-extrabold text-danger">{DANS_LA_FEUILLE.carteRefusee}</p>}
      <Button
        loading={etat === "occupe"}
        loadingLabel="Paiement en cours"
        arrow
        onClick={() =>
          void (async () => {
            setEtat("occupe");
            const r = await geste.payer(offre);
            setEtat(r);
            if (r === "paye") surPaye(true);
          })()
        }
      >
        {libelle}
      </Button>
      <span className="flex items-center justify-center gap-1.5 text-legende font-extrabold text-soft">
        <Icon name="lock" size={14} stroke={2.6} className="shrink-0" />
        {geste.carte.marque} •••• {geste.carte.fin} · un geste, c’est payé
      </span>
      {sous}
      <MentionRenonciation quoi="rapport" etat={accord} />
    </span>
  );
}

/**
 * Le paiement (la maquette « La formule · après », 17 octobre) : « Ton rapport sur Léa », les deux formules (Premium
 * choisie d’avance, ses réponses offertes à 0 €, le lot de la roue ; « Le plus choisi » seulement quand c’est vrai), ou ce que le compte a d’avance (le rapport d’avance, le −50 % gardé), puis le bouton qui
 * paie (Apple Pay, Google Pay ou la carte, dans BLUSH) ; la ligne « Paiement unique · Léa n’est jamais prévenue », dessous,
 * est retirée le 22 octobre (une proposition : la question « … sera prévenue ? » le dit en bas). Payé :
 * « C’est payé », puis « C’est débloqué ». Et l’offre ①, quand elle vient (`sansOffre` : la roue attend, ou un lot est
 * gagné). `surEnRoute` : dans le paiement ou payé, ou plus (la roue du paywall attend d’en être sortie).
 */
function Paiement({
  ref,
  refDuBouton,
  lot,
  sansOffre,
  offreDirecte,
  autre,
  surEnRoute,
  enUnGeste,
  question,
  roueOuverte,
  roueEnAttente,
}: {
  ref: Ref<HTMLElement>;
  /** Le bouton qui paie (et ce qu’il devient) : la barre du bas le guette. */
  refDuBouton: Ref<HTMLDivElement>;
  lot: LotDeLaRoue | null;
  sansOffre: boolean;
  offreDirecte: boolean;
  autre: string;
  surEnRoute: (enRoute: boolean) => void;
  enUnGeste?: EnUnGeste;
  question?: EtatQuiCoince | "offre";
  /** La roue des cadeaux ouverte par-dessus : la question attend qu’elle se ferme. */
  roueOuverte: boolean;
  /** La roue pas encore tournée ni refusée : elle passe d’abord, la question attendra un autre moment. */
  roueEnAttente: boolean;
}) {
  useAuPaiement(true);
  const avoirs = useFeuilleDuPaiement().data;
  const [choix, setChoix] = useState<Choix | null>(null);
  const garde = avoirs?.garde ?? null;
  const choisie: Choix = choix ?? (avoirs?.avance ? "avance" : garde ? "rapport" : FORMULE_CHOISIE);
  const offre: OffreId = choisie === "rapport" && garde ? "rapport_garde" : choisie === "avance" ? "rapport" : choisie;
  const [paye, setPaye] = useState(false);
  /* Dans le paiement : la carte ouverte, Apple Pay, un paiement en route (PayerDansLaFeuille, surOuvert) */
  const [ouvert, setOuvert] = useState(false);
  /*
   * « Qu’est-ce qui coince ? » (proposition, FeuilleQuiCoince) : posée une fois par visite, la carte refermée sans payer,
   * ou aux moments où l’offre ① venait d’elle-même (QUESTION_APRES_MS sans payer, le retour sur l’onglet). L’offre ①, elle,
   * ne vient plus qu’après « C’est trop cher » (ou rouverte par le mail J+6).
   */
  const enApercu = question !== undefined;
  const [coince, setCoince] = useState<"ouverte" | "merci" | null>(enApercu && question !== "offre" ? "ouverte" : null);
  const coinceDemandee = useRef(enApercu);
  /* Ce que les moments de la question regardent, sans les relancer à chaque rendu : à jour dans le rendu même où la carte
     s’ouvre (useOuvert, PayerDansLaFeuille), avant tout retour sur l’onglet */
  const libreDePoser = useRef(true);
  useLayoutEffect(() => {
    libreDePoser.current = !paye && !ouvert && !roueOuverte && !roueEnAttente;
  });
  const poser = () => {
    if (coinceDemandee.current) return;
    coinceDemandee.current = true;
    setCoince("ouverte");
    marquerJalon("coince");
  };
  /* La carte refermée sans payer : la question, sauf si la roue doit encore passer (elle vient alors d’elle-même) */
  const refermee = () => {
    if (!roueEnAttente) poser();
  };
  useEffect(() => {
    if (enApercu || offreDirecte) return;
    const auMoment = () => {
      if (libreDePoser.current) poser();
    };
    const minuteur = setTimeout(auMoment, QUESTION_APRES_MS);
    let partie = false;
    const vu = () => {
      if (document.visibilityState === "hidden") partie = true;
      else if (partie) auMoment();
    };
    document.addEventListener("visibilitychange", vu);
    return () => {
      clearTimeout(minuteur);
      document.removeEventListener("visibilitychange", vu);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- armés une fois, à l’arrivée
  }, []);
  /* Son merci, deux secondes et demie */
  useEffect(() => {
    if (coince !== "merci") return;
    const minuteur = setTimeout(() => setCoince(null), 2500);
    return () => clearTimeout(minuteur);
  }, [coince]);
  /* La question ouverte retient la roue, comme la carte qu’on remplit ; l’offre ①, elle, se demande depuis la question */
  const enRoute = paye || ouvert;
  const enRouteOuQuestion = enRoute || coince === "ouverte";
  useEffect(() => surEnRoute(enRouteOuQuestion), [enRouteOuQuestion, surEnRoute]);
  const { suiteMontree, passee, setPassee, fermer, demander, montrer } = useOffreSuite({ sans: !!avoirs?.avance || !!garde || sansOffre, enRoute, directe: offreDirecte });
  /* L’aperçu de l’équipe (`?question=offre`) : l’offre ① montrée d’emblée, sans serveur */
  useEffect(() => {
    if (question === "offre") montrer();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une fois, à l’arrivée
  }, []);
  /* Le bouton qui paie, ramené à l’écran (la feuille fermée) */
  const auBouton = () => {
    setCoince(null);
    setTimeout(() => document.getElementById("payer")?.scrollIntoView({ behavior: "smooth", block: "center" }), 350);
  };
  /* « C’est trop cher » : l’offre ① si le serveur la donne (l’aperçu la montre sans lui) ; sinon le rapport seul, Premium choisie */
  const tropCher = async (): Promise<SuiteTropCher> => {
    if (enApercu ? (montrer(), true) : await demander()) {
      setCoince(null);
      return "offre";
    }
    return choisie === "premium" ? "rapport" : "merci";
  };
  /* Le rapport déjà débloqué ailleurs (un autre onglet, 409 « deja ») : relu, la vraie lecture reprend ici */
  const relire = () => window.location.reload();

  const rapport = garde ? { centimes: CATALOGUE.rapport_garde.centimes, barre: CATALOGUE.rapport.centimes } : prixAvecLot("rapport", lot);
  const premium = prixAvecLot("premium", lot);
  /* L’offre payée : Premium, ou le rapport (à son prix, au −50 % gardé, ou avec le lot) */
  const prix = offre === "premium" ? premium : rapport;
  const lotSurRapport = !garde && lot && lotSAppliqueA(lot, "rapport") ? lot : null;
  const lotSurPremium = lot && lotSAppliqueA(lot, "premium") ? lot : null;
  /* Premium : barrée seulement par un vrai ancien prix (celui d’avant le lot de la roue) */
  const barrePremium = lotSurPremium && premium.centimes < CATALOGUE.premium.centimes ? CATALOGUE.premium.centimes : null;
  /*
   * Sous le bouton (une proposition du 12 décembre 2026, PAYWALL.sousLeBouton) : « Sans abonnement », et les réponses du
   * chat que donne la formule choisie, lot de la roue compris ; rien avec le rapport d’avance (rien ne se paie)
   */
  const reponses = CATALOGUE[offre].bulles + bullesDuLot(offre === "premium" ? lotSurPremium : lotSurRapport);
  const sousLeBouton = (
    <span className="text-center text-legende font-extrabold leading-[1.45] text-soft [text-wrap:balance]">
      <b className="font-black text-ink">{PAYWALL.sousLeBouton.gras}</b>
      {PAYWALL.sousLeBouton.reste(offre === "premium", reponses)}
    </span>
  );

  return (
    <section ref={ref} className="flex scroll-mt-4 flex-col gap-3 lg:sticky lg:top-6 lg:rounded-[28px] lg:bg-white lg:p-6 lg:shadow-card">
      {!paye && (
        <>
          <span className="pt-1 text-legende font-black text-grey lg:text-titre-3 lg:text-ink">
            <span className="lg:hidden">{PAYWALL.choisis}</span>
            <span className="max-lg:hidden">{PAYWALL.formule(autre)}</span>
          </span>
          <RadioGroup label={FEUILLE_FORMULE.groupe} className="flex flex-col gap-3.5">
            {avoirs?.avance && (
              <Option
                on={choisie === "avance"}
                choisir={() => setChoix("avance")}
                titre={
                  <span className="flex items-center gap-2">
                    <PetitBillet taille={18} />
                    {FEUILLE_FORMULE.avance.titre}
                  </span>
                }
                note={<span className="text-elle-ink">{FEUILLE_FORMULE.avance.note(avoirs.avance.bulles)}</span>}
                prix={FEUILLE_FORMULE.avance.prix}
              />
            )}
            <Formule
              on={choisie === "rapport"}
              choisir={() => {
                setChoix("rapport");
                marquerJalon("touche_rapport");
              }}
              titre={PAYWALL.rapport.titre}
              note={
                garde ? (
                  <span className="text-elle-ink">{FEUILLE_FORMULE.garde(jourEnLettres(garde.fin))}</span>
                ) : (
                  PAYWALL.rapport.note(CATALOGUE.rapport.bulles + bullesDuLot(lotSurRapport))
                )
              }
              prix={enEuros(rapport.centimes)}
              barre={rapport.barre && rapport.barre > rapport.centimes ? enEuros(rapport.barre) : undefined}
            >
              {lotSurRapport && <LigneCadeau lot={lotSurRapport} valeur={valeurDuLot(lotSurRapport, "rapport")} />}
            </Formule>
            <Formule
              on={choisie === "premium"}
              choisir={() => {
                setChoix("premium");
                marquerJalon("touche_premium");
              }}
              badge={<Tag tone="conseille">{avoirs?.premiumPlusChoisi ? PAYWALL.premium.plusChoisi : undefined}</Tag>}
              titre={PAYWALL.premium.titre}
              note={PAYWALL.premium.note}
              prix={enEuros(premium.centimes)}
              barre={barrePremium ? enEuros(barrePremium) : undefined}
            >
              {/* « 0 € » ne suit que le prix barré de ses offertes : seul, il se lirait comme le prix de toutes ses réponses */}
              <LigneCadeau
                perle
                titre={PAYWALL.premium.offertes(CATALOGUE.premium.bulles)}
                barre={PAYWALL.premium.barreOffertes ?? undefined}
                valeur={PAYWALL.premium.barreOffertes ? PAYWALL.gratuit : undefined}
              />
              {lotSurPremium && <LigneCadeau lot={lotSurPremium} valeur={valeurDuLot(lotSurPremium, "premium")} />}
            </Formule>
          </RadioGroup>
        </>
      )}
      <div ref={refDuBouton} id="payer" className="flex scroll-mt-24 flex-col gap-1">
        {choisie === "avance" ? (
          <DebloquerAvecLAvance suite="/lecture" deja={relire} />
        ) : enUnGeste ? (
          <PayerEnUnGeste geste={enUnGeste} offre={offre} libelle={FEUILLE_FORMULE.payer(enEuros(prix.centimes))} surPaye={setPaye} sous={sousLeBouton} />
        ) : (
          <PayerDansLaFeuille
            offre={offre}
            centimes={prix.centimes}
            titre={CATALOGUE[offre].titre}
            libelle={FEUILLE_FORMULE.payer(enEuros(prix.centimes))}
            quoi="rapport"
            suite="/lecture"
            quand={{ deja: relire }}
            surPaye={setPaye}
            surOuvert={setOuvert}
            surRefermee={refermee}
            fleche
            jalons
            sousLeBouton={sousLeBouton}
          />
        )}
      </div>
      <FeuilleQuiCoince
        open={coince === "ouverte" && !suiteMontree && !roueOuverte}
        onClose={() => setCoince(null)}
        onMerci={() => setCoince("merci")}
        onTropCher={tropCher}
        onRapportSeul={() => {
          setChoix("rapport");
          auBouton();
        }}
        onRetour={auBouton}
        offre={offre}
        centimes={prix.centimes}
        rapport={{ centimes: rapport.centimes, bulles: CATALOGUE.rapport.bulles + bullesDuLot(lotSurRapport) }}
        autre={autre}
        relire={relire}
        {...(question && question !== "offre" ? { etatDAbord: question } : {})}
      />
      {coince === "merci" && <Toast className="fixed inset-x-4 top-3 z-[95] lg:left-1/2 lg:right-auto lg:w-[420px] lg:-translate-x-1/2">{QUI_COINCE.merci}</Toast>}
      {suiteMontree && (
        <OffreAvantDePartir fin={suiteMontree} chapitres={NB_CHAPITRES} suite="/lecture" onRefus={() => {}} onPassee={() => setPassee(true)} onClosed={fermer} jalons />
      )}
      {passee && <Toast className="fixed inset-x-4 top-3 z-[95] lg:left-1/2 lg:right-auto lg:w-[420px] lg:-translate-x-1/2">{OFFRE_SUITE.passee}</Toast>}
    </section>
  );
}

/** Ce qu’un lot vaut sur cette formule, à droite de sa ligne : la remise en euros, ou « 0 € » (des bulles, le 2e rapport). */
function valeurDuLot(lot: LotDeLaRoue, offre: Formule): string {
  const avant = CATALOGUE[offre].centimes;
  const apres = prixAvecLot(offre, lot).centimes;
  return apres < avant ? `−${enEuros(avant - apres)}` : PAYWALL.gratuit;
}

/**
 * Une formule (la maquette G3) : son rond, son nom, sa ligne, son prix (barré à côté) et son badge sur le bord ; dessous,
 * ses cadeaux, une ligne chacun (`children`), seulement quand elle est choisie.
 */
function Formule({
  on,
  choisir,
  badge,
  titre,
  note,
  prix,
  barre,
  children,
}: {
  on: boolean;
  choisir: () => void;
  badge?: ReactNode;
  titre: string;
  note: ReactNode;
  prix: string;
  barre?: string;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={choisir}
      className={cn("lift relative flex flex-col gap-2.5 rounded-[20px] bg-white px-4 py-3 text-left text-ink max-[399px]:px-3", on ? "shadow-selected" : "shadow-soft")}
    >
      {badge && <span className="absolute -top-[13px] right-4">{badge}</span>}
      <span className="flex w-full items-center gap-3 max-[399px]:gap-2.5">
        <RondACocher on={on} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-corps font-black leading-[1.25]">{titre}</span>
          <span className="text-legende font-extrabold leading-[1.4] text-grey">{note}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end">
          <span className="text-[20px] font-black leading-none tracking-[-0.01em] max-[399px]:text-[18px]">{prix}</span>
          {barre && (
            <s className="mt-1 text-micro font-extrabold text-grey">
              <span className="sr-only">{FEUILLE_FORMULE.auLieuDe}</span>
              {barre}
            </s>
          )}
        </span>
      </span>
      {on && children && <span className="flex w-full flex-col gap-1.5">{children}</span>}
    </button>
  );
}

/** Un cadeau de la formule, sur fond rose : les bulles offertes (la perle, leur prix barré et « 0 € » s’il y en a un), ou le lot de la roue (sa valeur). */
function LigneCadeau({ lot, perle, titre, barre, valeur }: { lot?: LotDeLaRoue; perle?: boolean; titre?: string; barre?: string; valeur?: string }) {
  return (
    <span className="flex items-center gap-2.5 rounded-[11px] bg-[#FFF0F6] px-2.5 py-1.5 text-legende font-black">
      {perle ? <Perle taille={14} /> : <Icon name="sparkle" size={14} stroke={2.4} className="text-elle-ink" />}
      <span className="min-w-0 flex-1">{titre ?? (lot ? GAINS[lot].ligne : "")}</span>
      {barre && (
        <s className="text-micro font-extrabold text-grey">
          <span className="sr-only">{FEUILLE_FORMULE.auLieuDe}</span>
          {barre}
        </s>
      )}
      {valeur && <span className="text-elle-ink">{valeur}</span>}
    </span>
  );
}

/**
 * Les témoignages (la maquette A1) : « Ils se posaient la même question. », la note des avis, puis leurs cartes, en
 * carrousel sur téléphone comme sur ordinateur (demandé le 22 octobre 2026 ; sur ordinateur, la troisième carte dépasse :
 * il y en a d’autres), au doigt, aux flèches du clavier ou par leurs deux boutons (de vrais clients seulement : sans
 * eux, rien).
 */
function Temoignages({ items }: { items: Testimonial[] }) {
  const piste = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  useJalonEnVue(section, "avis");
  if (!items.length) return null;
  const defiler = (sens: 1 | -1) => piste.current?.scrollBy({ left: sens * (piste.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <section ref={section} aria-labelledby="temoignages" className="flex flex-col gap-5 pt-8 lg:items-center lg:gap-11 lg:pt-14">
      <div className="flex flex-col items-center gap-2 lg:gap-2.5">
        <h2
          id="temoignages"
          className="m-0 text-center text-[30px] font-black leading-[1.06] tracking-[-0.03em] [text-wrap:balance] lg:text-[46px] lg:leading-[1.05] lg:tracking-[-0.035em]"
        >
          {TEMOIGNAGES.titre}
        </h2>
        {NOTE_DES_AVIS && (
          <p className="m-0 flex items-center gap-1.5 text-legende font-extrabold text-grey lg:text-detail">
            <span aria-hidden="true" className="text-attente">
              ★★★★★
            </span>
            <span className="font-black text-ink">{NOTE_DES_AVIS.note}</span>
            {PAYWALL.avis(NOTE_DES_AVIS.nombre)}
          </p>
        )}
      </div>
      {/* Zone qui défile : atteignable au clavier (ses flèches la font glisser). Elle déborde des marges de la page (et de
          20 px sous les cartes, rendus par -mb-5) pour que l’ombre des cartes ne soit pas coupée net par ses bords */}
      <div
        ref={piste}
        tabIndex={0}
        aria-label={PAYWALL.lesAvis}
        className="-mx-4 -mb-5 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-9 [scrollbar-width:none] lg:-mx-12 lg:w-[calc(100%+96px)] lg:scroll-px-12 lg:gap-5 lg:px-12 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((t) => (
          <CarteTemoignage key={t.name + t.label} t={t} className="w-[312px] shrink-0 snap-start lg:w-[400px]" />
        ))}
      </div>
      {items.length > 1 && (
        <div className="flex justify-center gap-4">
          <button
            type="button"
            aria-label={PAYWALL.precedent}
            onClick={() => defiler(-1)}
            className="flex size-11 items-center justify-center rounded-full bg-white shadow-[inset_0_0_0_1px_var(--color-track)]"
          >
            <Icon name="back" size={15} stroke={2.6} />
          </button>
          <button
            type="button"
            aria-label={PAYWALL.suivant}
            onClick={() => defiler(1)}
            className="flex size-11 items-center justify-center rounded-full bg-white shadow-[inset_0_0_0_1px_var(--color-track)]"
          >
            <Icon name="chevron" size={15} stroke={2.6} />
          </button>
        </div>
      )}
    </section>
  );
}

/** Les avis, celui de ce prénom en premier (AVIS_DU_HAUT : il ressemble au titre du haut), les autres dans leur ordre. */
function enPremier(avis: Testimonial[], nom: string | undefined): Testimonial[] {
  const premier = avis.find((t) => t.name === nom);
  return premier ? [premier, ...avis.filter((t) => t !== premier)] : avis;
}

/**
 * Ce que tu débloques (une proposition du 22 octobre 2026, PAYWALL.sommaire) : le vocal, puis les chapitres, dits
 * comme les questions auxquelles ils répondent (PAYWALL.chapitre), leur texte flouté et un cadenas. Sous le paiement sur téléphone (le bouton qui paie reste
 * dans le premier écran), sous la carte du haut sur ordinateur.
 */
function Sommaire({ autre, il, objectif, className }: { autre: string; il: boolean; objectif: Goal | undefined; className: string }) {
  const t = PAYWALL.sommaire;
  const titre = useId();
  const ligne = (rond: ReactNode, texte: string, fin?: ReactNode, rondEnCouleur?: boolean) => (
    <li key={texte} className="flex items-center gap-2.5 border-t border-sep py-2">
      <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-micro font-black", rondEnCouleur ? "bg-elle text-white" : "bg-paper text-soft")}>
        {rond}
      </span>
      <span className="min-w-0 text-note font-black leading-[1.3] text-ink">{texte}</span>
      {/* Son texte, flouté : on devine qu’il est écrit, sans le lire */}
      <span aria-hidden="true" className="h-2 min-w-6 flex-1 rounded-full bg-[rgba(17,17,20,0.12)] blur-[2px]" />
      {fin}
      <Icon name="lock" size={13} stroke={2.4} className="shrink-0 text-grey" />
    </li>
  );
  return (
    <section aria-labelledby={titre} className={cn("flex-col rounded-[22px] bg-white px-4 pb-1.5 pt-3.5 shadow-card lg:px-5 lg:pt-4", className)}>
      <div className="flex items-center justify-between gap-3 pb-2.5">
        <h2 id={titre} className="m-0 text-detail font-black">
          {t.titre}
        </h2>
        <span className="text-micro font-extrabold text-muted">{t.compte}</span>
      </div>
      <ol className="m-0 flex list-none flex-col p-0">
        {ligne(
          <Icon name="play" size={11} fill="currentColor" stroke={1} />,
          t.vocal(autre),
          <span className="shrink-0 text-legende font-black tabular-nums text-soft">{t.duree}</span>,
          true,
        )}
        {Array.from({ length: NB_CHAPITRES }, (_, k) => ligne(k + 1, PAYWALL.chapitre(k + 1, autre, il, objectif)))}
      </ol>
    </section>
  );
}

/** L’avant / après (un message inventé, marqué « exemple ») : la réponse sans BLUSH, puis avec. */
function AvantApres({ elle, className }: { elle: boolean; className?: string }) {
  const t = PAYWALL.avantApres;
  return (
    <div className={cn("flex-col gap-3 rounded-[22px] bg-white p-4 shadow-card lg:p-5", className ?? "flex")}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-detail font-black">{t.titre(elle)}</span>
        <span className="text-micro font-extrabold text-muted">{t.exemple}</span>
      </div>
      <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-3.5">
        <div className="flex items-center gap-2.5 lg:flex-col lg:items-stretch lg:rounded-[16px] lg:bg-paper lg:p-3.5">
          <span className="w-[74px] shrink-0 text-micro font-black text-grey lg:w-auto">{t.sans}</span>
          <span className="flex-1 rounded-[16px] rounded-br-[5px] bg-segment px-3 py-2 font-message text-note lg:flex-none lg:self-end">{t.sansReponse}</span>
          <span className="hidden text-legende font-extrabold text-muted lg:block">{t.sansSuite(elle)}</span>
        </div>
        <div className="flex items-center gap-2.5 lg:flex-col lg:items-stretch lg:rounded-[16px] lg:bg-[#FFF0F6] lg:p-3.5 lg:shadow-[inset_0_0_0_1.5px_#FFB3D4]">
          <span className="w-[74px] shrink-0 text-micro font-black text-elle-ink lg:w-auto">{t.avec}</span>
          <span className="flex-1 rounded-[16px] rounded-br-[5px] bg-bubble-me px-3 py-2 font-message text-note text-white lg:flex-none lg:self-end">{t.avecReponse}</span>
          <span className="hidden text-legende font-extrabold text-elle-ink lg:block">{t.avecSuite(elle)}</span>
        </div>
      </div>
    </div>
  );
}

/** Les questions, en bas : la discrétion, l’abonnement, un souci (des volets qui s’ouvrent). */
function Questions({ autre }: { autre: string }) {
  const volets = useRef<HTMLDivElement>(null);
  useJalonEnVue(volets, "questions");
  return (
    <div ref={volets} className="mt-2 flex flex-col rounded-[18px] bg-white px-4 shadow-[inset_0_0_0_1px_rgba(17,17,20,0.07)] lg:mx-auto lg:w-full lg:max-w-[720px]">
      {PAYWALL.questions(autre).map(({ q, r }, k) => (
        <details key={q} open={k === 0} className="group border-b border-sep py-3.5 last:border-b-0">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-note font-black [&::-webkit-details-marker]:hidden">
            {q}
            <Icon name="chevron" size={12} stroke={3} className="shrink-0 rotate-90 transition-transform group-open:-rotate-90" />
          </summary>
          <p className="m-0 mt-1.5 text-legende font-extrabold leading-[1.45] text-grey">{r}</p>
        </details>
      ))}
    </div>
  );
}

/** Le bas du paywall, sous les questions : pour le tunnel d’/admin, ceux qui sont descendus jusque-là. */
function FinDuPaywall() {
  const fin = useRef<HTMLDivElement>(null);
  useJalonEnVue(fin, "bas", "0px");
  return <div ref={fin} aria-hidden="true" className="h-px" />;
}

/** La part du bouton qui paie à l’écran au-delà de laquelle il compte comme vu (la barre du bas se retire). */
const VU_EN_ENTIER = 0.98;

/**
 * La barre du bas, sur téléphone : dès que le bouton qui paie n’est pas tout entier à l’écran, elle rappelle la formule
 * et son prix, et ramène au paiement (`cible`). Avant le 22 octobre, seulement une fois le bouton dépassé (plus bas, les
 * témoignages) ; depuis les aperçus du rapport (une proposition), le bouton peut aussi être encore plus bas, sur un petit
 * téléphone, et la barre le remplace, comme le bouton d’achat toujours là des boutiques. Jamais sur ordinateur (la carte
 * du paiement y reste visible).
 */
function BarreDuBas({ cible, bouton, lot }: { cible: RefObject<HTMLElement | null>; bouton: RefObject<HTMLDivElement | null>; lot: LotDeLaRoue | null }) {
  const [montree, setMontree] = useState(false);
  useEffect(() => {
    const el = bouton.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => setMontree(!!e && e.intersectionRatio < VU_EN_ENTIER), { threshold: [0, VU_EN_ENTIER] });
    o.observe(el);
    return () => o.disconnect();
  }, [bouton]);
  if (!montree) return null;
  const premium = prixAvecLot("premium", lot);
  /* Barrée comme sur sa carte (Paiement) : seulement par le prix d’avant le lot de la roue, jamais par la valeur du catalogue */
  const barre = lot && lotSAppliqueA(lot, "premium") && premium.centimes < CATALOGUE.premium.centimes ? CATALOGUE.premium.centimes : null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-[rgba(244,242,237,0.96)] px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-12px_24px_-16px_rgba(17,17,20,0.25)] lg:hidden">
      <span className="flex flex-1 flex-col">
        <span className="text-legende font-black">{PAYWALL.premium.titre}</span>
        <span className="flex items-baseline gap-1.5">
          <span className="text-[20px] font-black">{enEuros(premium.centimes)}</span>
          {barre && <s className="text-micro font-extrabold text-grey">{enEuros(barre)}</s>}
        </span>
      </span>
      <button
        type="button"
        aria-label={PAYWALL.barreAller}
        onClick={() => cible.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        className="lift lift-ink flex h-[50px] items-center gap-2 rounded-full [background:var(--btn-ink-bg)] px-6 text-corps font-black text-white shadow-ink"
      >
        {PAYWALL.barre}
        <Icon name="arrow" size={16} stroke={2.6} />
      </button>
    </div>
  );
}

/**
 * L’offre ① du paywall : demandée au serveur une fois (une fois par compte, jamais deux offres le même jour : il peut
 * refuser), après « C’est trop cher » (`demander`, depuis FeuilleQuiCoince) ; tout de suite (`directe`) quand le mail J+6
 * de S1 l’a rouverte. `sans` : le compte a déjà
 * mieux (le rapport d’avance, le −50 % gardé), ou la roue attend, ou un lot est gagné ; `enRoute` : l’acheteur est dans
 * le paiement (la carte ouverte, Apple Pay, un paiement en route) ou a payé. Son moment venu pendant le paiement, elle
 * est retenue : elle ne couvre pas la carte qu’on remplit (le 21 octobre, elle est arrivée 19 s après « Débloquer »), et
 * vient OFFRE_APRES_LE_PAIEMENT_MS après qu’on en est sorti sans payer. Ce que le serveur rend pendant le paiement (la
 * demande partie juste avant la carte, ou pendant que `enRoute` arrive de l’enfant) attend de même : `suiteMontree` ne
 * vaut rien tant qu’on est dedans, ni dans les OFFRE_APRES_LE_PAIEMENT_MS qui suivent.
 */
function useOffreSuite({ sans, enRoute, directe }: { sans: boolean; enRoute: boolean; directe: boolean }) {
  const [suiteMontree, setSuiteMontree] = useState<number | null>(null);
  const [passee, setPassee] = useState(false);
  const [retenue, setRetenue] = useState(false);
  const libre = useHorsDuPaiement(enRoute);
  const demandee = useRef(false);
  const occupe = useRef(enRoute);
  /* La demande au serveur, posée par l’effet qui l’arme : l’offre retenue la refait une fois le paiement refermé */
  const proposer = useRef(() => {});
  useEffect(() => {
    occupe.current = enRoute;
  }, [enRoute]);
  useEffect(() => {
    if (sans) return;
    let vivant = true;
    /* Proposition du 26 octobre : plus de moment à elle, sauf rouverte par le mail J+6 (la question pose les siens) */
    if (!directe) return;
    proposer.current = () => {
      if (demandee.current) return;
      if (occupe.current) return setRetenue(true);
      demandee.current = true;
      proposerOffreUnique("suite").then(
        (o) => {
          if (vivant && o.offre === "suite" && o.reste !== null) setSuiteMontree(Date.now() + o.reste);
        },
        () => {},
      );
    };
    const minuteur = setTimeout(() => proposer.current(), 0);
    let partie = false;
    const vu = () => {
      if (document.visibilityState === "hidden") partie = true;
      else if (partie) proposer.current();
    };
    document.addEventListener("visibilitychange", vu);
    return () => {
      vivant = false;
      proposer.current = () => {};
      clearTimeout(minuteur);
      document.removeEventListener("visibilitychange", vu);
    };
  }, [sans, directe]);
  /* Retenue pendant le paiement : elle vient une fois qu’on en est sorti sans payer (payé, enRoute reste vrai) */
  useEffect(() => {
    if (!retenue || enRoute) return;
    const t = setTimeout(() => {
      setRetenue(false);
      proposer.current();
    }, OFFRE_APRES_LE_PAIEMENT_MS);
    return () => clearTimeout(t);
  }, [retenue, enRoute]);
  useEffect(() => {
    if (!passee) return;
    const t = setTimeout(() => setPassee(false), 2600);
    return () => clearTimeout(t);
  }, [passee]);
  /*
   * « C’est trop cher » (FeuilleQuiCoince) : l’offre demandée au serveur tout de suite. Vrai si elle se montre ; faux si
   * le compte a mieux (`sans`), l’a déjà eue, ou si le serveur la refuse.
   */
  const demander = async (): Promise<boolean> => {
    if (sans || demandee.current) return false;
    demandee.current = true;
    try {
      const o = await proposerOffreUnique("suite");
      if (o.offre !== "suite" || o.reste === null) return false;
      setSuiteMontree(Date.now() + o.reste);
      return true;
    } catch {
      return false;
    }
  };
  /* L’aperçu de l’équipe : l’offre montrée cinq minutes, sans serveur */
  const montrer = () => setSuiteMontree(Date.now() + 5 * 60_000);
  return { suiteMontree: libre ? suiteMontree : null, passee, setPassee, fermer: () => setSuiteMontree(null), demander, montrer };
}

/**
 * Hors du paiement depuis OFFRE_APRES_LE_PAIEMENT_MS au moins (la feuille de la carte a fini de descendre) : ce qui
 * vient de soi-même par-dessus le paywall (l’offre ①, la roue) peut se montrer. Rentrer dans le paiement le retire
 * pendant le rendu même (pas un rendu plus tard, dans un effet) ; payé, `enRoute` reste vrai.
 */
function useHorsDuPaiement(enRoute: boolean): boolean {
  const [libre, setLibre] = useState(!enRoute);
  const [dedans, setDedans] = useState(enRoute);
  if (dedans !== enRoute) {
    setDedans(enRoute);
    if (enRoute) setLibre(false);
  }
  useEffect(() => {
    if (enRoute || libre) return;
    const t = setTimeout(() => setLibre(true), OFFRE_APRES_LE_PAIEMENT_MS);
    return () => clearTimeout(t);
  }, [enRoute, libre]);
  return libre && !enRoute;
}
