import { createFileRoute, useRouter } from '@tanstack/react-router';
import { AdminSkeleton } from '~/components/skeletons';
import { BodyField } from '~/components/body-field';
import { Field } from '~/components/form';
import { errorsOf, PictureField, SaveBar, splitNames, usePicture, useRecordForm } from '~/components/record-form';
import { StatusField } from '~/components/status-field';
import { apiFetch, type ProjectDetail } from '~/lib/api';
import { recordLoader, savedSearch } from '~/lib/admin-record';

export const Route = createFileRoute('/admin/proyek/$id')({
  validateSearch: savedSearch,
  loader: ({ params }) => recordLoader<ProjectDetail>('/admin/projects', params.id),
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: AdminSkeleton,
  component: function ProjectPage() {
    const project = Route.useLoaderData();
    return <ProjectForm key={project?.id ?? 'baru'} project={project} justCreated={Route.useSearch().tersimpan === true} />;
  },
});

const toForm = (p: ProjectDetail | null) => ({
  title: p?.title ?? '', summary: p?.summary ?? '', role: p?.role ?? '', year: String(p?.year ?? new Date().getFullYear()),
  stack: p?.stack.join(', ') ?? '', url: p?.url ?? '', repo_url: p?.repo_url ?? '', body_md: p?.body_md ?? '',
  status: p?.status ?? 'privat', position: String(p?.position ?? 0), cover: p?.cover ?? null,
});

function ProjectForm({ project, justCreated }: { project: ProjectDetail | null; justCreated: boolean }) {
  const router = useRouter();
  const record = useRecordForm<ReturnType<typeof toForm>, ProjectDetail>({
    initial: toForm(project),
    record: project,
    justCreated,
    save: async ({ cover, stack, year, position, ...form }, saved) => (await apiFetch<{ data: ProjectDetail }>(saved ? `/admin/projects/${saved.id}` : '/admin/projects', {
      method: saved ? 'PUT' : 'POST',
      body: JSON.stringify({
        ...form, url: form.url.trim(), repo_url: form.repo_url.trim(), stack: splitNames(stack), year: Number(year), position: Number(position), cover_id: cover?.id ?? null,
        ...(saved ? { updated_at: saved.updated_at } : {}),
      }),
    })).data,
    onCreated: ({ id }) => router.navigate({ to: '/admin/proyek/$id', params: { id }, search: { tersimpan: true }, replace: true, ignoreBlocker: true }),
    remove: async ({ id }) => {
      await apiFetch(`/admin/projects/${id}`, { method: 'DELETE' });
      await router.navigate({ to: '/admin/proyek', ignoreBlocker: true });
    },
  });
  const { form, set, saved, details } = record;
  const cover = usePicture('Gambar proyek', (image) => set('cover', image));
  const text = (key: 'title' | 'summary' | 'role' | 'year' | 'stack' | 'url' | 'repo_url' | 'position') => ({ value: form[key], onChange: (e: { target: { value: string } }) => set(key, e.target.value) });
  return (
    <>
      <form onSubmit={record.submit} inert={record.frozen} noValidate className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <h1 className="text-4xl">{saved ? 'Edit proyek' : 'Proyek baru'}</h1>
          <Field label="Nama proyek" errors={details.title}>{(props) => <input {...props} {...text('title')} maxLength={120} className="field text-xl font-bold" />}</Field>
          <Field label="Ringkasan" hint="Satu atau dua kalimat. Muncul di daftar proyek dan hasil pencarian Google." errors={details.summary}>
            {(props) => <textarea {...props} {...text('summary')} rows={2} maxLength={300} className="field" />}
          </Field>
          <BodyField label="Cerita proyek" value={form.body_md} onChange={(value) => set('body_md', value)} errors={details.body_md} />
        </div>
        <div className="space-y-6 lg:pt-[60px]">
          <StatusField value={form.status} onChange={(status) => set('status', status)} />
          <PictureField label="Gambar proyek" noun="gambar" value={form.cover} errors={details.cover_id} onOpen={cover.open} onClear={() => set('cover', null)} />
          <Field label="Peran" hint="Misalnya: Frontend, dari desain sampai rilis." errors={details.role}>{(props) => <input {...props} {...text('role')} maxLength={80} className="field" />}</Field>
          <Field label="Tahun" errors={details.year}>{(props) => <input {...props} {...text('year')} inputMode="numeric" maxLength={4} className="field" />}</Field>
          <Field label="Teknologi" hint="Pisahkan pakai koma." errors={errorsOf(details, 'stack')}>{(props) => <input {...props} {...text('stack')} className="field" />}</Field>
          <Field label="Link website" errors={details.url}>{(props) => <input {...props} {...text('url')} type="url" placeholder="https://" className="field" />}</Field>
          <Field label="Link source code" errors={details.repo_url}>{(props) => <input {...props} {...text('repo_url')} type="url" placeholder="https://" className="field" />}</Field>
          <Field label="Urutan" hint="Angka kecil muncul duluan." errors={details.position}>{(props) => <input {...props} {...text('position')} inputMode="numeric" maxLength={3} className="field" />}</Field>
        </div>
        <SaveBar record={record} publicUrl={saved?.status === 'publik' && `/proyek/${saved.slug}`}
          deleting={{ button: 'Hapus proyek', title: 'Hapus proyek ini?', text: `"${saved?.title}" akan hilang dari website dan dari daftar admin.` }} />
      </form>
      {cover.dialog}
    </>
  );
}
