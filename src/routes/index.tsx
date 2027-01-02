import { createFileRoute, Link } from '@tanstack/react-router';
import { HomeSkeleton } from '~/components/skeletons';
import { CategoryTiles } from '~/components/category-tiles';
import { GalleryStrip } from '~/components/gallery';
import { EntryList } from '~/components/entry-list';
import { MonthTracker } from '~/components/month-tracker';
import { Clouds, Scenery, Stars } from '~/components/scenery';
import { WeatherStrip } from '~/components/weather-strip';
import { apiFetch, type Category, type DailyHours, type EntrySummary, mediaUrl, type Page, type Profile, type Weather } from '~/lib/api';
import { formatMonth, formatShortDay, todayInJakarta } from '~/lib/format';
import { pageHead, personJsonLd, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';
import { categoryTotals } from '~/lib/tracker';

/** Galeri hanya memuat gambar sebaru ini. Kalau tidak ada, yang tampil gambar terbaru dari kapan pun. */
const GALLERY_DAYS = 30;
/** Beranda hanya cuplikan. Sisanya ada di /galeri. */
const GALLERY_SHOWN = 6;

export const Route = createFileRoute('/')({
  validateSearch: (raw: Record<string, unknown>): { bulan?: string | undefined } =>
    (typeof raw.bulan === 'string' && /^20\d{2}-(0[1-9]|1[0-2])$/.test(raw.bulan) ? { bulan: raw.bulan } : {}),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const now = todayInJakarta();
    const [profile, categories, gallery, recent, months, weather, past] = await Promise.all([
      apiFetch<{ data: Profile | null }>('/profile'),
      apiFetch<{ data: Category[] }>('/categories'),
      apiFetch<Page<EntrySummary>>(`/entries?gallery=true&per_page=${GALLERY_SHOWN}`),
      apiFetch<Page<EntrySummary>>('/entries?per_page=6'),
      apiFetch<{ data: { month: string }[] }>('/archive-months'),
      // Dua ini pelengkap saja. Kalau gagal, beranda tetap tampil tanpa bagian ini.
      apiFetch<{ data: Weather | null }>('/weather').catch(() => ({ data: null })),
      apiFetch<{ data: EntrySummary[] }>(`/on-this-day?date=${now}`).catch(() => ({ data: [] })),
    ]);
    const since = new Date(Date.parse(now) - GALLERY_DAYS * 86_400_000).toISOString().slice(0, 10);
    const fresh = gallery.data.filter(({ entry_date }) => entry_date >= since);
    // Kalender mengikuti bulan catatan terbaru, supaya tidak kosong di awal bulan.
    const home = (recent.data[0]?.entry_date ?? now).slice(0, 7);
    const oldest = months.data.at(-1)?.month ?? home;
    // Bulan di luar jangkauan, misalnya dari tautan lama, kembali ke bulan bawaannya.
    const month = deps.bulan && deps.bulan >= oldest && deps.bulan <= now.slice(0, 7) ? deps.bulan : home;
    const [tracked, hours] = await Promise.all([
      recent.data.length > 0 ? apiFetch<Page<EntrySummary>>(`/entries?per_page=100&month=${month}`).then(({ data }) => data) : [],
      apiFetch<{ data: DailyHours[] }>(`/daily-hours?month=${month}`).then(({ data }) => data, () => []),
    ]);
    return { profile: profile.data, categories: categories.data, gallery: fresh.length > 0 ? fresh : gallery.data, galleryFresh: fresh.length > 0, recent, home, oldest, month, tracked, weather: weather.data, hours, now, past: past.data, recapYear: months.data.some((own) => own.month.startsWith(month.slice(0, 4))) ? month.slice(0, 4) : null };
  },
  head: ({ matches, match, loaderData }) => {
    const profile = loaderData?.profile;
    const siteUrl = siteUrlOf(matches);
    const head = pageHead(siteUrl, {
      title: `${site.name}, log harian ${(profile?.name ?? site.owner).split(' ')[0]}`,
      description: profile?.intro || site.description,
      path: '/',
      ...(profile?.photo ? { image: mediaUrl(profile.photo.id) } : {}),
    });
    // Kalender bulan lain isinya sama dengan arsip bulan itu, jadi tidak perlu masuk Google.
    if (Object.keys(match.search).length) return { ...head, meta: [...head.meta, { name: 'robots', content: 'noindex, follow' }] };
    return profile ? { ...head, scripts: [personJsonLd(siteUrl, profile)] } : head;
  },
  pendingComponent: HomeSkeleton,
  component: Home,
});

