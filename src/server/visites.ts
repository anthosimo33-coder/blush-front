import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { JALONS_PAR_APPLI, type AppKind, type EtapeVisite, type GenreFil, type Jalon, type JalonParAppli, type OffreId, type SourceVisite, type VisiteRetenue } from "@/types";
import { arriveeDe } from "@/lib/chemins";
import { NOM_UTM_MAX } from "@/lib/limites";
import { NOMS_DU_TOURNAGE } from "@/lib/noms-cookies";
import { db, schema } from "./db";
import { auMieux, journalErreur } from "./journal";
import { ipDe } from "./limites";
import { aujourdhuiParis } from "./temps";

/*
 * Les visiteurs et le direct d’/admin, sans cookie ni rien de gardé dans le navigateur :
 * - un visiteur se compte une fois par jour (de Paris), par l’empreinte de sa connexion : son adresse IP et son navigateur
 *   mêlés au sel du jour, tiré au hasard et effacé le surlendemain. L’adresse IP ne s’écrit nulle part, et une fois le sel
 *   parti, plus rien ne relie une empreinte à une connexion. La même personne revenue un autre jour compte une fois de plus ;
 * - la visite garde d’où elle vient (sourceDe), le nom de sa campagne et de sa pub (utm_campaign, utm_content, nomUtm)
 *   et sa page d’arrivée : le chemin de sa première page, nettoyé (ni requête, ni identifiant : src/lib/chemins.ts) ; un
 *   compte créé reprend sa source et sa page d’arrivée (les ventes par source et par page d’arrivée d’/admin) ;
 * - un compte retient sa dernière visite avec une source (users.derniere_visite), retrouvée par la même empreinte à
 *   chaque connexion par code et à chaque paiement ouvert ; la commande en tire la visite qui amène l’achat
 *   (visiteDeLaCommande : les ventes par pub Meta d’/admin, même pour un compte d’avant le suivi) ;
 * - chaque onglet ouvert fait signe toutes les 40 secondes tant qu’il est visible (src/lib/presence.ts) : l’écran où il
 *   est, d’où il vient, et la ville de sa connexion (celle que donne l’hébergeur, à la ville près) ;
 * - le fil du direct note une ville et un geste (une arrivée, un import, un paiement, un achat, un partage), jamais un
 *   compte ni une conv ;
 * - les jalons du tunnel (un fichier choisi, le paywall vu jusqu’aux avis, le formulaire de Whop affiché…) se comptent
 *   une fois par jour par la même empreinte que la visite : la même personne ne compte qu’une fois à chaque jalon (et
 *   ceux de l’import, une fois à chaque jalon de chaque appli).
 * Rien de tout ça ne fait échouer ce qu’il compte (auMieux).
 */

/** Un onglet est en ligne s’il a fait signe depuis ce temps (deux signes de 40 s, moins un raté). */
export const EN_LIGNE_S = 90;
/** Combien de jours on garde les signes des onglets et le fil du direct. */
export const PRESENCES_GARDEES_JOURS = 2;
/** Combien de jours on garde les visites (une ligne par visiteur et par jour) : deux périodes de 30 jours, et de la marge. */
export const VISITES_GARDEES_JOURS = 90;
/**
 * Jusqu’à combien de jours avant sa commande une visite amène un achat (visiteDeLaCommande) : la fenêtre du clic chez
 * Meta. Au-delà, la visite retenue d’un compte (users.derniere_visite) ne sert plus : la purge l’efface.
 */
export const VISITE_D_UN_ACHAT_JOURS = 7;

/* Les applis dont le navigateur intégré se reconnaît à son nom (quand il ne dit pas d’où il vient) */
const APPLIS: [RegExp, SourceVisite][] = [
  [/musical_ly|bytedancewebview|tiktok|trill/i, "tiktok"],
  [/instagram/i, "instagram"],
  /* Facebook et Messenger : FBAN/FBAV sur iPhone, FB_IAB/FB4A sur Android (après Instagram, qui ne les porte pas) */
  [/FBAN|FBAV|FB_IAB|FB4A|FBIOS/i, "facebook"],
  [/snapchat/i, "snapchat"],
];
/*
 * Les sites d’où l’on arrive, par leur nom, dans l’ordre : le premier qui va l’emporte. Les assistants et les
 * messageries passent avant Google et Yahoo (gemini.google.com, mail.google.com, mail.yahoo.com) ; « google » ne garde
 * que la recherche (www.google.fr, google.com…), et ses autres sites (Docs, Maps) comptent « autre ». Copilot dans Bing
 * (bing.com/chat) reste un moteur : le nom du site ne dit pas plus.
 */
