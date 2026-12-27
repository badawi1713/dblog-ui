import { createFileRoute } from '@tanstack/react-router';
import { ProjectsSkeleton } from '~/components/skeletons';
import { ProjectList } from '~/components/project-list';
import { apiFetch, type ProjectSummary } from '~/lib/api';
import { pageHead, siteUrlOf } from '~/lib/seo';

export const Route = createFileRoute('/proyek/')({
  loader: async () => (await apiFetch<{ data: ProjectSummary[] }>('/projects')).data,
  head: ({ matches }) => pageHead(siteUrlOf(matches), { title: 'Proyek', description: 'Proyek yang pernah kukerjakan, lengkap dengan peran dan teknologinya.', path: '/proyek' }),
  pendingComponent: ProjectsSkeleton,
  component: function Projects() {
    const projects = Route.useLoaderData();
    return (
      <div className="shell pt-8 sm:pt-16">
        <h1 className="mb-12 text-display">Proyek</h1>
        {projects.length > 0 ? <ProjectList projects={projects} heading="h2" /> : <p className="text-lead text-muted">Belum ada proyek di sini.</p>}
      </div>
    );
  },
});