function Home() {
  const { profile, categories, gallery, galleryFresh, recent, home, oldest, month, tracked, weather, hours, now, past, recapYear } = Route.useLoaderData();
  const allEntries = recent.meta.total > recent.data.length && <Link to="/arsip" className="button button-quiet">Buka semua {recent.meta.total} catatan</Link>;
  return (
    <>
      <section className="relative overflow-hidden bg-sky">
        {/* Tingginya tetap, supaya bintangnya diam saat kalender ganti jumlah baris. */}
        <Stars className="inset-x-0 top-0 h-200 lg:h-140" /><Clouds />
        <div className="shell relative z-1 grid items-start gap-x-16 gap-y-10 pt-8 pb-10 lg:grid-cols-2 lg:pt-4">
          <Greeting recapYear={recapYear} profile={profile} />
          <div className="panel min-w-0 animate-rise-in p-5 sm:p-7">
            {weather && <WeatherStrip weather={weather} />}
            <MonthTracker month={month} home={home} oldest={oldest} entries={tracked} hours={hours} today={now} />
            <CategoryTiles label={`Catatan ${formatMonth(month)} per kategori`} totals={categoryTotals(categories, tracked)} />
          </div>
        </div>
        <Scenery className="h-28 sm:h-[max(11rem,11.5vw)]" />
      </section>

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
          <p className="panel p-8 text-lead sm:p-12">Belum ada catatan. Sambil nunggu, <Link to="/profil" className="link">lihat proyek dan pengalamanku</Link>.</p>
        )}
      </section>

      {past.length > 0 && (
        <section aria-labelledby="judul-dulu" className="shell mt-(--section-gap)">
          <h2 id="judul-dulu" className="text-section">Hari ini, dulu</h2>
          <p className="mt-3 mb-10 text-lead text-muted">Catatanku tanggal {formatShortDay(now)} di tahun sebelumnya.</p>
          <EntryList entries={past} heading="h3" />
        </section>
      )}

      {gallery.length > 0 && (
        <section aria-labelledby="judul-galeri" className="shell mt-(--section-gap)">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div><h2 id="judul-galeri" className="text-section">Galeri gambar</h2>{galleryFresh && <p className="mt-1 text-muted">Dari {GALLERY_DAYS} hari terakhir.</p>}</div>
            <Link to="/galeri" className="button button-quiet">Lihat semua gambar</Link>
          </div>
          <GalleryStrip entries={gallery} />
        </section>
      )}

    </>
  );
}

/** Balon dialog dengan label nama. Nama pemilik menjadi judul halaman. */
function Greeting({ profile, recapYear }: { profile: Profile | null; recapYear: string | null | undefined }) {
  return (
    // Jaraknya tetap, bukan di tengah kalender, supaya tidak bergeser saat pindah ke bulan yang barisnya beda.
    <div className="min-w-0 lg:mt-24">
      <h1 className="relative z-10 ml-3 w-fit max-w-[calc(100%-1.5rem)] -rotate-2 animate-sign rounded-panel bg-sign px-6 pt-3 pb-1.5 text-name leading-tight text-tile-ink sm:ml-8 sm:px-8">{profile?.name ?? site.owner}</h1>
      <div className="-mt-5 rounded-[40px] bg-paper px-7 pt-12 pb-8 sm:px-12 sm:pt-14 sm:pb-10">
        {profile?.headline && <p className="font-display text-title font-bold">{profile.headline}</p>}
        <p className="mt-2 max-w-[48ch] text-lead">{profile?.intro || (profile ? site.description : site.lead)}</p>
        <p className="mt-7 flex flex-wrap gap-2.5">
          <Link to="/arsip" className="button button-primary px-4">Baca Log</Link>
          {recapYear && <Link to="/rekap/$tahun" params={{ tahun: recapYear }} className="button bg-sign px-4 text-tile-ink hover:brightness-95">Wrapped {recapYear}</Link>}
          <Link to="/rak" className="button button-quiet px-4">Rak Buku</Link>
          <Link to="/profil" className="button button-quiet px-4">Proyek dan Pengalaman</Link>
        </p>
      </div>
    </div>
  );
}