const SITES: [RegExp, SourceVisite][] = [
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/, "facebook"],
  [/(^|\.)snapchat\.com$/, "snapchat"],
  [/^(gemini|bard)\.google\.com$/, "assistants"],
  [/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|meta\.ai|grok\.com|deepseek\.com|duck\.ai|poe\.com|you\.com|phind\.com)$/, "assistants"],
  [/^copilot\.(microsoft\.com|cloud\.microsoft)$|^chat\.mistral\.ai$/, "assistants"],
  [/(^|\.)(mail|webmail|messagerie)\d*\.|^outlook\.(live|office|office365)\.com$/, "mail"],
  [/^(www\.)?google\.[a-z.]+$/, "google"],
  [/(^|\.)(bing\.com|duckduckgo\.com|qwant\.com|ecosia\.org|yahoo\.com|startpage\.com|lilo\.org|kagi\.com|mojeek\.com|baidu\.com|naver\.com|seznam\.cz|ask\.com)$/, "moteurs"],
  [/(^|\.)(yandex\.[a-z.]+|ya\.ru)$|^search\.(brave\.com|aol\.com)$/, "moteurs"],
];
/*
 * Les applis Android d’où l’on arrive (android-app://<paquet>, src/lib/presence.ts), par leur paquet. Un autre paquet
 * (même de Google : YouTube n’est pas la recherche) compte « autre ».
 */
const PAQUETS: [RegExp, SourceVisite][] = [
  [/^com\.zhiliaoapp\.musically$|^com\.ss\.android\.ugc\.trill$/, "tiktok"],
  [/^com\.instagram\.android$/, "instagram"],
  [/^com\.facebook\.(katana|lite|orca|mlite)$/, "facebook"],
  [/^com\.snapchat\.android$/, "snapchat"],
  /* L’appli Google, et Discover qu’elle montre */
  [/^com\.google\.android\.googlequicksearchbox$/, "google"],
  [/^com\.microsoft\.bing$|^com\.duckduckgo\.mobile\.android$/, "moteurs"],
  [/^com\.openai\.chatgpt$|^ai\.perplexity\.app\.android$|^com\.google\.android\.apps\.bard$|^com\.anthropic\.claude$|^com\.microsoft\.copilot$|^ai\.mistral\.chat$/, "assistants"],
  /* Gmail, Outlook, Yahoo Mail */
  [/^com\.google\.android\.gm$|^com\.microsoft\.office\.outlook$|^com\.yahoo\.mobile\.client\.android\.mail$/, "mail"],
];
/*
 * Ce que les créatrices écrivent dans utm_source, ce que nos mails y mettent (src/server/email.ts), ce que les pubs Meta
 * portent (utm_source=facebook, même montrées dans Instagram), et le nom d’un assistant
 */
const UTM: [RegExp, SourceVisite][] = [
  [/^(tiktok|tt|tik_tok)$/, "tiktok"],
  [/^(instagram|ig|insta)$/, "instagram"],
  [/^(facebook|fb|meta|facebook_ads|fb_ads|meta_ads)$/, "facebook"],
  [/^(snapchat|snap|sc)$/, "snapchat"],
  [/^google$/, "google"],
  [/^email$/, "mail"],
  [/^(chatgpt|perplexity|gemini|copilot|claude|mistral|le_?chat)$/, "assistants"],
];

/**
 * D’où vient une visite : son utm_source (le lien d’une créatrice, d’un mail, ou le nom d’un site, comme
 * « chatgpt.com » que ChatGPT ajoute à ses liens), sinon un verdict partagé (/v/…), sinon le site d’avant (le nôtre ne
 * compte pas) ou l’appli Android d’avant, sinon le navigateur intégré de l’appli qui l’a ouvert, sinon « direct ».
 */
export function sourceDe({ utm, referent, chemin, agent }: { utm?: string; referent?: string; chemin?: string; agent: string | null }): SourceVisite {
  const u = utm?.trim().toLowerCase();
  if (u) return UTM.find(([re]) => re.test(u))?.[1] ?? SITES.find(([re]) => re.test(u))?.[1] ?? "autre";
  if (chemin?.startsWith("/v/")) return "partage";
  const avant = avantDe(referent);
  if (avant?.paquet) return PAQUETS.find(([re]) => re.test(avant.paquet))?.[1] ?? "autre";
  if (avant?.hote && !/(^|\.)askblush\.com$|^localhost$/.test(avant.hote)) return SITES.find(([re]) => re.test(avant.hote))?.[1] ?? "autre";
  if (agent) for (const [re, source] of APPLIS) if (re.test(agent)) return source;
  return "direct";
}

