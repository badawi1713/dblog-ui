import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { MadingTabs } from '~/components/mading-tabs';
import { ListNotice } from '~/components/record-dialog';
import { AdminSkeleton } from '~/components/skeletons';
import { Stamps } from '~/components/stamps';
import { type AdminEvent, apiFetch } from '~/lib/api';
import { formatDay, todayInJakarta } from '~/lib/format';
import { eventKinds } from '~/lib/mading';

export const Route = createFileRoute('/admin/mading/kalender')({
  validateSearch: (raw: Record<string, unknown>): { tahun?: number | undefined } => {
    const year = Number(raw.tahun);
    return Number.isInteger(year) && year >= 2000 && year <= 2100 ? { tahun: year } : {};
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const year = deps.tahun ?? Number(todayInJakarta().slice(0, 4));
    return { year, events: (await apiFetch<{ data: AdminEvent[] }>(`/admin/events?from=${year}-01-01&to=${year}-12-31`)).data };
  },
  pendingComponent: AdminSkeleton,
  component: function AdminEvents() {
    const { year, events } = Route.useLoaderData();
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl">Mading</h1>
          <Link to="/admin/mading/kalender/$id" params={{ id: 'baru' }} resetScroll={false} search={true} className="button button-primary"><span>Tambah<span className="max-sm:sr-only"> Acara</span></span></Link>
        </div>
        <div className="mt-5"><MadingTabs /></div>
        <div className="mt-6 flex items-center gap-3">
          <Link to="/admin/mading/kalender" search={{ tahun: year - 1 }} className="button button-quiet px-4">{year - 1}</Link>
          <h2 className="text-title">{year}</h2>
          <Link to="/admin/mading/kalender" search={{ tahun: year + 1 }} className="button button-quiet px-4">{year + 1}</Link>
        </div>
        {!events.some(({ kind }) => kind === 'libur') && <p className="mt-6 max-w-[60ch] text-muted">Libur nasional {year} belum diisi. Pemerintah biasanya mengumumkannya sekitar September tahun sebelumnya, lalu bisa kamu tambah di sini.</p>}
        <ul className="mt-6 divide-y-2 divide-line border-y-2 border-line">
          {events.map((event) => (
            <li key={event.id} className="group relative flex items-start gap-4 py-4">
              <span aria-hidden className={`mt-1 size-6 shrink-0 rounded-lg ${eventKinds[event.kind].className}`} />
              <div className="min-w-0">
                <Link to="/admin/mading/kalender/$id" params={{ id: event.id }} resetScroll={false} search={true} className="text-lg font-bold wrap-anywhere after:absolute after:inset-0 group-hover:text-primary group-hover:underline">{event.title}</Link>
                <p className="text-muted">{eventKinds[event.kind].label}, {formatDay(event.starts_on)}{event.ends_on === event.starts_on ? '' : ` sampai ${formatDay(event.ends_on)}`}{event.start_time ? `, ${event.start_time.replace(':', '.')}` : ''}</p>
                <Stamps record={event} />
              </div>
            </li>
          ))}
        </ul>
        <Outlet />
        <ListNotice />
      </>
    );
  },
});
