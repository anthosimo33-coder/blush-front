import Link from "next/link";
import { CONV_ENTIERE } from "@/contenu/conversation-entiere";
import { QUESTIONS_CONV_ENTIERE } from "@/contenu/questions-frequentes";
import { AppBadge } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/icons";
import { Apparitions } from "@/components/landing/ilots";
import { Container, CtaButton, LandingFrame, SectionHead, SousLeBouton } from "@/components/landing/parts";
import { PiedDePage } from "@/components/landing/PiedDePage";
import { Questions } from "@/components/landing/Questions";

/*
 * /conversation-entiere, la page de l’export (src/contenu/conversation-entiere.ts) : l’habit de la landing (sa barre, son
 * papier, son pied rose qui fait le dernier appel), rangé comme une fiche produit. Le haut (l’export, le titre, le
 * bouton), ce que l’export montre (un bloc par chose, son chapitre en étiquette), les trois étapes et les guides qui
 * disent comment exporter, puis les questions. Rendue sur le serveur : seules les apparitions partent dans le navigateur.
 * Pour qui découvre seulement (`retour` nul) : la page est statique.
 */
export function ConvEntiereScreen() {
  const t = CONV_ENTIERE;
  return (
    <LandingFrame retour={null} pied={<PiedDePage retour={null} />}>
      {/* ———— Le haut : l’export, le titre, la phrase, le bouton ———— */}
      <section aria-labelledby="export-titre" className="pb-12 pt-12 lg:pb-20 lg:pt-24">
        <Container className="flex flex-col items-center text-center">
          <span data-reveal="" className="inline-flex h-10 items-center gap-2 rounded-full bg-white pl-1.5 pr-4 text-note font-black text-soft shadow-soft">
            <span className="flex gap-1">
              <AppBadge app="whatsapp" size={28} radius={14} />
              <AppBadge app="instagram" size={28} radius={14} />
            </span>
            {t.surtitre}
          </span>
          <h1
            id="export-titre"
            data-reveal=""
            className="m-0 mt-6 max-w-[880px] text-[44px] font-black leading-[0.98] tracking-[-0.04em] [text-wrap:balance] lg:mt-8 lg:text-[80px]"
          >
            {t.titre}
          </h1>
          <p
            data-reveal=""
            style={{ "--reveal-delay": "60ms" }}
            className="m-0 mt-5 max-w-[600px] text-accent font-extrabold leading-[1.5] text-soft [text-wrap:balance] lg:mt-7 lg:text-[21px]"
          >
            {t.chapo}
          </p>
          <div data-reveal="" style={{ "--reveal-delay": "120ms" }} className="mt-8 flex flex-col items-center lg:mt-10">
            <CtaButton retour={null} />
            <SousLeBouton retour={null} />
          </div>
        </Container>
      </section>

      {/* ———— Ce que l’export montre : un bloc par chose, chacun son titre et sa description ———— */}
      <section aria-labelledby="montre-titre" className="py-14 lg:py-20">
        <Container className="flex flex-col items-center">
          <SectionHead id="montre-titre" title={t.montre.titre} sub={t.montre.sous} />
          <ul className="m-0 mt-10 grid w-full max-w-[1000px] list-none gap-3 p-0 sm:grid-cols-2 lg:mt-14 lg:gap-5">
            {t.montre.blocs.map((b, k) => (
              <li
                key={b.titre}
                data-reveal=""
                style={{ "--reveal-delay": `${k * 80}ms` }}
                className="flex flex-col items-start gap-3 rounded-[28px] bg-white p-6 shadow-card lg:gap-4 lg:p-8"
              >
                <span className="inline-flex h-7 items-center rounded-full bg-[#FFF0F6] px-3 text-legende font-black text-elle-ink">{b.etiquette}</span>
                <h3 className="m-0 text-[24px] font-black leading-[1.1] tracking-[-0.02em] lg:text-[30px]">{b.titre}</h3>
                <p className="m-0 text-note font-extrabold leading-[1.55] text-soft lg:text-corps">{b.texte}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ———— Les trois étapes, puis les guides qui disent comment exporter ———— */}
      <section aria-labelledby="etapes-titre" className="py-14 lg:py-20">
        <Container className="flex flex-col items-center">
          <SectionHead id="etapes-titre" title={t.etapes.titre} />
          <ol className="m-0 mt-10 grid w-full max-w-[1000px] list-none gap-3 p-0 lg:mt-14 lg:grid-cols-3 lg:gap-5">
            {t.etapes.liste.map((e, k) => (
              <li
                key={e.titre}
                data-reveal=""
                style={{ "--reveal-delay": `${k * 80}ms` }}
                className="flex flex-col items-start gap-3 rounded-[28px] bg-white p-6 shadow-card lg:p-8"
              >
                <span aria-hidden="true" className="text-[46px] font-black leading-none tracking-[-0.03em] text-elle-ink lg:text-[60px]">
                  {k + 1}
                </span>
                <h3 className="m-0 text-carte font-black leading-[1.2] lg:text-[21px]">{e.titre}</h3>
                <p className="m-0 text-note font-extrabold leading-[1.55] text-soft lg:text-corps">{e.texte}</p>
              </li>
            ))}
          </ol>
          <p data-reveal="" className="m-0 mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1 lg:mt-8">
            {t.guides.map((g) => (
              <Link
                key={g.href}
                href={g.href}
                className="arrow-nudge inline-flex h-11 items-center gap-1.5 text-note font-black text-ink underline decoration-[rgba(17,17,20,0.25)] underline-offset-2 transition-colors hover:decoration-ink"
              >
                {g.label}
                <Icon name="arrow" size={13} stroke={2.8} className="arrow text-ink" />
              </Link>
            ))}
          </p>
        </Container>
      </section>

      <Questions id="questions-export-titre" titre={t.questions} questions={QUESTIONS_CONV_ENTIERE} />
      <Apparitions cle={0} />
    </LandingFrame>
  );
}