/*
 * Les caractères de contrôle (Cc) et de mise en forme invisibles (Cf : les espaces sans largeur, les marques de sens
 * d’écriture, le trait d’union conditionnel) d’un nom ; les séparateurs de ligne sont des espaces (\s)
 */
const INVISIBLES = /[\p{Cc}\p{Cf}]/gu;

/**
 * Le nom d’une campagne ou d’une pub (utm_campaign, utm_content) tel qu’on le garde : sans caractère de contrôle ni
 * invisible, les espaces réduits à un, coupé à NOM_UTM_MAX ; null s’il n’en reste rien. Le navigateur peut mentir : un
 * nom forgé ne s’affiche que dans /admin, comme le reste de la visite.
 */
export function nomUtm(nom: string | undefined): string | null {
  return nom?.replace(INVISIBLES, " ").replace(/\s+/g, " ").trim().slice(0, NOM_UTM_MAX).trim() || null;
}

/* Le site d’avant (son nom), ou l’appli Android d’avant (son paquet) ; null : pas une adresse */
const avantDe = (adresse: string | undefined): { hote: string; paquet?: undefined } | { paquet: string; hote?: undefined } | null => {
  if (!adresse) return null;
  try {
    const u = new URL(adresse);
    const nom = u.hostname.toLowerCase();
    if (!nom) return null;
    return u.protocol === "android-app:" ? { paquet: nom } : { hote: nom };
  } catch {
    return null;
  }
};

/** Le lieu d’une connexion : ce que l’hébergeur (Vercel) en dit, à la ville près. Rien en local. */
export type Lieu = { ville: string | null; pays: string | null; lat: number | null; lon: number | null };

/** Le lieu de la connexion d’une requête, d’après les en-têtes de Vercel (la ville arrive encodée comme dans une adresse). */
export function lieuDe(req: Request): Lieu {
  const h = req.headers;
  const lire = (nom: string) => h.get(nom)?.trim() || null;
  let ville = lire("x-vercel-ip-city");
  try {
    ville = ville && decodeURIComponent(ville);
  } catch {
    /* Une ville mal encodée reste telle quelle */
  }
  const nombre = (nom: string) => {
    const n = Number(lire(nom));
    return lire(nom) !== null && Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
  };
  const pays = lire("x-vercel-ip-country");
  return {
    ville: ville ? ville.slice(0, 80) : null,
    pays: pays && /^[A-Z]{2}$/.test(pays) ? pays : null,
    lat: nombre("x-vercel-ip-latitude"),
    lon: nombre("x-vercel-ip-longitude"),
  };
}

/* Le sel de chaque jour, gardé par l’instance : une lecture de la base par jour et par instance */
const sels = new Map<string, Promise<string>>();

/** Le sel de ce jour (AAAA-MM-JJ) : créé au premier visiteur du jour, le même pour toutes les instances. */
function selDu(jour: string): Promise<string> {
  let sel = sels.get(jour);
  if (!sel) {
    sel = (async () => {
      const t = schema.selsDesVisites;
      await db()
        .insert(t)
        .values({ jour, sel: randomBytes(24).toString("base64url") })
        .onConflictDoNothing();
      const [l] = await db().select({ sel: t.sel }).from(t).where(eq(t.jour, jour));
      if (!l) throw new Error("sel du jour introuvable");
      return l.sel;
    })();
    /* Un échec n’est pas gardé : la prochaine visite réessaie */
    sel.catch(() => sels.delete(jour));
    if (sels.size > 4) sels.delete(sels.keys().next().value!);
    sels.set(jour, sel);
  }
  return sel;
}

/** L’empreinte de la connexion d’une requête, ce jour-là : jamais l’adresse IP elle-même. */
async function empreinteDe(req: Request, jour: string): Promise<string> {
  const sel = await selDu(jour);
  return createHash("sha256")
    .update(`${sel}|${ipDe(req)}|${req.headers.get("user-agent") ?? ""}`)
    .digest("base64url")
    .slice(0, 32);
}

/* La veille d’un jour AAAA-MM-JJ */
const veilleDe = (jour: string) => new Date(Date.parse(`${jour}T12:00:00Z`) - 86400e3).toISOString().slice(0, 10);

