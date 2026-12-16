import type { ReactNode } from "react";
import { HeroHeader, InsetGroup, InsetRow, RowIcon } from "@/components/ui/inset";
import { Icon } from "@/components/ui/icons";
import { MobileTopBar, Screen } from "@/components/shell/Screen";
import { LiensJuridiques } from "@/components/juridique/pages";
import { ChoixDesPubs } from "@/components/shell/BandeauPubs";
import { CONFIDENTIALITE_MISE_A_JOUR } from "@/contenu/confidentialite";
import { derniereMiseAJour, NBSP } from "@/lib/format";

/*
 * Ce que BLUSH fait de ta conv, en mots simples. Les faits suivent le code (src/server : chiffrement, purge,
 * hébergement à Francfort). Textes relus le 8 octobre. Les promesses courtes des écrans (src/contenu/confidentialite.ts)
 * la résument : un changement ici se reporte là-bas.
 * TODO(produit): à faire relire par un juriste avant d’ouvrir au public.
 * TODO(produit): lignes ajoutées le 12 octobre 2026 pour le lancement, à valider : le paiement par Whop (ce qu’il voit),
 * la vérification anti-robots de Cloudflare, le mail de rappel d’un paiement pas terminé, tes achats. « Ton email » ne
 * dit plus « pas de pub, jamais partagé » (Whop le reçoit pour ton reçu, Resend pour les mails, et le rappel parle d’une offre) ; la promesse
 * courte « Ton email n’est jamais partagé » (src/contenu/confidentialite.ts) est à revoir avec lui.
 * « Les visites, sans cookie » (la mesure d’audience d’/admin, src/server/visites.ts) : ligne ajoutée et validée le
 * 13 octobre 2026.
 * TODO(produit): ligne « Les erreurs et la vitesse de l’appli » ajoutée le 14 octobre 2026 (src/server/navigateur.ts), à valider.
 * TODO(produit): phrase des jalons du tunnel (« jusqu’où tu vas dans BLUSH », src/lib/jalons.ts) ajoutée le 18 octobre 2026
 * à « Les visites, sans cookie », à valider, puis à reporter dans le PDF de confidentialité de Whop.
 * TODO(produit): PostHog (src/lib/analytique.ts) ajouté le 19 octobre 2026 : une phrase dans « Les visites, sans cookie »,
 * sa ligne dans « Nos prestataires » et la date de mise à jour, à valider, puis à reporter dans le PDF de Whop.
 * TODO(produit): l’enregistrement des visites (src/lib/analytique.ts, validé par l’avocat le 19 octobre 2026, sans
 * demande d’accord) : sa phrase dans « Les visites, sans cookie » et la ligne de PostHog, à relire, puis le PDF de Whop.
 * Le 20 octobre, l’interface s’y lit (tout masqué ne servait à rien) ; la conv, les prénoms, l’email, les saisies et les
 * images restent masqués (src/lib/secrets.ts) : la phrase le dit, à relire.
 * TODO(produit): le 4 novembre 2026, à la demande de l’utilisateur, seuls les messages restent masqués (ceux de la conv,
 * cités, et ceux que tu envoies à BLUSH), avec les prénoms, la fiche, l’email, les saisies et les images : les réponses
 * de BLUSH et le rapport s’y lisent. La phrase le dit (« ses réponses et ton rapport compris »), à relire, puis le PDF de Whop.
 * Le 3 novembre 2026, la page d’arrivée (visites.arrivee, users.arrivee : le chemin de la première page, sans requête
 * ni identifiant, src/lib/chemins.ts) entre dans « Les visites, sans cookie » (« et par quelle page », « et ta page
 * d’arrivée ») : phrase validée par l’utilisateur ce jour-là, date de la page dans CONFIDENTIALITE_MISE_A_JOUR.
 * TODO(produit): reporter cette phrase dans le PDF de confidentialité de Whop.
 * TODO(produit): le 13 décembre 2026, pour ranger les ventes par la pub qui les amène (« Pubs Meta » d’/admin,
 * src/server/visites.ts) : la visite garde le nom de la campagne et de la pub de son lien (visites.campagne,
 * visites.contenu, 90 jours), le compte sa dernière visite venue d’un lien sept jours (users.derniere_visite), l’achat
 * le lien qui l’a amené (achats.visite_*). La phrase « Si tu crées un compte… » le dit, date de la page changée : à
 * valider, puis à reporter dans le PDF de confidentialité de Whop.
 */

