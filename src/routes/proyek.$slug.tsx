import { BackLink } from '~/components/back-link';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { TagRow } from '~/components/project-list';
import { ApiError, apiFetch, mediaSrcSet, mediaUrl, type ProjectDetail } from '~/lib/api';
import { plainText, renderMarkdown } from '~/lib/markdown';
import { pageHead, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';

export const Route = createFileRoute('/proyek/$slug')({
  loader: async ({ params }) => {
    try {
      return (await apiFetch<{ data: ProjectDetail }>(`/projects/${encodeURIComponent(params.slug)}`)).data;
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound();
      throw error;
    }
  },
  head: ({ matches, loaderData: project }) => (project ? pageHead(siteUrlOf(matches), {
    title: project.title,
    description: project.summary || plainText(project.body_md) || site.description,
    path: `/proyek/${project.slug}`,
    type: 'article',
    ...(project.cover ? { image: mediaUrl(project.cover.id) } : {}),
  }) : {}),
  component: ProjectPage,
});

function ProjectPage() {
  const project = Route.useLoaderData();
  const facts = [['Tahun', String(project.year)], ['Peran', project.role]].filter(([, value]) => value);
  return (
    <article className="shell pt-4 sm:pt-8">
      <BackLink to="/proyek" className="mb-4 sm:mb-6" />
      <header className="max-w-5xl">
        <h1 className="text-display">{project.title}</h1>
        {project.summary && <p className="mt-6 max-w-[50ch] text-lead text-muted">{project.summary}</p>}
      </header>
      {project.cover && <img src={mediaUrl(project.cover.id)} srcSet={mediaSrcSet(project.cover)} sizes="(min-width: 90rem) 1232px, 100vw" alt={project.cover.alt} width={project.cover.width} height={project.cover.height} fetchPriority="high" className="mt-10 h-auto max-h-[80dvh] w-full rounded-panel object-cover sm:mt-14" />}
      <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <aside aria-label="Tentang proyek" className="panel h-fit p-6 sm:p-8 lg:order-last">
          <dl className="space-y-4">
            {facts.map(([label, value]) => <div key={label}><dt className="text-muted">{label}</dt><dd className="text-lg font-bold">{value}</dd></div>)}
          </dl>
          {project.stack.length > 0 && <div className="mt-6"><TagRow names={project.stack} label="Teknologi" /></div>}
          {(project.url || project.repo_url) && (
            <p className="mt-8 flex flex-wrap gap-3">
              {project.url && <a href={project.url} rel="noopener" className="button button-primary">Buka website</a>}
              {project.repo_url && <a href={project.repo_url} rel="noopener" className="button button-quiet">Lihat kode</a>}
            </p>
          )}
        </aside>
        {/* renderMarkdown mematikan HTML mentah, lihat lib/markdown.ts dan tesnya. */}
        <div className="prose min-w-0" dangerouslySetInnerHTML={{ __html: renderMarkdown(project.body_md) }} />
      </div>
    </article>
  );
}
