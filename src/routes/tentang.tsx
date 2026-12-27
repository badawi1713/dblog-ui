import { createFileRoute } from '@tanstack/react-router';
import { TagRow } from '~/components/project-list';
import { apiFetch, mediaUrl, type Profile } from '~/lib/api';
import { plainText, renderMarkdown } from '~/lib/markdown';
import { pageHead, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';

export const Route = createFileRoute('/tentang')({
  loader: async () => (await apiFetch<{ data: Profile | null }>('/profile')).data,
  head: ({ matches, loaderData: profile }) => pageHead(siteUrlOf(matches), {
    title: profile ? `Tentang ${profile.name}` : 'Tentang',
    description: profile?.intro || plainText(profile?.about_md ?? '') || site.description,
    path: '/tentang',
  }),
  component: About,
});

function About() {
  const profile = Route.useLoaderData();
  return (
    <div className="shell grid gap-x-20 gap-y-10 pt-8 sm:pt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
      <div className="space-y-8">
        <h1 className="text-display">Tentang</h1>
        {profile?.photo && <img src={mediaUrl(profile.photo.id)} alt={profile.photo.alt} width={profile.photo.width} height={profile.photo.height} className="h-auto w-full max-w-md rounded-panel" />}
        {profile && profile.skills.length > 0 && <TagRow names={profile.skills} label="Keahlian" />}
      </div>
      <div className="min-w-0">
        {profile?.about_md || profile?.intro ? (
          <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(profile.about_md || profile.intro) }} />
        ) : (
          <p className="text-lead text-muted">Halaman ini belum diisi.</p>
        )}
        {profile && profile.links.length > 0 && (
          <ul aria-label="Kontak" className="mt-12 flex flex-wrap gap-3">
            {profile.links.map((link) => <li key={link.url}><a href={link.url} rel="me noopener" className="button button-quiet">{link.label}</a></li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