function Ligne({
  icone,
  ton,
  titre,
  id,
  children,
}: {
  icone: Parameters<typeof RowIcon>[0]["icon"];
  ton?: Parameters<typeof RowIcon>[0]["tone"];
  titre: string;
  id?: string;
  children: ReactNode;
}) {
  return <InsetRow id={id} leading={<RowIcon icon={icone} tone={ton} />} title={titre} sub={children} className="items-start [&>span:first-child]:mt-0.5" />;
}

/** La page, rendue sur le serveur : seul son « Retour » tourne dans le navigateur (la page d’avant, ou la landing). */
export function ConfidentialiteScreen() {
  return (
    <Screen mobileTop={<MobileTopBar back={{ repli: "/" }} title="Confidentialité" />} desktopBack={{ target: { repli: "/" } }} mainWidth={640}>
      <HeroHeader
        visual={
          <span className="flex size-16 items-center justify-center rounded-full bg-ink shadow-[0_14px_30px_-14px_rgba(17,17,20,0.6)]">
            <Icon name="lock" size={28} stroke={2.2} className="text-white" />
          </span>
        }
        title="Ta conv, en sécurité."
        sub="Tu nous confies des messages qui comptent. Voilà, sans jargon, ce qui part, qui les lit, et combien de temps on les garde."
        className="mb-6 mt-2"
      />

      <InsetGroup title="Ce que tu nous envoies" id="envoi">
        <Ligne icone="file" ton="toi" titre="Le texte de votre conv">
          Ton export est ouvert sur ton appareil{NBSP}: seuls les messages partent. Les photos, les vidéos et les vocaux ne quittent jamais ton téléphone.
        </Ligne>
        {/*
         * Le 3 novembre 2026, l’enregistrement d’écran a quitté l’import (VIDEO_A_L_IMPORT, src/lib/limites.ts) : ses
         * phrases (la vidéo qui reste sur le téléphone, le texte de ses lots gardé dix minutes, la lecture partielle des
         * longues vidéos) sont parties avec lui. Rallumé, elles sont à remettre (le commit de ce jour-là les montre).
         * TODO(produit): reporter le retrait dans le PDF de confidentialité de Whop.
         */}
        <Ligne icone="photo" ton="elle" titre="Ou des captures d’écran">
          Elles sont lues une fois pour en tirer le texte, puis oubliées{NBSP}: on ne garde aucune image.
        </Ligne>
        {/* Resend l’envoie (les mails) et Whop le reçoit (le reçu) : « il ne part que chez Whop » contredisait la liste des prestataires, plus bas */}
        <Ligne icone="mail" titre="Ton email">
          Pour ton code de connexion, et pour te prévenir quand ton rapport est prêt. Pas de mot de passe, jamais vendu. Il ne sort de BLUSH que pour t’écrire (Resend) et, quand tu
          paies, pour ton reçu (Whop).
        </Ligne>
        {/* Le mail ② du lot « prêt à lancer » : une offre unique, deux heures après une feuille du paiement ouverte sans payer */}
        <Ligne icone="clock" titre="Un rappel, une seule fois">
          Si tu ouvres le paiement sans aller au bout, BLUSH peut t’envoyer un mail deux heures après, une seule fois. Rien de ta conv, aucun prénom, et un lien pour ne plus en
          recevoir.
        </Ligne>
        {/* Le comptage des visites et le direct d’/admin (src/server/visites.ts) : sans cookie, l’adresse IP jamais écrite, gardés deux jours (la ville, l’écran) et 90 jours (la visite du jour, sa page d’arrivée et le nom de la pub de son lien, les jalons du tunnel) */}
        <Ligne icone="people" titre="Les visites, sans cookie">
          Pour savoir combien de personnes passent sur BLUSH, d’où elles arrivent (TikTok, Instagram, un moteur de recherche, un lien partagé…) et par quelle page, on compte les
          visites sans cookie{NBSP}: ton adresse IP sert à faire un code anonyme qui change chaque jour, et n’est gardée nulle part. La ville de ta connexion et l’écran où tu es
          restent deux jours, sans ton nom. Avec ce même code, on compte jusqu’où tu vas (ton fichier choisi, le paiement ouvert…), une fois par jour, sans rien de ta conv{NBSP}:
          90 jours au plus. Ces pages vues et ces étapes partent aussi chez PostHog, notre outil de mesure, en Allemagne{NBSP}: sans cookie, sans ton nom ni ton email, et sans rien
          de ta conv. PostHog enregistre aussi comment tu te sers du site (où tu touches, jusqu’où tu fais défiler, les écrans de BLUSH tels qu’ils s’affichent, ses réponses et ton
          rapport compris), jamais ta conv{NBSP}: ses messages, ceux que tu envoies à BLUSH, vos prénoms, les infos de sa fiche, ton email, ce que tu tapes et les images y restent
          masqués. Si tu crées un compte, il garde seulement d’où tu es venu, ta page d’arrivée et, sept jours, le lien de ta dernière visite (le nom d’une pub, par exemple){NBSP};
          un achat garde le lien qui l’a amené.
        </Ligne>
        {/* Les pubs de Meta (src/server/pubs-meta.ts, src/components/shell/BandeauPubs.tsx) : seulement avec l’accord du bandeau ; TODO(produit): à relire par un juriste, puis le PDF de Whop */}
        <Ligne icone="link" titre="Les pubs sur Insta et Facebook, si tu acceptes" id="pubs">
          Si tu l’acceptes dans le bandeau, on dit à Meta (Facebook, Instagram) ce que tu fais après une de nos pubs, pour qu’il les montre aux bonnes personnes{NBSP}: les pages
          que tu ouvres, ta conv importée, ton compte créé, nos offres vues, un paiement lancé, un achat et son montant. Avec ça partent deux cookies de Meta (un code tiré au
          hasard pour ce navigateur, et le clic de la pub), ton navigateur, ton adresse IP (lue, jamais gardée) et, une fois ton compte créé, une empreinte de ton email et de ton
          compte (pas ton email en clair). Jamais ta conv, ni ce que BLUSH en dit, ni les prénoms. Sans ton accord, rien ne part. Ton choix se garde six mois, et tu le changes
          quand tu veux{NBSP}:
          <ChoixDesPubs />
        </Ligne>
        {/* La sentinelle (src/lib/sentinelle.tsx, src/server/navigateur.ts) : sans compte, ni adresse IP, ni adresse de page ; gardées 30 jours */}
        <Ligne icone="bolt" titre="Les erreurs et la vitesse de l’appli">
          Quand l’appli plante ou rame chez toi, ton navigateur nous l’envoie pour qu’on corrige{NBSP}: le message d’erreur (sans email ni numéro), l’écran où tu étais, le type
          d’appareil et le temps d’affichage. Rien de ta conv, ni ton nom, ni ton adresse IP. Gardé 30 jours.
        </Ligne>
      </InsetGroup>

      <InsetGroup title="Qui la lit" id="lecture" className="mt-6">
        {/* Les prestataires d’IA et de voix ne sont pas nommés (choix du 9 octobre 2026) : leur rôle, et où ils sont, suffisent. Les autres (l’hébergement, la base, les mails) le sont, plus bas */}
        {/* « BLUSH » partout, plus « une IA » (22 octobre) : cette phrase et celle des conditions gardent seules qu’il en est une (l’AI Act, article 50) */}
        <Ligne icone="sparkle" ton="toi" titre="BLUSH, et seulement lui">
          BLUSH est une intelligence artificielle{NBSP}: il lit votre conv pour écrire ton verdict, ton rapport et ses réponses dans le chat. Le prestataire qui le fait tourner ne
          s’en sert pas pour entraîner ses modèles.
        </Ligne>
        <Ligne icone="sound" ton="elle" titre="La voix de BLUSH">
          Pour les vocaux de BLUSH (ton rapport, ses réponses dans le chat), notre prestataire de voix reçoit seulement leur texte, jamais ta conv entière. Tes vocaux à toi passent
          aussi par lui, le temps d’être transcrits{NBSP}: BLUSH ne garde pas le son, seulement le texte, chiffré.
        </Ligne>
        <Ligne icone="eye" titre="Personne d’autre">
          Personne chez BLUSH ne lit ta conv. Et la personne avec qui tu parles n’est jamais contactée.
        </Ligne>
        {/*
         * Le lien ne montre que le verdict ; l’image, une réponse du chat (avec ta question) ou la chute d’un chapitre. Les deux
         * sont masqués par le serveur (src/server/partages.ts). Ligne ajoutée et validée le 12 octobre 2026.
         */}
        <Ligne icone="share" ton="elle" titre="Rien ne sort sans toi">
          Tu choisis ce que tu partages{NBSP}: ton verdict, par un lien, ou en image une réponse de BLUSH (avec ta question) ou un passage de ton rapport. Son prénom y devient une
          initiale, le tien reste. Ta conv entière ne part jamais.
        </Ligne>
      </InsetGroup>

      <InsetGroup title="Comment on la protège" id="protection" className="mt-6">
        <Ligne icone="lock" ton="vrai" titre="Chiffrée">
          Tout ce qui vient de ta conv (le texte, ton rapport, sa fiche, le chat) est chiffré avec une clé gardée à part. Sans elle, c’est illisible.
        </Ligne>
        <Ligne icone="cloud" titre="Où ça vit">
          Le site et la base de données sont à Francfort, en Allemagne. La lecture de BLUSH et ses vocaux passent par les serveurs de nos prestataires, aux États-Unis.
        </Ligne>
        <Ligne icone="heart" ton="elle" titre="Ce que tu confies au chat">
          Même ce qui est intime (ta santé, ta vie amoureuse) reste dans la mémoire de BLUSH, chiffré, et n’est montré qu’à toi.
        </Ligne>
        {/* L’accord de l’import (src/contenu/consentements.ts) : gardé avec la conv, son heure et sa version (src/server/juridique.ts) */}
        <Ligne icone="check" ton="vrai" titre="Ton accord, avant chaque conv">
          Avant d’importer une conv, tu acceptes que BLUSH la lise en entier, même ce qu’elle dit d’intime. BLUSH garde la date de cet accord avec la conv.
        </Ligne>
        <Ligne icone="shield" titre="Pas de robots">
          Avant d’envoyer un code de connexion, ou une conv sans compte, Cloudflare vérifie que tu n’es pas un robot, le plus souvent sans rien te demander. Il voit ton adresse IP
          et ton navigateur, jamais ta conv.
        </Ligne>
      </InsetGroup>

      {/* Whop est vendeur en titre (le lot « prêt à lancer ») : il reçoit l’id de l’achat, l’email du compte et le montant, jamais la conv ni un prénom */}
      <InsetGroup title="Quand tu paies" id="paiement" className="mt-6">
        <Ligne icone="bolt" ton="toi" titre="Whop, pour le paiement">
          Whop encaisse en son nom et t’envoie ton reçu. Il reçoit ton email, le montant et un numéro de commande{NBSP}: jamais ta conv, ni un prénom. Ta carte, BLUSH ne la voit
          jamais{NBSP}: elle se tape dans un cadre de Whop, qui la garde pour tes achats suivants en un geste.
        </Ligne>
      </InsetGroup>

      <InsetGroup title="Combien de temps" id="duree" className="mt-6">
        <Ligne icone="trash" titre="La conv brute, effacée après ton rapport">
          Dès que ton rapport et la mémoire de BLUSH sont prêts. Tant que ton rapport n’est pas débloqué, elle reste gardée, chiffrée, pour pouvoir l’écrire{NBSP}: tu la supprimes
          quand tu veux, dans ton compte. Une conv jamais lue est effacée au bout de 24{NBSP}h.
        </Ligne>
        <Ligne icone="list" titre="Ce qui reste, tant que tu le gardes">
          Ton rapport, son vocal, sa fiche et ton chat, chiffrés. Tu les supprimes quand tu veux, dans ton compte{NBSP}: tout part, vraiment.
        </Ligne>
        {/* La durée suit ATTENTE_GARDEE_JOURS (S-30, src/server/attente.ts) */}
        <Ligne icone="mail" titre="Ton email sur la liste d’attente">
          Chiffré, et gardé un an au plus. Tu t’en retires avec le lien de son mail, et «{NBSP}Tout effacer{NBSP}» l’efface aussi.
        </Ligne>
        {/* TODO(produit): ce que deviennent les achats à « Tout effacer », et ce que la loi oblige à garder (juriste) */}
        <Ligne icone="file" titre="Tes achats">
          La date, l’offre, le montant et ce qu’il est devenu (payé, remboursé), sans rien de ta conv, tant que ton compte existe. Whop garde ses reçus de son côté.
        </Ligne>
      </InsetGroup>

      <InsetGroup title="Nos prestataires" id="prestataires" className="mt-6" footer={`BLUSH est ouvert dès 15 ans. ${derniereMiseAJour(CONFIDENTIALITE_MISE_A_JOUR)}`}>
        <InsetRow title="Vercel" sub="L’hébergement du site, à Francfort" />
        <InsetRow title="Neon" sub="La base de données, à Francfort" />
        <InsetRow title="Le prestataire qui fait tourner BLUSH" sub="Il lit ta conv pour BLUSH, aux États-Unis" />
        {/* ElevenLabs reçoit le script du vocal (des prénoms et quelques phrases de la conv), pas la conv : src/server/ia/voix.ts */}
        <InsetRow title="Un prestataire de voix" sub="La voix de BLUSH, et la transcription de tes vocaux, aux États-Unis" />
        <InsetRow title="Resend" sub="L’envoi des mails (ton code, ton rapport prêt, le rappel d’un paiement, la liste d’attente)" />
        {/* La mesure d’audience (src/lib/analytique.ts) : son serveur européen, sans cookie ni compte, les adresses nettoyées */}
        <InsetRow title="PostHog" sub="La mesure d’audience et l’enregistrement des visites (sans ta conv, ni les prénoms, ni les images), sans cookie, en Allemagne" />
        <InsetRow title="Meta" sub="Les pubs sur Facebook et Instagram, seulement si tu l’acceptes (sans ta conv)" />
        {/* TODO(produit): vérifier où Whop et Cloudflare traitent ces données (leurs conditions) */}
        <InsetRow title="Whop" sub="Le paiement, qu’il encaisse en son nom (vendeur en titre), aux États-Unis" />
        {/* Le CAPTCHA (src/server/captcha.ts) : Cloudflare voit l’adresse IP et le navigateur, jamais la conv (« Pas de robots », plus haut) */}
        <InsetRow title="Cloudflare" sub="La vérification anti-robots, aux États-Unis" />
        <InsetRow
          leading={<RowIcon icon="mail" tone="toi" />}
          title={<span className="text-toi-ink">Une question{NBSP}? Écris-nous</span>}
          sub="bonjour@askblush.com"
          href="mailto:bonjour@askblush.com"
          chevron
        />
      </InsetGroup>
      <LiensJuridiques ici="/confidentialite" className="mt-6" />
    </Screen>
  );
}
