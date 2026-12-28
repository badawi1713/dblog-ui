import { createFileRoute } from '@tanstack/react-router';
import { Field } from '~/components/form';
import { MissingRecord, RecordDialog, useBackToList } from '~/components/record-dialog';
import { useRecordForm } from '~/components/record-form';
import { recordLoader } from '~/lib/admin-record';
import { apiFetch, type Experience } from '~/lib/api';

export const Route = createFileRoute('/admin/pengalaman/$id')({
  loader: ({ params }) => recordLoader<Experience>('/admin/experiences', params.id),
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: () => null,
  notFoundComponent: () => <MissingRecord list="/admin/pengalaman" />,
  component: function ExperiencePage() {
    const item = Route.useLoaderData();
    return <ExperienceForm key={item?.id ?? 'baru'} item={item} />;
  },
});

const toForm = (item: Experience | null) => ({
  company: item?.company ?? '', role: item?.role ?? '', started: item?.started ?? '', ended: item?.ended ?? '', summary: item?.summary ?? '',
});

function ExperienceForm({ item }: { item: Experience | null }) {
  const { done } = useBackToList('/admin/pengalaman');
  const record = useRecordForm<ReturnType<typeof toForm>, Experience>({
    initial: toForm(item),
    record: item,
    save: async (form, saved) => (await apiFetch<{ data: Experience }>(saved ? `/admin/experiences/${saved.id}` : '/admin/experiences', {
      method: saved ? 'PUT' : 'POST',
      body: JSON.stringify({ ...form, ended: form.ended || null, ...(saved ? { updated_at: saved.updated_at } : {}) }),
    })).data,
    onSaved: ({ role, company }) => done(`Tersimpan: ${role}, ${company}`),
    remove: async ({ id, role, company }) => {
      await apiFetch(`/admin/experiences/${id}`, { method: 'DELETE' });
      await done(`Dihapus: ${role}, ${company}`);
    },
  });
  const { form, set, saved, details } = record;
  const text = (key: keyof typeof form) => ({ value: form[key], onChange: (e: { target: { value: string } }) => set(key, e.target.value) });
  return (
    <RecordDialog title={saved ? 'Edit pengalaman' : 'Pengalaman baru'} list="/admin/pengalaman" record={record} deleting={{ button: 'Hapus pengalaman', title: 'Hapus pengalaman ini?', text: `"${saved?.role}, ${saved?.company}" akan hilang dari halaman Profil.` }}>
      <p className="text-muted">Begitu disimpan, langsung muncul di halaman Profil.</p>
      <Field label="Posisi" errors={details.role}>{(props) => <input {...props} {...text('role')} maxLength={120} className="field" />}</Field>
      <Field label="Tempat" errors={details.company}>{(props) => <input {...props} {...text('company')} maxLength={120} className="field" />}</Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Mulai" hint="Tahun dan bulan, misalnya 2021-03." errors={details.started}>{(props) => <input {...props} {...text('started')} type="month" className="field" />}</Field>
        <Field label="Selesai" hint="Kosongkan kalau masih kerja di sana." errors={details.ended}>{(props) => <input {...props} {...text('ended')} type="month" className="field" />}</Field>
      </div>
      <Field label="Yang dikerjakan" errors={details.summary}>{(props) => <textarea {...props} {...text('summary')} rows={4} maxLength={600} className="field" />}</Field>
    </RecordDialog>
  );
}
