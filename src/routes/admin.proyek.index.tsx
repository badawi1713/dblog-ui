import { createFileRoute, Link } from '@tanstack/react-router';
import { AdminSkeleton } from '~/components/skeletons';
import { Stamps } from '~/components/stamps';
import { apiFetch, type ProjectSummary } from '~/lib/api';
import { statusLabel } from '~/lib/format';

export const Route = createFileRoute('/admin/proyek/')({
  loader: async () => (await apiFetch<{ data: ProjectSummary[] }>('/admin/projects')).data,
  pendingComponent: AdminSkeleton,
  component: function AdminProjects() {
    const projects = Route.useLoaderData();
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl">Proyek</h1>
          <Link to="/admin/proyek/$id" params={{ id: 'baru' }} className="button button-primary"><span>Tambah<span className="max-sm:sr-only"> proyek</span></span></Link>
        </div>
        {projects.length > 0 ? (
          <ul className="mt-6 divide-y-2 divide-line border-y-2 border-line">
            {projects.map((project) => (
              <li key={project.id} className="group relative flex flex-wrap items-baseline gap-x-4 py-4">
                <div className="min-w-0 flex-1">
                  <Link to="/admin/proyek/$id" params={{ id: project.id }} className="text-lg font-bold wrap-anywhere after:absolute after:inset-0 group-hover:text-primary group-hover:underline">{project.title}</Link>
                  <p className="flex flex-wrap gap-x-3 text-muted"><span>{project.year}</span><span>Urutan {project.position}</span></p>
                </div>
                <span className={project.status === 'publik' ? 'font-bold' : 'text-muted'}>{statusLabel[project.status]}</span>
                <Stamps record={project} className="basis-full" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 border-y-2 border-line py-10 text-lg text-muted">Belum ada proyek. Mulai dari yang paling kamu banggakan.</p>
        )}
      </>
    );
  },
});
