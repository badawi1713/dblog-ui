import { createFileRoute, useRouter } from '@tanstack/react-router';
import { Field } from '~/components/form';
import { SaveBar, useRecordForm } from '~/components/record-form';
import { AdminSkeleton } from '~/components/skeletons';
import { recordLoader, savedSearch } from '~/lib/admin-record';
import { type AdminEvent, apiFetch } from '~/lib/api';
import { todayInJakarta } from '~/lib/format';
import { editableKinds, eventKinds } from '~/lib/mading';

export const Route = createFileRoute('/admin/mading/kalender/$id')({
  validateSearch: savedSearch,
  loader: ({ params }) => recordLoader<AdminEvent>('/admin/events', params.id),
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: AdminSkeleton,
  component: function EventPage() {
    const event = Route.useLoaderData();
    return <EventForm key={event?.id ?? 'baru'} event={event} justCreated={Route.useSearch().tersimpan === true} />;
  },
});

const toForm = (e: AdminEvent | null) => ({
  title: e?.title ?? '', kind: e?.kind ?? 'acara', starts_on: e?.starts_on ?? todayInJakarta(), ends_on: e && e.ends_on !== e.starts_on ? e.ends_on : '', start_time: e?.start_time ?? '', note: e?.note ?? '',
});

function EventForm({ event, justCreated }: { event: AdminEvent | null; justCreated: boolean }) {
  const router = useRouter();
  const record = useRecordForm<ReturnType<typeof toForm>, AdminEvent>({
    initial: toForm(event),
    record: event,
    justCreated,
    save: async (form, saved) => (await apiFetch<{ data: AdminEvent }>(saved ? `/admin/events/${saved.id}` : '/admin/events', {
      method: saved ? 'PUT' : 'POST',
      body: JSON.stringify({ ...form, ends_on: form.ends_on || form.starts_on, start_time: form.start_time || null, ...(saved ? { updated_at: saved.updated_at } : {}) }),
    })).data,
    onCreated: ({ id }) => router.navigate({ to: '/admin/mading/kalender/$id', params: { id }, search: { tersimpan: true }, replace: true, ignoreBlocker: true }),
    remove: async ({ id }) => {
      await apiFetch(`/admin/events/${id}`, { method: 'DELETE' });
      await router.navigate({ to: '/admin/mading/kalender', ignoreBlocker: true });
    },
  });
  const { form, set, saved, details } = record;
  return (
    <form onSubmit={record.submit} noValidate className="max-w-2xl space-y-6">
      <h1 className="text-4xl">{saved ? 'Edit Acara' : 'Acara Baru'}</h1>
      <Field label="Nama acara" errors={details.title}>{(props) => <input {...props} value={form.title} maxLength={120} onChange={(e) => set('title', e.target.value)} className="field text-xl font-bold" />}</Field>
      <Field label="Jenis" errors={details.kind}>{(props) => <select {...props} value={form.kind} onChange={(e) => set('kind', e.target.value as AdminEvent['kind'])} className="field">{editableKinds.map((kind) => <option key={kind} value={kind}>{eventKinds[kind].label}</option>)}</select>}</Field>
      <div className="grid gap-6 sm:grid-cols-3">
        <Field label="Mulai" errors={details.starts_on}>{(props) => <input {...props} type="date" value={form.starts_on} onChange={(e) => set('starts_on', e.target.value)} className="field" />}</Field>
        <Field label="Selesai" hint="Kosongkan kalau cuma sehari." errors={details.ends_on}>{(props) => <input {...props} type="date" value={form.ends_on} onChange={(e) => set('ends_on', e.target.value)} className="field" />}</Field>
        <Field label="Jam" hint="Boleh kosong. Pakai WIB." errors={details.start_time}>{(props) => <input {...props} type="time" value={form.start_time} onChange={(e) => set('start_time', e.target.value)} className="field" />}</Field>
      </div>
      <Field label="Keterangan" hint="Tampil di bawah nama acara. Semua orang bisa baca." errors={details.note}>{(props) => <textarea {...props} value={form.note} rows={3} maxLength={300} onChange={(e) => set('note', e.target.value)} className="field" />}</Field>
      <SaveBar record={record} publicUrl={saved ? `/mading?bulan=${saved.starts_on.slice(0, 7)}#kalender` : undefined} deleting={{ button: 'Hapus Acara', title: 'Hapus acara ini?', text: `"${saved?.title}" akan hilang dari kalender.` }} />
    </form>
  );
}
