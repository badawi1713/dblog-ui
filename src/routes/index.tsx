import { createFileRoute, Link } from '@tanstack/react-router';
import { CategoryTile } from '~/components/category';
import { Gallery } from '~/components/gallery';
import { EntryList } from '~/components/entry-list';
import { HoursChart } from '~/components/hours-chart';
import { MonthTracker } from '~/components/month-tracker';
import { Clouds, Scenery } from '~/components/scenery';
import { WeatherStrip } from '~/components/weather-strip';
import { apiFetch, type Category, type DailyHours, type EntrySummary, mediaUrl, type Page, type Profile, type Weather } from '~/lib/api';
import { formatMonth, todayInJakarta } from '~/lib/format';
import { pageHead, personJsonLd, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';
import { categoryTotals } from '~/lib/tracker';

export const Route = createFileRoute('/')({
  loader: async () => {
    const [profile, categories, gallery, recent, weather, hours] = await Promise.all([
      apiFetch<{ data: Profile | null }>('/profile'),
      apiFetch<{ data: Category[] }>('/categories'),
      apiFetch<Page<EntrySummary>>('/entries?gallery=true&per_page=12'),
      apiFetch<Page<EntrySummary>>('/entries?per_page=6'),
      // Pelengkap saja. Kalau gagal, beranda tetap tampil tanpa bagian ini.
      apiFetch<{ data: Weather | null }>('/weather').catch(() => ({ data: null })),
      apiFetch<{ data: DailyHours[] }>('/daily-hours').catch(() => ({ data: [] })),
    ]);
    const now = todayInJakarta();
    // Kalender mengikuti bulan catatan terbaru, supaya tidak kosong di awal bulan.
    const month = (recent.data[0]?.entry_date ?? now).slice(0, 7);
    const tracked = recent.data.length > 0 ? (await apiFetch<Page<EntrySummary>>(`/entries?per_page=100&month=${month}`)).data : [];
    return { profile: profile.data, categories: categories.data, gallery: gallery.data, recent, month, tracked, weather: weather.data, hours: hours.data, now };
  },
  head: ({ matches, loaderData }) => {
    const profile = loaderData?.profile;
    const siteUrl = siteUrlOf(matches);
    const head = pageHead(siteUrl, {
      title: `${site.name}, log harian ${(profile?.name ?? site.owner).split(' ')[0]}`,
      description: profile?.intro || site.description,
      path: '/',
      ...(profile?.photo ? { image: mediaUrl(profile.photo.id) } : {}),
    });
    return profile ? { ...head, scripts: [personJsonLd(siteUrl, profile)] } : head;
  },
  component: Home,
});

function Home() {
  const { profile, categories, gallery, recent, month, tracked, weather, hours, now } = Route.useLoaderData();
  const galleries = categories.filter((category) => category.show_in_gallery);
  const allEntries = recent.meta.total > recent.data.length && <Link to="/arsip" className="button button-quiet">Buka semua {recent.meta.total} catatan</Link>;
  return (
    <>
      <section className="relative overflow-hidden bg-sky">
        <Clouds />
        <div className="shell relative z-1 grid items-center gap-x-16 gap-y-10 pt-8 pb-10 lg:grid-cols-2 lg:pt-4">
          <Greeting profile={profile} />
          <div className="panel min-w-0 p-5 sm:p-7">
            {weather && <WeatherStrip weather={weather} />}
            <MonthTracker month={month} entries={tracked} today={now} />
                <ul aria-label={`Catatan ${formatMonth(month)} per kategori`} className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-x-2 gap-y-5 border-t-2 border-line pt-5">
                  {categoryTotals(categories, tracked).map(({ category, count }) => (
                    <li key={category.slug}>
                      <Link to="/arsip" search={{ kategori: category.slug }} className="group/tile flex flex-col items-center gap-1.5 rounded-control text-center active:translate-y-px">
                        <CategoryTile category={category} className="size-13 rounded-image outline-ink group-hover/tile:outline-2" size={30} />
                        <span className="text-sm leading-tight font-bold sm:text-base">{category.name}<span className="block font-semibold text-muted">{count}</span></span>
                      </Link>
                    </li>
                  ))}
                </ul>
          </div>
        </div>
        <Scenery className="h-28 sm:h-[max(11rem,11.5vw)]" />
      </section>

      {hours.some((day) => day.coding || day.screen) && (
        <section aria-labelledby="judul-jam" className="shell mt-(--section-gap-s)">
          <h2 id="judul-jam" className="mb-10 text-section">Jam ngoding 7 hari terakhir</h2>
          <HoursChart days={hours} today={now} />
        </section>
      )}

      <section aria-labelledby="judul-jurnal" className="shell mt-(--section-gap-s)">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <h2 id="judul-jurnal" className="text-section">Catatan terbaru</h2>
          {allEntries}
        </div>
        {recent.data.length > 0 ? (
          <>
            <EntryList entries={recent.data} heading="h3" />
            {/* Diulang di sini, supaya yang selesai membaca daftar tidak perlu naik lagi. */}
            {allEntries && <div className="mt-10 flex justify-center">{allEntries}</div>}
          </>
        ) : (
          <p className="panel p-8 text-lead sm:p-12">Belum ada catatan. Sambil nunggu, <Link to="/tentang" className="link">lihat proyek dan pengalamanku</Link>.</p>
        )}
      </section>

      {gallery.length > 0 && (
        <section aria-labelledby="judul-galeri" className="shell mt-(--section-gap)">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <h2 id="judul-galeri" className="text-section">Galeri gambar</h2>
            {galleries.length === 1 && <Link to="/arsip" search={{ kategori: galleries[0]!.slug }} className="button button-quiet">Lihat semua gambar</Link>}
          </div>
          <Gallery entries={gallery} />
        </section>
      )}

    </>
  );
}

/** Balon dialog dengan label nama. Nama pemilik menjadi judul halaman. */
function Greeting({ profile }: { profile: Profile | null }) {
  return (
    <div className="min-w-0">
      <h1 className="relative z-10 ml-3 w-fit max-w-[calc(100%-1.5rem)] -rotate-2 animate-sign rounded-panel bg-sign px-6 pt-3 pb-1.5 text-name leading-tight text-tile-ink sm:ml-8 sm:px-8">{profile?.name ?? site.owner}</h1>
      <div className="-mt-5 rounded-[40px] bg-paper px-7 pt-12 pb-8 sm:px-12 sm:pt-14 sm:pb-10">
        {profile?.headline && <p className="font-display text-title font-bold">{profile.headline}</p>}
        <p className="mt-2 max-w-[48ch] text-lead">{profile?.intro || (profile ? site.description : site.lead)}</p>
        <p className="mt-7 flex flex-wrap gap-3">
          <Link to="/arsip" className="button button-primary">Baca log</Link>
          <Link to="/tentang" className="button button-quiet">Proyek dan pengalaman</Link>
        </p>
      </div>
    </div>
  );
}
