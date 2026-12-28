import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { ListNotice } from '~/components/record-dialog';
import { AdminSkeleton } from '~/components/skeletons';
import { Stamps } from '~/components/stamps';
import { apiFetch, type Experience } from '~/lib/api';
import { formatPeriod } from '~/lib/format';

export const Route = createFileRoute('/admin/pengalaman')({
  loader: async () => (await apiFetch<{ data: Experience[] }>('/admin/experiences')).data,
  pendingComponent: AdminSkeleton,
  component: function AdminExperiences() {
    const experiences = Route.useLoaderData();
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl">Pengalaman</h1>
          <Link to="/admin/pengalaman/$id" params={{ id: 'baru' }} resetScroll={false} className="button button-primary"><span>Tambah<span className="max-sm:sr-only"> pengalaman</span></span></Link>
        </div>
        {experiences.length > 0 ? (
          <ul className="mt-6 divide-y-2 divide-line border-y-2 border-line">
            {experiences.map((item) => (
              <li key={item.id} className="group relative py-4">
                <Link to="/admin/pengalaman/$id" params={{ id: item.id }} resetScroll={false} className="text-lg font-bold wrap-anywhere after:absolute after:inset-0 group-hover:text-primary group-hover:underline">{item.role}, {item.company}</Link>
                <p className="text-muted">{formatPeriod(item.started, item.ended)}</p>
                <Stamps record={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 border-y-2 border-line py-10 text-lg text-muted">Belum ada pengalaman kerja. Mulai dari tempat kerjamu sekarang.</p>
        )}
        <Outlet />
        <ListNotice />
      </>
    );
  },
});
