import { createFileRoute, useRouter } from '@tanstack/react-router';
import { AdminSkeleton } from '~/components/skeletons';
import { CategoryTile } from '~/components/category';
import { Field } from '~/components/form';
import { SaveBar, useRecordForm } from '~/components/record-form';
import { recordLoader, savedSearch } from '~/lib/admin-record';
import { type AdminCategory, apiFetch } from '~/lib/api';
import { categoryColors, categoryIcons } from '~/lib/category-look';

export const Route = createFileRoute('/admin/kategori/$id')({
  validateSearch: savedSearch,
  loader: ({ params }) => recordLoader<AdminCategory>('/admin/categories', params.id),
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: AdminSkeleton,
  component: function CategoryPage() {
    const category = Route.useLoaderData();
    return <CategoryForm key={category?.id ?? 'baru'} category={category} justCreated={Route.useSearch().tersimpan === true} />;
  },
});

const toForm = (c: AdminCategory | null) => ({
  name: c?.name ?? '', icon: c?.icon ?? 'heart', color: c?.color ?? 'sky', position: String(c?.position ?? 99), show_in_gallery: c?.show_in_gallery ?? false,
});
const choice = 'relative grid place-items-center rounded-control border-2 border-transparent hover:border-field has-checked:border-primary has-checked:bg-moss has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary';

function CategoryForm({ category, justCreated }: { category: AdminCategory | null; justCreated: boolean }) {
  const router = useRouter();
  const record = useRecordForm<ReturnType<typeof toForm>, AdminCategory>({
    initial: toForm(category),
    record: category,
    justCreated,
    save: async (form, saved) => (await apiFetch<{ data: AdminCategory }>(saved ? `/admin/categories/${saved.id}` : '/admin/categories', {
      method: saved ? 'PUT' : 'POST',
      // Isian kosong menjadi null, supaya API menolaknya alih-alih menganggapnya 0.
      body: JSON.stringify({ ...form, position: form.position.trim() ? Number(form.position) : null, ...(saved ? { updated_at: saved.updated_at } : {}) }),
    })).data,
    onCreated: ({ id }) => router.navigate({ to: '/admin/kategori/$id', params: { id }, search: { tersimpan: true }, replace: true, ignoreBlocker: true }),
    remove: async ({ id }) => {
      await apiFetch(`/admin/categories/${id}`, { method: 'DELETE' });
      await router.navigate({ to: '/admin/kategori', ignoreBlocker: true });
    },
  });
  const { form, set, saved, details } = record;
  return (
    <form onSubmit={record.submit} noValidate className="max-w-2xl space-y-8">
      <h1 className="flex items-center gap-4 text-4xl"><CategoryTile category={form} className="size-16 rounded-image" size={36} />{saved ? 'Edit kategori' : 'Kategori baru'}</h1>
      <Field label="Nama" hint="Muncul di beranda dan halaman Log." errors={details.name}>{(props) => <input {...props} value={form.name} maxLength={24} onChange={(e) => set('name', e.target.value)} className="field text-xl font-bold" />}</Field>
      <fieldset>
        <legend className="mb-2 font-bold">Ikon</legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-1.5">
          {Object.entries(categoryIcons).map(([key, { Icon, label }]) => (
            <label key={key} className={`${choice} min-h-18 cursor-pointer content-center gap-1 p-1 text-center text-sm`}>
              <input type="radio" name="icon" value={key} checked={form.icon === key} onChange={() => set('icon', key)} className="absolute inset-0 cursor-pointer appearance-none rounded-control outline-none" />
              <Icon aria-hidden size={28} weight="fill" />{label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">Warna</legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-1.5">
          {Object.entries(categoryColors).map(([key, { className, label }]) => (
            <label key={key} className={`${choice} min-h-18 cursor-pointer content-center gap-1 p-1 text-center text-sm`}>
              <input type="radio" name="color" value={key} checked={form.color === key} onChange={() => set('color', key)} className="absolute inset-0 cursor-pointer appearance-none rounded-control outline-none" />
              <span aria-hidden className={`size-8 rounded-control ${className}`} />{label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex min-h-11 cursor-pointer items-start gap-3">
        <input type="checkbox" checked={form.show_in_gallery} onChange={(e) => set('show_in_gallery', e.target.checked)} className="mt-1 size-5 accent-primary" />
        <span><span className="font-bold">Tampil di galeri</span><span className="block text-sm text-muted">Catatan publik yang punya gambar cover muncul di galeri beranda.</span></span>
      </label>
      <Field label="Urutan" hint="Angka kecil muncul duluan." errors={details.position}>{(props) => <input {...props} value={form.position} inputMode="numeric" maxLength={3} onChange={(e) => set('position', e.target.value)} className="field max-w-32" />}</Field>
      <SaveBar record={record} deleting={{ button: 'Hapus kategori', title: 'Hapus kategori ini?', text: `"${saved?.name}" akan hilang dari website. Kategori yang masih dipakai catatan nggak bisa dihapus.` }} />
    </form>
  );
}
