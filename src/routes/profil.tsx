import { useEffect, useRef } from 'react';
import { BriefcaseIcon, type Icon, IdentificationCardIcon, LeafIcon, LinkedinLogoIcon, StarIcon } from '@phosphor-icons/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { ProfileSkeleton } from '~/components/skeletons';
import { ZodiacIcon, zodiacs } from '~/components/zodiac-icon';
import { ArrivalStamp } from '~/components/arrival-stamp';
import { PassportMaker } from '~/components/passport-maker';
import { PassportTeam, PokemonTeam } from '~/components/pokemon-team';
import { ProjectList, TagRow } from '~/components/project-list';
import { Clouds, Scenery, Stars } from '~/components/scenery';
import { apiFetch, type EntrySummary, type Experience, mediaSrcSet, mediaUrl, type Page, type Profile, type ProjectSummary, type TeamMember } from '~/lib/api';
import { monthName } from '~/lib/passport-card';
import { formatPeriod, todayInJakarta, withoutEmoji } from '~/lib/format';
import { plainText, renderMarkdown } from '~/lib/markdown';
import { pageHead, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';

export const Route = createFileRoute('/profil')({
  loader: async () => {
    const [profile, projects, experiences, entries, team] = await Promise.all([
      apiFetch<{ data: Profile | null }>('/profile'),
      apiFetch<{ data: ProjectSummary[] }>('/projects'),
      apiFetch<{ data: Experience[] }>('/experiences'),
      apiFetch<Page<EntrySummary>>('/entries?per_page=1'),
      apiFetch<{ data: TeamMember[] }>('/team'),
    ]);
    return { today: todayInJakarta(), profile: profile.data, projects: projects.data, experiences: experiences.data, entryCount: entries.meta.total, team: team.data };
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
  const { today, profile, projects, experiences, entryCount, team } = Route.useLoaderData();
  const story = profile?.about_md || profile?.intro;
  const linkedIn = profile?.links.find(({ url }) => /^https?:\/\/([\w-]+\.)?linkedin\.com\//i.test(url));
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
          <Passport today={today} profile={profile} projects={projects.length} entries={entryCount} team={team} />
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

      {team.length > 0 && <PokemonTeam team={team} />}

      {linkedIn && (
        <section aria-labelledby="judul-kontak" className="shell mt-(--section-gap)">
          <div className="panel flex flex-wrap items-center justify-between gap-x-8 gap-y-6 p-8 sm:p-12">
            <h2 id="judul-kontak" className="text-section">Hubungi aku lewat LinkedIn</h2>
            <a href={linkedIn.url} rel="me noopener" className="button button-primary h-13"><LinkedinLogoIcon aria-hidden size={22} weight="fill" />Buka LinkedIn</a>
          </div>
        </section>
      )}
    </>
  );
}

/** Susunannya terinspirasi halaman paspor di gim desa: foto berlabel, data bergaris, dan pemandangan samar. Semua gambarnya digambar sendiri. */
/** Ukurannya mengikuti lebar kolom data, supaya nama pemilik muat sebaris. Ikonnya sejajar dengan baris pertama. */
const rowText = 'text-[clamp(1rem,10cqw,1.125rem)] leading-snug';
const Row = ({ icon: Icon, className = rowText, children }: { icon: Icon; className?: string; children: string }) => (
  <dd className={`flex gap-1.5 font-bold ${className}`}>
    <span className="flex h-[1lh] shrink-0 items-center text-primary"><Icon aria-hidden size={18} weight="fill" /></span>
    <span className="min-w-0 wrap-break-word">{children}</span>
  </dd>
);

/** Di HP paspornya ada di bawah layar, jadi animasinya ditahan sampai kartunya terlihat. Tanpa JavaScript, animasinya tetap selesai sendiri. */
function useTossInView() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const card = ref.current!;
    const box = card.getBoundingClientRect();
    if (box.top < innerHeight * 0.7 && box.bottom > 0) return;
    const opening = card.getAnimations({ subtree: true }).filter((animation) => animation instanceof CSSAnimation && ['toss', 'sticker', 'stamp'].includes(animation.animationName));
    if (!opening.length) return;
    for (const animation of opening) { animation.pause(); animation.currentTime = 0; }
    const play = () => { observer.disconnect(); for (const animation of opening) animation.play(); };
    const observer = new IntersectionObserver(([entry]) => entry!.isIntersecting && play(), { threshold: 0.3 });
    observer.observe(card);
    return play;
  }, []);
  return ref;
}

