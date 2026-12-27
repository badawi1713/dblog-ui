import { LeafIcon } from '@phosphor-icons/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { CategoryTile } from '~/components/category';
import { EntryList } from '~/components/entry-list';
import { MonthTracker } from '~/components/month-tracker';
import { ProjectList, TagRow } from '~/components/project-list';
import { Clouds, Scenery } from '~/components/scenery';
import { apiFetch, type EntrySummary, type Experience, mediaUrl, type Page, type Profile, type ProjectSummary } from '~/lib/api';
import { categoryLabel, formatMonth, formatPeriod } from '~/lib/format';
import { pageHead, personJsonLd, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';
import { categoryTotals } from '~/lib/tracker';

export const Route = createFileRoute('/')({
  loader: async () => {
    const [profile, projects, experiences, gallery, recent] = await Promise.all([
      apiFetch<{ data: Profile | null }>('/profile'),
      apiFetch<{ data: ProjectSummary[] }>('/projects'),
      apiFetch<{ data: Experience[] }>('/experiences'),
      apiFetch<Page<EntrySummary>>('/entries?category=gambar&has_cover=true&per_page=6'),
      apiFetch<Page<EntrySummary>>('/entries?per_page=4'),
    ]);
    // Kalender mengikuti bulan catatan terbaru, supaya tidak kosong di awal bulan.
    const month = recent.data[0]?.entry_date.slice(0, 7) ?? null;
    const tracked = month ? (await apiFetch<Page<EntrySummary>>(`/entries?per_page=100&month=${month}`)).data : [];
    return { profile: profile.data, projects: projects.data, experiences: experiences.data, gallery: gallery.data, recent, month, tracked };
  },
  head: ({ matches, loaderData }) => {
    const profile = loaderData?.profile;
    const siteUrl = siteUrlOf(matches);
    const head = pageHead(siteUrl, {
      title: profile ? [profile.name, profile.headline].filter(Boolean).join(', ') : site.name,
      description: profile?.intro || site.description,
      path: '/',
      ...(profile?.photo ? { image: mediaUrl(profile.photo.id) } : {}),
    });
    return profile ? { ...head, scripts: [personJsonLd(siteUrl, profile)] } : head;
  },
  component: Home,
});

function Home() {
  const { profile, projects, experiences, gallery, recent, month, tracked } = Route.useLoaderData();
  return (
    <>
      <section className="relative overflow-hidden bg-sky">
        <Clouds />
        <div className="shell relative grid items-center gap-x-20 gap-y-12 pt-8 pb-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-6">
          <Greeting profile={profile} hasProjects={projects.length > 0} />
          <Passport profile={profile} projects={projects.length} entries={recent.meta.total} />
        </div>
        <Scenery className="relative h-28 sm:h-44" />
      </section>

      {projects.length > 0 && (
        <section id="proyek" aria-labelledby="judul-proyek" className="shell mt-(--section-gap-s) scroll-mt-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <h2 id="judul-proyek" className="text-section">Proyek pilihan</h2>
            {projects.length > 5 && <Link to="/proyek" className="button button-quiet">Lihat semua {projects.length} proyek</Link>}
          </div>
          <ProjectList projects={projects.slice(0, 5)} />
        </section>
      )}

      {experiences.length > 0 && (
        <section aria-labelledby="judul-pengalaman" className="scallop stripes mt-(--section-gap) [--edge:var(--color-sun)]">
          <div className="shell grid gap-x-20 gap-y-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <h2 id="judul-pengalaman" className="text-section">Pengalaman kerja</h2>
            <ol className="space-y-4">
              {experiences.map((item) => (
                <li key={item.id} className="rounded-panel bg-paper px-6 py-5 sm:px-8 sm:py-6">
                  <h3 className="text-title">{item.role}</h3>
                  <p className="flex flex-wrap gap-x-4 text-lg"><span className="font-bold">{item.company}</span><span className="text-muted">{formatPeriod(item.started, item.ended)}</span></p>
                  {item.summary && <p className="mt-3 max-w-[65ch] text-lg whitespace-pre-line">{item.summary}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section aria-labelledby="judul-galeri" className="shell mt-(--section-gap)">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <h2 id="judul-galeri" className="text-section">Galeri gambar</h2>
            <Link to="/arsip" search={{ kategori: 'gambar' }} className="button button-quiet">Lihat semua gambar</Link>
          </div>
          {/* Kolom, bukan grid berukuran sama, supaya gambar tegak dan melebar tampil utuh. */}
          <ul className="gap-6 sm:columns-2 lg:columns-3">
            {gallery.map((entry) => (
              <li key={entry.id} className="panel group relative mb-6 break-inside-avoid overflow-hidden p-3 hover:border-primary">
                <img src={mediaUrl(entry.cover!.id)} alt={entry.cover!.alt} width={entry.cover!.width} height={entry.cover!.height} loading="lazy" className="h-auto w-full rounded-image" />
                <h3 className="px-3 pt-4 pb-2 text-xl"><Link to="/catatan/$slug" params={{ slug: entry.slug }} className="after:absolute after:inset-0 group-hover:underline">{entry.title}</Link></h3>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="judul-jurnal" className="scallop mt-(--section-gap) [--edge:var(--color-moss)]">
        <div className="shell py-16 sm:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <h2 id="judul-jurnal" className="text-section">Jurnal harian</h2>
            {month && <Link to="/arsip" className="button button-quiet">Buka semua {recent.meta.total} catatan</Link>}
          </div>
          {month ? (
            <div className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
              <div className="panel p-5 sm:p-8">
                <MonthTracker month={month} entries={tracked} />
                <ul aria-label={`Catatan ${formatMonth(month)} per kategori`} className="mt-8 grid grid-cols-5 gap-2 border-t-2 border-line pt-6">
                  {categoryTotals(tracked).map(({ category, count }) => (
                    <li key={category}>
                      <Link to="/arsip" search={{ kategori: category }} className="group/tile flex flex-col items-center gap-1.5 rounded-control text-center active:translate-y-px">
                        <CategoryTile category={category} className="size-13 rounded-image outline-ink group-hover/tile:outline-2 sm:size-16" size={30} />
                        <span className="text-sm leading-tight font-bold sm:text-base">{categoryLabel[category]}<span className="block font-semibold text-muted">{count}</span></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <EntryList entries={recent.data} heading="h3" />
            </div>
          ) : (
            <p className="text-lead">Catatan pertama akan muncul di sini setelah diterbitkan.</p>
          )}
        </div>
      </section>

      {profile && profile.links.length > 0 && (
        <section aria-labelledby="judul-kontak" className="shell mt-(--section-gap)">
          <div className="panel flex flex-wrap items-center justify-between gap-8 p-8 sm:p-12">
            <h2 id="judul-kontak" className="text-section">Hubungi {profile.name.split(' ')[0]}</h2>
            <ul className="flex flex-wrap gap-3">
              {profile.links.map((link) => <li key={link.url}><a href={link.url} rel="me noopener" className="button button-primary h-13">{link.label}</a></li>)}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

/** Balon dialog dengan label nama. Nama pemilik menjadi judul halaman. */
function Greeting({ profile, hasProjects }: { profile: Profile | null; hasProjects: boolean }) {
  return (
    <div className="min-w-0">
      <h1 className="relative z-10 ml-3 w-fit max-w-[calc(100%-1.5rem)] -rotate-2 rounded-panel bg-pokemon px-6 pt-3 pb-1.5 text-display text-tile-ink sm:ml-8 sm:px-8">{profile?.name ?? site.headline}</h1>
      <div className="-mt-5 rounded-[40px] bg-paper px-7 pt-12 pb-8 sm:px-12 sm:pt-14 sm:pb-10">
        {profile?.headline && <p className="font-display text-title font-bold">{profile.headline}</p>}
        <p className="mt-2 max-w-[48ch] text-lead">{profile?.intro || (profile ? site.description : site.lead)}</p>
        <p className="mt-7 flex flex-wrap gap-3">
          {hasProjects && <a href="#proyek" className="button button-primary">Lihat proyek</a>}
          <Link to="/arsip" className={`button ${hasProjects ? 'button-quiet' : 'button-primary'}`}>Baca jurnal</Link>
        </p>
      </div>
    </div>
  );
}

function Passport({ profile, projects, entries }: { profile: Profile | null; projects: number; entries: number }) {
  const facts = [['Proyek', projects], ['Catatan', entries]].filter(([, count]) => Number(count) > 0);
  return (
    <div className="mx-auto w-full max-w-md overflow-hidden rounded-panel border-4 border-paper bg-raised">
      <p className="stripes flex items-center gap-2 bg-primary px-6 py-3 font-display text-xl font-bold text-on-primary"><LeafIcon aria-hidden size={24} weight="fill" />{site.name}</p>
      <div className="p-6">
        {profile?.photo ? (
          <img src={mediaUrl(profile.photo.id)} alt={profile.photo.alt} width={profile.photo.width} height={profile.photo.height} fetchPriority="high" className="aspect-5/4 w-full rounded-image object-cover" />
        ) : (
          <span aria-hidden className="grid aspect-5/4 w-full place-items-center rounded-image bg-hill text-tile-ink"><LeafIcon size={112} weight="fill" /></span>
        )}
        {facts.length > 0 && (
          <dl className="mt-5 grid grid-cols-2 gap-3">
            {facts.map(([label, count]) => <div key={label} className="flex items-baseline justify-between rounded-control bg-paper px-4 py-2"><dt className="text-muted">{label}</dt><dd className="font-display text-2xl font-bold">{count}</dd></div>)}
          </dl>
        )}
        {profile && profile.skills.length > 0 && <div className="mt-4"><TagRow names={profile.skills.slice(0, 8)} label="Keahlian" /></div>}
      </div>
    </div>
  );
}
