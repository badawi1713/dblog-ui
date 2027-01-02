import { LightbulbIcon } from '@phosphor-icons/react';
import { factSource, factsFor } from '~/lib/facts';

/** Pasangan widget pengunjung: kertas pastel dengan selotip, miring ke arah sebaliknya. */
export const FactsWidget = ({ today }: { today: string }) => (
  <section aria-labelledby="fakta" className="@container relative min-w-0 rotate-[0.4deg] rounded-md bg-note-blue px-5 pt-8 pb-3 text-tile-ink [corner-shape:round_round_round_bevel]">
    <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 rotate-2 rounded-xs bg-tile-coral" />
    <h2 id="fakta" className="flex items-center gap-2 text-title"><LightbulbIcon aria-hidden size={26} weight="fill" className="shrink-0" />Fakta Hari Ini</h2>
    <ul className="mt-2 grid gap-x-7 @lg:grid-cols-3">
      {factsFor(today).map((fact) => (
        <li key={fact.page} className="flex flex-col border-tile-ink/20 pt-3 not-first:border-t @lg:not-first:border-t-0">
          <p className="font-bold">{fact.topic}</p>
          <p className="mt-0.5">{fact.text}</p>
          <a href={factSource(fact)} hrefLang="en" rel="noreferrer" className="mt-auto flex min-h-11 w-fit items-center text-sm underline underline-offset-4 focus-visible:outline-tile-ink">Sumber: Wikipedia<span className="sr-only">, {fact.text}</span></a>
        </li>
      ))}
    </ul>
  </section>
);