/*
 * Un garde-fou contre un flot de faux signes, par instance (sans écrire en base à chaque signe) : un onglet en envoie 15
 * en 10 minutes, une adresse IP en a donc droit à quelques onglets à la fois. Au-delà, les signes sont ignorés : seuls
 * les chiffres du direct en dépendent.
 */
const SIGNES_PAR_IP = { max: 120, fenetreMs: 10 * 60_000 };
const signesParIp = new Map<string, { n: number; debut: number }>();
function signeAdmis(req: Request, maintenant = Date.now()): boolean {
  const ip = ipDe(req);
  const c = signesParIp.get(ip);
  if (!c || maintenant - c.debut > SIGNES_PAR_IP.fenetreMs) {
    if (signesParIp.size > 20_000) signesParIp.clear();
    signesParIp.set(ip, { n: 1, debut: maintenant });
    return true;
  }
  c.n += 1;
  return c.n <= SIGNES_PAR_IP.max;
}

/**
 * La requête vient-elle d’un navigateur en mode tournage ? Son cookie (sous l’un de ses deux noms, lu dans la requête
 * elle-même : src/server/cookies.ts le pose), quelle que soit sa valeur (un lien arrêté compris).
 */
const enModeTournage = (req: Request) => (req.headers.get("cookie") ?? "").split(";").some((c) => (NOMS_DU_TOURNAGE as readonly string[]).includes(c.split("=")[0]!.trim()));

/**
 * Le signe d’un onglet (POST /api/presence) : son identifiant, l’écran, d’où il vient, et à son premier signe (qui
 * compte la visite) la page d’arrivée.
 */
export type Signe = { onglet: string; etape: EtapeVisite; premier: boolean; utm?: string; campagne?: string; contenu?: string; referent?: string; arrivee?: string };

/**
 * Note le signe d’un onglet : sa ligne de la minute (en ligne maintenant, l’écran, la ville), et à son premier signe la
 * visite du jour (une par empreinte, avec sa page d’arrivée renettoyée ici, et le nom de sa campagne et de sa pub,
 * renettoyés aussi : le navigateur peut mentir) ; une première
 * visite du jour va au fil du direct (« arrive de TikTok »). Un navigateur en mode tournage (une créatrice qui filme,
 * src/server/tournage.ts) n’est ni une visite, ni dans le direct.
 */
export async function noterSigne(req: Request, signe: Signe): Promise<void> {
  if (!signeAdmis(req) || enModeTournage(req)) return;
  const agent = req.headers.get("user-agent");
  const chemin = signe.etape === "partage" ? "/v/" : undefined;
  const source = sourceDe({ utm: signe.utm, referent: signe.referent, chemin, agent });
  const lieu = lieuDe(req);
  const p = schema.presences;
  await Promise.all([
    db()
      .insert(p)
      /* La source reste celle de son premier signe : après un verdict partagé, l’onglet qui passe à l’accueil vient toujours du partage */
      .values({
        onglet: signe.onglet,
        minute: sql`date_trunc('minute', now())`,
        etape: signe.etape,
        source: sql`coalesce((select ${p.source} from ${p} where ${p.onglet} = ${signe.onglet} order by ${p.minute} limit 1), ${source})`,
        ...lieu,
      })
      .onConflictDoUpdate({ target: [p.onglet, p.minute], set: { vuLe: sql`now()`, etape: signe.etape } }),
    signe.premier
      ? compterLaVisite(req, { source, arrivee: signe.arrivee ? arriveeDe(signe.arrivee) : null, campagne: nomUtm(signe.campagne), contenu: nomUtm(signe.contenu) }, lieu.ville)
      : null,
  ]);
}

/* Un jalon de l’import, qui se compte aussi appli par appli */
const estParAppli = (jalon: Jalon): jalon is JalonParAppli => (JALONS_PAR_APPLI as readonly Jalon[]).includes(jalon);

/**
 * Note un jalon du tunnel (POST /api/jalon) : une fois par jour par l’empreinte de la connexion, comme la visite. Un
 * jalon de l’import (JALONS_PAR_APPLI) avec son appli se note aussi sous elle, une fois par jour et par appli ; l’appli
 * d’un autre jalon ne compte pas. Ni un navigateur en mode tournage, ni au-delà du garde-fou des signes (les jalons
 * comptent avec eux). Rien ne fait échouer. Rend vrai la première fois du jour de cette personne (le jalon part alors
 * chez Meta, avec son accord : src/server/pubs-meta.ts).
 */
