import Link from "next/link";
import type { QuestionFrequente } from "@/contenu/questions-frequentes";
import { Icon } from "@/components/ui/icons";
import { Container, SectionHead } from "./parts";

/*
 * Les questions qu’on se pose avant d’importer sa conv, en volets qui s’ouvrent (la première ouverte), sur la landing et
 * sur /conversation-entiere. Rendu sur le serveur, sans « use client » : un volet fermé garde son texte dans la page, que
 * les moteurs et les assistants lisent comme le reste. Les mêmes questions partent dans les données structurées de la
 * page (FAQPage, src/lib/donnees-structurees.tsx).
 */

/** La section des questions : son titre (`id` pour aria-labelledby), puis un volet par question, avec ses liens. */
export function Questions({ id, titre, questions }: { id: string; titre: string; questions: readonly QuestionFrequente[] }) {
  return (
    <section aria-labelledby={id} className="py-14 lg:py-20">
      <Container className="flex flex-col items-center">
        <SectionHead id={id} title={titre} />
        <div data-reveal="" className="mt-10 flex w-full max-w-[760px] flex-col rounded-[28px] bg-white px-5 shadow-card lg:mt-14 lg:px-8">
          {questions.map(({ q, r, liens }, k) => (
            <details key={q} open={k === 0} className="group border-b border-sep py-5 last:border-b-0 lg:py-6">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-accent font-black leading-[1.3] lg:text-[19px] [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-paper transition-transform group-open:rotate-45">
                  <Icon name="plus" size={14} stroke={2.8} className="text-ink" />
                </span>
              </summary>
              <p className="m-0 mt-2 max-w-[640px] text-note font-extrabold leading-[1.55] text-soft lg:text-corps">{r}</p>
              {liens && (
                <p className="m-0 mt-3 flex flex-wrap gap-x-5 gap-y-1">
                  {liens.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      className="arrow-nudge inline-flex h-11 items-center gap-1.5 text-note font-black text-ink underline decoration-[rgba(17,17,20,0.25)] underline-offset-2 transition-colors hover:decoration-ink"
                    >
                      {l.label}
                      <Icon name="arrow" size={13} stroke={2.8} className="arrow text-ink" />
                    </Link>
                  ))}
                </p>
              )}
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
