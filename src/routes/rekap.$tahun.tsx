import { FireIcon } from '@phosphor-icons/react';
import { BackLink } from '~/components/back-link';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { Gallery } from '~/components/gallery';
import { Clouds, Scenery, Stars } from '~/components/scenery';
import { YearCalendar } from '~/components/year-calendar';
import { YearHours } from '~/components/year-hours';
import { ApiError, apiFetch, type Recap } from '~/lib/api';
import { formatDay, formatMonth, formatShortDay, todayInJakarta } from '~/lib/format';
import { formatHours } from '~/lib/hours';
import { busiestMonth, peakHour, recapMonths } from '~/lib/recap';
import { pageHead, siteUrlOf } from '~/lib/seo';

export const Route = createFileRoute('/rekap/$tahun')({
  loader: async ({ params }) => {
    if (!/^20\d{2}$/.test(params.tahun)) throw notFound();
    try {
      const [{ data: recap }, { data: years }] = await Promise.all([apiFetch<{ data: Recap }>(`/recap/${params.tahun}`), apiFetch<{ data: number[] }>('/recap')]);
      return { recap, years, today: todayInJakarta() };
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound();
      throw error;
    }
  },
  head: ({ loaderData, matches }) => (loaderData ? pageHead(siteUrlOf(matches), {
    title: `Wrapped ${loaderData.recap.year}`,
    description: `Setahun di log harianku: ${loaderData.recap.days.length} hari tercatat, jam ngoding, gym, dan foto dari tahun ${loaderData.recap.year}.`,
    path: `/rekap/${loaderData.recap.year}`,
  }) : {}),
  component: RecapPage,
});

const number = (value: number) => value.toLocaleString('id-ID');
const clock = (hour: number) => `${String(hour).padStart(2, '0')}.00`;

function RecapPage() {
  const { recap, years, today } = Route.useLoaderData();
  const { year, days, streak, categories, coding, gym, photos } = recap;
  const months = recapMonths(recap);
  const busiest = busiestMonth(months);
  const running = today.startsWith(String(year));
  const others = years.filter((other) => other !== year);
  return (
    <>
      <section className="relative overflow-hidden bg-sky">
        <Stars className="inset-x-0 top-0 h-3/5" /><Clouds />
        <div className="shell relative z-1 pt-4 pb-10">
          <BackLink to="/" className="mb-4" />
          <h1 className="relative z-10 ml-3 w-fit max-w-[calc(100%-1.5rem)] -rotate-2 animate-sign rounded-panel bg-sign px-6 pt-3 pb-1.5 text-name leading-tight text-tile-ink sm:ml-8 sm:px-8">Wrapped {year}</h1>
          <div className="-mt-5 grid items-center gap-x-16 gap-y-7 rounded-[40px] bg-paper px-7 pt-12 pb-8 sm:px-12 sm:pt-14 sm:pb-10 lg:grid-cols-[minmax(0,1fr)_auto]">
            <p className="font-display text-section leading-tight font-bold text-balance">{days.length} hari tercatat{running && ` sampai ${formatShortDay(today)}`}</p>
            <dl className="grid gap-x-12 gap-y-5 sm:grid-cols-2">
              {streak && streak.days > 1 && <Fact label="Paling lama berturut-turut" value={`${streak.days} hari`} detail={`${formatShortDay(streak.from)} sampai ${formatShortDay(streak.to)}`} />}
              <Fact label="Bulan paling produktif" value={formatMonth(busiest.month).split(' ')[0]!} detail={`${busiest.tracked} hari tercatat`} />
            </dl>
          </div>
          <div className="mt-8"><h2 className="sr-only">Kalender {year}</h2><YearCalendar months={months} categories={categories} /></div>
        </div>
        <Scenery className="h-28 sm:h-[max(11rem,11.5vw)]" />
      </section>

      {coding && (
        <section aria-labelledby="judul-ngoding" className="shell mt-(--section-gap-s) grid items-start gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div>
            <h2 id="judul-ngoding" className="text-section">Ngoding {number(Math.round(coding.minutes / 60))} jam</h2>
            <p className="mt-4 text-lead">Paling sering sekitar jam {clock(peakHour(coding.by_hour))}.</p>
            <p className="mt-2 text-lead">Hari terpanjang {formatDay(coding.busiest.date)}, {formatHours(coding.busiest.minutes)}.</p>
            <p className="mt-6 max-w-[45ch] text-sm text-muted">Semuanya perkiraan, dihitung dari jarak antar commit.</p>
          </div>
          <div className="min-w-0"><h3 className="text-title">Total ngoding setahun di tiap jam</h3><YearHours byHour={coding.by_hour} /></div>
        </section>
      )}

      {gym && (
        <section aria-labelledby="judul-gym" className="scallop mt-(--section-gap) [--edge:var(--color-moss)]">
          <div className="shell flex flex-wrap items-end justify-between gap-x-16 gap-y-8 py-12 sm:py-16">
            <div className="max-w-3xl">
              <h2 id="judul-gym" className="text-section">{gym.workouts} kali ke gym</h2>
              <p className="mt-4 text-lead">
                {gym.sets > 0 && `Totalnya ${number(gym.sets)} set. `}
                {gym.favorite && `Yang paling sering ${gym.favorite.name}, di ${gym.favorite.count} latihan. `}
              </p>
              {gym.calories && <p className="mt-4 flex items-center gap-2 text-lead font-bold"><FireIcon aria-hidden size={28} weight="fill" className="shrink-0 text-flame" />Sekitar {number(gym.calories)} kkal terbakar</p>}
            </div>
            {gym.favorite && <Link to="/gym" className="button button-primary">Lihat Progres Gym</Link>}
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section aria-labelledby="judul-foto" className="shell mt-(--section-gap)">
          <h2 id="judul-foto" className="text-section">Satu foto tiap bulan</h2>
          <p className="mt-3 mb-10 text-lead text-muted">Dari bulan yang ada fotonya, urut dari awal tahun.</p>
          <Gallery entries={photos} />
        </section>
      )}

      {others.length > 0 && (
        <nav aria-label="Wrapped tahun lain" className="shell mt-(--section-gap-s) flex flex-wrap gap-3">
          {others.map((other) => <Link key={other} to="/rekap/$tahun" params={{ tahun: String(other) }} className="button button-quiet">Wrapped {other}</Link>)}
        </nav>
      )}
    </>
  );
}

const Fact = ({ label, value, detail }: { label: string; value: string; detail: string }) => (
  <div>
    <dt>{label}</dt>
    <dd className="font-display text-title leading-tight font-bold">{value}<span className="block font-sans text-base leading-normal font-normal text-muted">{detail}</span></dd>
  </div>
);