export async function noterJalon(req: Request, jalon: Jalon, appli?: AppKind): Promise<boolean> {
  if (!signeAdmis(req) || enModeTournage(req)) return false;
  let nouveau = false;
  await auMieux(
    async () => {
      const jour = aujourdhuiParis().iso;
      const empreinte = await empreinteDe(req, jour);
      const notes = await db().insert(schema.jalons).values({ jour, empreinte, jalon }).onConflictDoNothing().returning({ jour: schema.jalons.jour });
      nouveau = notes.length > 0;
      if (appli && estParAppli(jalon)) await db().insert(schema.jalonsParAppli).values({ jour, empreinte, jalon, appli }).onConflictDoNothing();
    },
    "jalon non noté",
    { jalon, appli },
  );
  return nouveau;
}

/** D’où vient une visite, et sa page d’arrivée (null : une visite d’avant qu’on la note, le 3 novembre 2026). */
type Venue = { source: SourceVisite; arrivee: string | null };

/** Compte la visite du jour de cette connexion, une fois ; la première du jour va au fil. */
async function compterLaVisite(req: Request, venue: Venue & { campagne: string | null; contenu: string | null }, ville: string | null): Promise<void> {
  const jour = aujourdhuiParis().iso;
  const empreinte = await empreinteDe(req, jour);
  const nouvelle = await db()
    .insert(schema.visites)
    .values({ jour, empreinte, ...venue })
    .onConflictDoNothing()
    .returning({ jour: schema.visites.jour });
  if (nouvelle.length) await db().insert(schema.filDirect).values({ genre: "arrivee", ville, source: venue.source });
}

/** Une visite retrouvée par l’empreinte de la connexion : d’où, sa page d’arrivée, sa campagne et sa pub, son heure. */
type VisiteDeLaConnexion = Venue & { campagne: string | null; contenu: string | null; arriveLe: Date };

/**
 * Les visites de cette connexion (le même appareil, le même réseau), celle d’aujourd’hui puis celle d’hier ; aucune : un
 * réseau mobile qui a changé d’adresse, une visite d’avant le suivi. Hier ne se cherche que si son sel existe encore
 * (sinon, pas de visite d’hier à retrouver).
 */
async function visitesDeLaConnexion(req: Request): Promise<VisiteDeLaConnexion[]> {
  const jour = aujourdhuiParis().iso;
  const jours = [jour, veilleDe(jour)];
  const t = schema.visites;
  const s = schema.selsDesVisites;
  const existants = new Set((await db().select({ jour: s.jour }).from(s).where(inArray(s.jour, jours))).map((l) => l.jour));
  const visites: VisiteDeLaConnexion[] = [];
  for (const j of jours) {
    if (!existants.has(j)) continue;
    const [v] = await db()
      .select({ source: t.source, arrivee: t.arrivee, campagne: t.campagne, contenu: t.contenu, arriveLe: t.arriveLe })
      .from(t)
      .where(and(eq(t.jour, j), eq(t.empreinte, await empreinteDe(req, j))));
    if (v) visites.push(v);
  }
  return visites;
}

/**
 * La visite de cette connexion, aujourd’hui ou hier : sa source et sa page d’arrivée ; ou null : pas de visite retrouvée
 * (visitesDeLaConnexion).
 */
export async function visiteDeLaConnexion(req: Request): Promise<Venue | null> {
  const [v] = await visitesDeLaConnexion(req);
  return v ? { source: v.source, arrivee: v.arrivee } : null;
}

/* La plus récente de ces visites qui a une source (jamais « direct »), telle qu’un compte la retient ; null sans aucune */
const plusRecenteAvecSource = (visites: readonly VisiteDeLaConnexion[]): VisiteRetenue | null => {
  const [v] = visites.filter((x) => x.source !== "direct").sort((a, b) => b.arriveLe.getTime() - a.arriveLe.getTime());
  return v ? { source: v.source, campagne: v.campagne, contenu: v.contenu, le: v.arriveLe.toISOString() } : null;
};

/**
 * Retient pour ce compte cette visite avec une source (users.derniere_visite), si elle est plus récente que celle qu’il a
 * déjà (deux connexions de deux appareils peuvent se croiser).
 */
async function retenirLaVisite(userId: string, visite: VisiteRetenue | null): Promise<void> {
  if (!visite) return;
  const u = schema.users;
  await db()
    .update(u)
    .set({ derniereVisite: visite })
    .where(and(eq(u.id, userId), sql`(${u.derniereVisite} is null or (${u.derniereVisite}->>'le')::timestamptz < ${visite.le}::timestamptz)`));
}