function Passport({ today, profile, projects, entries, team }: { today: string; profile: Profile | null; projects: number; entries: number; team: TeamMember[] }) {
  const card = useTossInView();
  const badge = profile ? profile.passport_badge : 'Warga db-log';
  const sign = profile?.zodiac;
  const born = profile?.age ? `${profile.age} Tahun` : profile?.month ? monthName(profile.month) : '';
  const counts = [projects && `${projects} proyek`, entries && `${entries} catatan`].filter(Boolean).join(', ');
  return (
    <div ref={card} className="mx-auto w-full max-w-md min-w-0">
    <div className="relative animate-toss rounded-panel bg-cover p-2.5 pt-0 text-on-band sm:p-3 sm:pt-0">
      <p className="flex items-center gap-4 px-6 py-3 font-display text-2xl font-bold before:h-0.5 before:flex-1 before:rounded-pill before:bg-on-band/40 after:h-0.5 after:flex-1 after:rounded-pill after:bg-on-band/40"><span>Paspor</span></p>
      <div className="overflow-hidden rounded-[22px] bg-raised text-ink">
        <div className="relative grid grid-cols-[minmax(0,11fr)_minmax(0,13fr)] items-center gap-4 bg-moss p-4 pb-15 sm:gap-6 sm:p-5 sm:pb-7">
          <svg aria-hidden viewBox="0 0 200 110" className="absolute right-0 bottom-0 w-3/5 fill-raised opacity-45">
            <path d="M0 110Q60 66 120 84T200 72V110Z" /><rect x="169" y="74" width="6" height="20" rx="3" />
            <circle cx="172" cy="68" r="11" /><circle cx="163.5" cy="75" r="7.5" /><circle cx="180.5" cy="75" r="7.5" />
          </svg>
          <div className="relative">
            {profile?.photo ? (
              <img src={mediaUrl(profile.photo.id)} srcSet={mediaSrcSet(profile.photo)} sizes="(min-width: 30rem) 320px, 75vw" alt={profile.photo.alt} width={profile.photo.width} height={profile.photo.height} fetchPriority="high" className="aspect-4/5 w-full rounded-panel border-6 border-on-band object-cover" />
            ) : (
              <span aria-hidden className="grid aspect-4/5 w-full place-items-center rounded-panel border-6 border-on-band bg-hill text-ink"><LeafIcon size={80} weight="fill" /></span>
            )}
            {badge && <p className="absolute -bottom-3 left-1/2 flex w-max -translate-x-1/2 -rotate-4 animate-sticker items-center gap-1.5 rounded-lg border-2 border-tile-ink bg-on-band px-2 py-1 text-sm font-bold max-[22rem]:gap-1 max-[22rem]:px-1.5 max-[22rem]:text-xs text-tile-ink outline-2 sm:px-2.5 sm:text-base outline-on-band"><LeafIcon aria-hidden size={18} weight="fill" className="shrink-0" />{badge}</p>}
          </div>
          <div className="relative min-w-0">
            {profile?.greeting && (
              <p className="relative mb-4 w-fit max-w-full rounded-image bg-raised px-3.5 py-2 text-lg leading-snug font-bold wrap-break-word">
                {/* Ekornya mengisi sudut kiri bawah balon, lalu meruncing ke arah foto. */}
                <svg aria-hidden viewBox="0 0 26 27" className="absolute -bottom-1.5 -left-1.5 w-6.5 fill-raised"><path d="M6 0Q6 18 0 26Q13 27 22 21H26V0Z" /></svg>
                <span className="relative">{profile.greeting}</span>
              </p>
            )}
            <dl className="@container divide-y-2 divide-ink/15">
              {profile?.favorite && <div className="pb-3"><dt className="sr-only">Makanan atau minuman favorit</dt><Row icon={StarIcon}>{withoutEmoji(profile.favorite)}</Row></div>}
              {profile?.headline && <div className="py-3 first:pt-0"><dt className="sr-only">Pekerjaan</dt><Row icon={BriefcaseIcon}>{profile.headline}</Row></div>}
              <div className="py-3"><dt className="sr-only">Nama</dt><Row icon={IdentificationCardIcon} className="font-display text-[clamp(1.0625rem,13cqw,1.5rem)] leading-tight">{profile?.name || site.owner}</Row></div>
              {sign && <div className="pt-3"><dt className="sr-only">Zodiak dan umur</dt><dd className={`flex items-center gap-1.5 font-bold ${rowText}`}><span className="text-primary" title={zodiacs[sign].name}><ZodiacIcon sign={sign} size={18} />{born && <span className="sr-only">{zodiacs[sign].name}, </span>}</span>{born || zodiacs[sign].name}</dd></div>}
            </dl>
          </div>
          <ArrivalStamp date={today} className="absolute right-1 -bottom-2 size-18 animate-stamp sm:right-1.5 sm:-bottom-4 sm:size-21" />
        </div>
        {profile && profile.skills.length > 0 && <div className="px-4 py-5 sm:px-5"><TagRow names={profile.skills.slice(0, 8)} label="Keahlian" /></div>}
        {team.length > 0 && <PassportTeam team={team} />}
        <p className="flex items-center gap-4 border-t-2 border-dashed border-line px-4 py-3 text-muted sm:px-5">
          <span className="shrink-0">{counts || site.name}</span>
          <span aria-hidden className="h-6 min-w-0 flex-1 overflow-hidden text-right font-code tracking-[0.35em] break-all">{'<'.repeat(24)}</span>
        </p>
      </div>
      <PassportMaker className="absolute right-4 -bottom-7" />
    </div>
    </div>
  );
}
