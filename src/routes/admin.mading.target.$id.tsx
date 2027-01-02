import { createFileRoute } from '@tanstack/react-router';
import { Field } from '~/components/form';
import { MissingRecord, RecordDialog, useBackToList } from '~/components/record-dialog';
import { PictureField, usePicture, useRecordForm } from '~/components/record-form';
import { SavingTip } from '~/components/saving-tip';
import { recordLoader } from '~/lib/admin-record';
import { type AdminGoal, apiFetch } from '~/lib/api';
import { todayInJakarta } from '~/lib/format';
import { formatRupiah, fromWibInput, parseRupiah, toWibInput } from '~/lib/goal';

export const Route = createFileRoute('/admin/mading/target/$id')({
  loader: ({ params }) => recordLoader<AdminGoal>('/admin/goals', params.id),
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: () => null,
  notFoundComponent: () => <MissingRecord list="/admin/mading/target" />,
  component: function GoalPage() {
    const goal = Route.useLoaderData();
    return <GoalForm key={goal?.id ?? 'baru'} goal={goal} />;
  },
});

const toForm = (goal: AdminGoal | null) => ({
  name: goal?.name ?? '', note: goal?.note ?? '', url: goal?.url ?? '', price: goal?.price.toLocaleString('id-ID') ?? '', opening: goal?.opening.toLocaleString('id-ID') ?? '',
  target: goal ? toWibInput(goal.target_at) : '', cover: goal?.cover ?? null, is_public: goal?.is_public ?? false, bought: goal?.bought ?? false,
});
const rupiahHint = (text: string, empty: string) => { const amount = parseRupiah(text); return amount === null ? empty : `Terbaca ${formatRupiah(amount)}.`; };

function GoalForm({ goal }: { goal: AdminGoal | null }) {
  const { done } = useBackToList('/admin/mading/target');
  const record = useRecordForm<ReturnType<typeof toForm>, AdminGoal>({
    initial: toForm(goal),
    record: goal,
    save: async ({ target, cover, price, opening, ...form }, saved) => (await apiFetch<{ data: AdminGoal }>(saved ? `/admin/goals/${saved.id}` : '/admin/goals', {
      method: saved ? 'PUT' : 'POST',
      body: JSON.stringify({ ...form, price: parseRupiah(price), opening: parseRupiah(opening) ?? 0, target_at: fromWibInput(target), cover_id: cover?.id ?? null, ...(saved ? { updated_at: saved.updated_at } : {}) }),
    })).data,
    onSaved: ({ name }) => done(`Tersimpan: ${name}`),
    remove: async ({ id, name }) => {
      await apiFetch(`/admin/goals/${id}`, { method: 'DELETE' });
      await done(`Dihapus: ${name}`);
    },
  });
  const { form, set, saved, details } = record;
  const price = parseRupiah(form.price);
  const cover = usePicture('Gambar barang', (image) => set('cover', image));
  return (
    <>
      <RecordDialog title={saved ? 'Edit Target' : 'Target Baru'} list="/admin/mading/target" record={record} publicUrl={saved?.is_public ? `/mading#target-${saved.id}` : undefined} deleting={{ button: 'Hapus Target', title: 'Hapus target ini?', text: `"${saved?.name}" akan hilang dari daftar dan dari Mading.` }}>
        <Field label="Nama barang" errors={details.name}>{(props) => <input {...props} value={form.name} maxLength={80} onChange={(e) => set('name', e.target.value)} className="field text-xl font-bold" />}</Field>
        <div className="grid items-start gap-x-3 gap-y-6 sm:grid-cols-2">
          <Field label="Harga (rupiah)" hint={rupiahHint(form.price, 'Contoh: 18.000.000')} errors={details.price}>{(props) => <input {...props} inputMode="numeric" autoComplete="off" maxLength={20} value={form.price} onChange={(e) => set('price', e.target.value)} className="field" />}</Field>
          <Field label="Saldo awal (rupiah)" hint={rupiahHint(form.opening, 'Yang sudah terkumpul sebelum dicatat di sini. Boleh kosong.')} errors={details.opening}>{(props) => <input {...props} inputMode="numeric" autoComplete="off" maxLength={20} value={form.opening} onChange={(e) => set('opening', e.target.value)} className="field" />}</Field>
        </div>
        <Field label="Target beli" hint="Tanggal dan jam, dalam WIB." errors={details.target_at}>{(props) => <input {...props} type="datetime-local" value={form.target} onChange={(e) => set('target', e.target.value)} className="field" />}</Field>
        {form.target && price && <SavingTip goal={{ price, saved: (parseRupiah(form.opening) ?? 0) + (saved ? saved.saved - saved.opening : 0), target_at: fromWibInput(form.target), bought: form.bought }} today={todayInJakarta()} />}
        <Field label="Keterangan" hint="Boleh dikosongkan. Misalnya alasan kamu ingin beli." errors={details.note}>{(props) => <textarea {...props} rows={2} maxLength={200} value={form.note} onChange={(e) => set('note', e.target.value)} className="field" />}</Field>
        <Field label="Link pembelian" hint="Boleh dikosongkan. Tampil di Mading bersama targetnya." errors={details.url}>{(props) => <input {...props} type="url" inputMode="url" autoComplete="off" placeholder="https://" maxLength={2000} value={form.url} onChange={(e) => set('url', e.target.value)} className="field" />}</Field>
        <PictureField label="Gambar" noun="gambar" small value={form.cover} errors={details.cover_id} onOpen={cover.open} onClear={() => set('cover', null)} />
        <div>
          <Check label="Tampilkan di Mading" hint="Semua orang bisa lihat harga, tabungan, dan tanggalnya." checked={form.is_public} onChange={(checked) => set('is_public', checked)} />
          <Check label="Sudah terbeli" hint="Hitung mundurnya berhenti dan targetnya pindah ke bawah." checked={form.bought} onChange={(checked) => set('bought', checked)} />
        </div>
      </RecordDialog>
      {cover.dialog}
    </>
  );
}

const Check = ({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (checked: boolean) => void }) => (
  <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-4 accent-primary" />
    <span><span className="font-bold">{label}</span><span className="block text-sm text-muted">{hint}</span></span>
  </label>
);