/**
 * À la connexion par code : le compte retient la visite de cette connexion qui a une source (retenirLaVisite), et un
 * compte qui vient de naître (`neuf`) reprend aussi la source et la page d’arrivée de sa visite (une fois : un compte qui
 * a déjà une source les garde ; un compte d’avant le suivi revenu ne prend pas pour source sa visite d’aujourd’hui).
 */
export async function noterLaVisiteDuCompte(req: Request, userId: string, { neuf }: { neuf: boolean }): Promise<void> {
  await auMieux(async () => {
    const visites = await visitesDeLaConnexion(req);
    const [visite] = visites;
    if (neuf && visite) {
      const u = schema.users;
      await db()
        .update(u)
        .set({ source: visite.source, arrivee: visite.arrivee })
        .where(and(eq(u.id, userId), sql`${u.source} is null`));
    }
    await retenirLaVisite(userId, plusRecenteAvecSource(visites));
  }, "visite du compte non notée");
}

/** La visite qui amène un achat, figée à sa commande (achats.visite_*). */
export type VisiteDeLAchat = { source: SourceVisite; campagne: string | null; contenu: string | null; le: Date };

/**
 * La visite qui amène l’achat que ce compte commande, depuis cette connexion : la plus récente avec une source (jamais
 * « direct ») arrivée dans les VISITE_D_UN_ACHAT_JOURS derniers jours, d’aujourd’hui ou d’hier sur cette connexion, ou
 * celle que le compte a retenue (users.derniere_visite : une connexion par code, un paiement ouvert d’avant, peut-être
 * d’un autre appareil) ; sans elle, la visite directe de cette connexion ; sinon null. La visite de cette connexion qui a
 * une source est retenue au passage, pour un achat d’après. Ne lève jamais : sans visite, la commande part quand même.
 */
export async function visiteDeLaCommande(req: Request, userId: string): Promise<VisiteDeLAchat | null> {
  try {
    const [visites, [compte]] = await Promise.all([
      visitesDeLaConnexion(req),
      db().select({ visite: schema.users.derniereVisite }).from(schema.users).where(eq(schema.users.id, userId)),
    ]);
    const ici = plusRecenteAvecSource(visites);
    await retenirLaVisite(userId, ici);
    const depuis = Date.now() - VISITE_D_UN_ACHAT_JOURS * 86400e3;
    const [avecSource] = [ici, compte?.visite ?? null].filter((v): v is VisiteRetenue => !!v && Date.parse(v.le) >= depuis).sort((a, b) => Date.parse(b.le) - Date.parse(a.le));
    if (avecSource) return { source: avecSource.source, campagne: avecSource.campagne, contenu: avecSource.contenu, le: new Date(avecSource.le) };
    const directe = visites.find((v) => v.source === "direct");
    return directe ? { source: "direct", campagne: directe.campagne, contenu: directe.contenu, le: directe.arriveLe } : null;
  } catch (e) {
    journalErreur("visite de la commande non retrouvée", e);
    return null;
  }
}

/**
 * Note un geste au fil du direct, avec la ville de la connexion de la requête. `ref` : l’achat d’un paiement ouvert
 * (noterAchatAuFil y retrouve sa ville).
 */
export async function noterAuFil(req: Request, geste: { genre: Exclude<GenreFil, "arrivee" | "achat">; offre?: OffreId; ref?: string }): Promise<void> {
  await auMieux(
    () =>
      db()
        .insert(schema.filDirect)
        .values({ genre: geste.genre, ville: lieuDe(req).ville, offre: geste.offre ?? null, ref: geste.ref ?? null }),
    "geste du fil non noté",
    { genre: geste.genre },
  );
}

/**
 * Note un achat payé au fil du direct (depuis le webhook, sans connexion à situer) : la ville de son paiement ouvert,
 * s’il y en a un, et l’achat en `ref`, d’où le fil tire le prix payé (src/server/direct.ts).
 */
export async function noterAchatAuFil(achat: { id: string; offre: OffreId }): Promise<void> {
  await auMieux(async () => {
    const f = schema.filDirect;
    const [ouvert] = await db()
      .select({ ville: f.ville })
      .from(f)
      .where(and(eq(f.genre, "paiement"), eq(f.ref, achat.id)))
      .limit(1);
    await db()
      .insert(f)
      .values({ genre: "achat", ville: ouvert?.ville ?? null, offre: achat.offre, ref: achat.id });
  }, "achat du fil non noté");
}
