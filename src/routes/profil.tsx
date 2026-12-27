import { LeafIcon } from '@phosphor-icons/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { ProfileSkeleton } from '~/components/skeletons';
import { ProjectList, TagRow } from '~/components/project-list';
import { Clouds, Scenery, Stars } from '~/components/scenery';
import { apiFetch, type EntrySummary, type Experience, mediaSrcSet, mediaUrl, type Page, type Profile, type ProjectSummary } from '~/lib/api';
import { formatPeriod } from '~/lib/format';
import { plainText, renderMarkdown } from '~/lib/markdown';
import { pageHead, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';

export const Route = createFileRoute('/profil')({
  loader: async () => {
    const [profile, projects, experiences, entries] = await Promise.all([
      apiFetch<{ data: Profile | null }>('/profile'),
      apiFetch<{ data: ProjectSummary[] }>('/projects'),
      apiFetch<{ data: Experience[] }>('/experiences'),
      apiFetch<Page<EntrySummary>>('/entries?per_page=1'),
    ]);
    return { profile: profile.data, projects: projects.data, experiences: experiences.data, entryCount: entries.meta.total };
  },
  head: ({ matches, loaderData }) => {
    const profile = loaderData?.profile;
    return pageHead(siteUrlOf(matches), {
      title: 'Profil',
      description: profile?.intro || plainText(profile?.about_md ?? '') || site.description,
      path: '/profil',
      ...(profile?.photo ? { image: mediaUrl(profile.photo.id) } : {}),
    });
  },
  pendingComponent: ProfileSkeleton,
  component: About,
});

function About() {
  const { profile, projects, experiences, entryCount } = Route.useLoaderData();
  const story = profile?.about_md || profile?.intro;
  return (
    <>
      <section aria-labelledby="judul-profil" className="relative overflow-hidden bg-sky">
        <Stars className="inset-x-0 top-0 h-3/5" /><Clouds />
        <div className="shell relative z-1 grid items-start gap-x-20 gap-y-12 pt-8 pb-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-6">
          <div className="min-w-0">
            <h1 id="judul-profil" className="relative z-10 ml-3 w-fit max-w-[calc(100%-1.5rem)] -rotate-2 animate-sign rounded-panel bg-sign px-6 pt-3 pb-1.5 text-display text-tile-ink sm:ml-8 sm:px-8">Profil</h1>
            <div className="-mt-5 rounded-[40px] bg-paper px-7 pt-14 pb-10 sm:px-12 sm:pt-16 sm:pb-12">
              {/* renderMarkdown mematikan HTML mentah, lihat lib/markdown.ts dan tesnya. */}
              {story ? <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(story) }} /> : <p className="text-lead text-muted">Belum kuisi. Nanti mampir lagi, ya.</p>}
            </div>
          </div>
          <Passport profile={profile} projects={projects.length} entries={entryCount} />
        </div>
        <Scenery className="h-28 sm:h-[max(11rem,11.5vw)]" />
      </section>

      {projects.length > 0 && (
        <section aria-labelledby="judul-proyek" className="shell mt-(--section-gap-s)">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <h2 id="judul-proyek" className="text-section">Proyek Pilihan</h2>
            {projects.length > 3 && <Link to="/proyek" className="button button-quiet">Lihat semua {projects.length} proyek</Link>}
          </div>
          <ProjectList projects={projects.slice(0, 3)} />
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

/** Baris kode seperti di halaman data paspor. Hiasan saja, isinya nama pemilik. */
const passportCode = (name: string) => {
  const letters = name.normalize('NFD').toUpperCase().replace(/[^A-Z ]/g, '').trim().replace(/ +/g, '<');
  return `P<DBLOG<${letters}`.padEnd(60, '<');
};

function Passport({ profile, projects, entries }: { profile: Profile | null; projects: number; entries: number }) {
  const facts = [
    ['Nama', profile?.name, 'text-xl'], ['Pekerjaan', profile?.headline, 'text-lg'],
    ['Proyek', projects || null, 'text-2xl'], ['Catatan', entries || null, 'text-2xl'],
  ].filter(([, value]) => value);
  return (
    <div className="mx-auto w-full max-w-md min-w-0 rounded-panel bg-cover p-2.5 pt-0 text-on-band sm:p-3 sm:pt-0">
      <p className="flex items-center justify-between px-4 py-3 font-display text-2xl font-bold"><span>Paspor</span><LeafIcon aria-hidden size={26} weight="fill" className="text-sign" /></p>
      <div className="overflow-hidden rounded-[22px] bg-raised text-ink">
        <div className="grid grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-4 p-4 sm:gap-5 sm:p-5">
          <div className="relative self-start">
            {profile?.photo ? (
              <img src={mediaUrl(profile.photo.id)} srcSet={mediaSrcSet(profile.photo)} sizes="(min-width: 30rem) 320px, 75vw" alt={profile.photo.alt} width={profile.photo.width} height={profile.photo.height} fetchPriority="high" className="aspect-4/5 w-full rounded-control border-4 border-on-band object-cover" />
            ) : (
              <span aria-hidden className="grid aspect-4/5 w-full place-items-center rounded-control border-4 border-on-band bg-hill text-ink"><LeafIcon size={80} weight="fill" /></span>
            )}
            <span aria-hidden className="absolute -right-3 -bottom-3 grid size-14 -rotate-12 place-items-center rounded-pill border-4 border-raised bg-sign text-tile-ink"><LeafIcon size={26} weight="fill" /></span>
          </div>
          <dl className="space-y-3 self-center">
            {facts.map(([label, value, size]) => <div key={label}><dt className="text-muted">{label}</dt><dd className={`font-display leading-tight font-bold wrap-break-word ${size}`}>{value}</dd></div>)}
          </dl>
        </div>
        {profile && profile.skills.length > 0 && <div className="px-4 pt-2 pb-5 sm:px-5"><TagRow names={profile.skills.slice(0, 8)} label="Keahlian" /></div>}
        <p aria-hidden className="border-t-2 border-dashed border-line bg-paper px-4 py-3 font-code text-sm tracking-widest text-muted sm:px-5"><span className="block overflow-hidden whitespace-nowrap">{passportCode(profile?.name || site.owner)}</span></p>
      </div>
    </div>
  );
}
