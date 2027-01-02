import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { type FormEvent, useState } from 'react';
import { Dialog, Field } from '~/components/form';
import { MadingTabs } from '~/components/mading-tabs';
import { ListNotice, useBackToList } from '~/components/record-dialog';
import { AdminSkeleton } from '~/components/skeletons';
import { Stamps } from '~/components/stamps';
import { type AdminGoal, type ApiError, apiFetch, mediaSrcSet, mediaUrl } from '~/lib/api';
import { todayInJakarta } from '~/lib/format';
import { countdown, formatRupiah, formatTarget, goalPercent, parseRupiah } from '~/lib/goal';

export const Route = createFileRoute('/admin/mading/target')({
  loader: async () => ({ today: todayInJakarta(), goals: (await apiFetch<{ data: AdminGoal[] }>('/admin/goals')).data }),
  pendingComponent: AdminSkeleton,
  component: function AdminGoals() {
    const { today, goals } = Route.useLoaderData();
    const [saving, setSaving] = useState<AdminGoal | null>(null);
    const { done } = useBackToList('/admin/mading/target');
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl">Mading</h1>
          <Link to="/admin/mading/target/$id" params={{ id: 'baru' }} resetScroll={false} className="button button-primary"><span>Tambah<span className="max-sm:sr-only"> Target</span></span></Link>
        </div>
        <div className="mt-5"><MadingTabs /></div>
        {goals.length === 0 && <p className="mt-6 text-lg text-muted">Belum ada target. Tambah barang yang lagi kamu tabung.</p>}
        {goals.length > 0 && (
          <ul className="mt-6 divide-y-2 divide-line border-y-2 border-line">
            {goals.map((goal) => (
              <li key={goal.id} className="group relative grid items-center gap-x-8 gap-y-3 py-4 sm:grid-cols-[minmax(0,1fr)_18rem]">
                <div className="flex min-w-0 gap-4">
                  {goal.cover && <img src={mediaUrl(goal.cover.id)} srcSet={mediaSrcSet(goal.cover)} sizes="64px" alt="" width={goal.cover.width} height={goal.cover.height} loading="lazy" className="size-16 shrink-0 rounded-control object-cover" />}
                  <div className="min-w-0">
                    <Link to="/admin/mading/target/$id" params={{ id: goal.id }} resetScroll={false} className="text-lg font-bold wrap-anywhere after:absolute after:inset-0 group-hover:text-primary group-hover:underline">{goal.name}</Link>
                    <p className="text-muted">{goal.is_public ? 'Tampil di Mading' : 'Cuma kamu yang lihat'}, {countdown(goal, today).toLowerCase()}</p>
                    <p className="text-sm text-muted">{formatTarget(goal)}</p>
                    <Stamps record={goal} />
                  </div>
                </div>
                <div>
                  <div aria-hidden className="h-3 overflow-hidden rounded-pill bg-line"><div className="h-full rounded-pill bg-primary" style={{ width: `${goalPercent(goal)}%` }} /></div>
                  <p className="mt-1.5 text-sm text-muted">{formatRupiah(goal.saved)} dari {formatRupiah(goal.price)}, {goalPercent(goal)}%</p>
                  {!goal.bought && <button type="button" aria-label={`Tambah tabungan ${goal.name}`} onClick={() => setSaving(goal)} className="button button-quiet relative z-1 mt-3 px-4">Tambah Tabungan</button>}
                </div>
              </li>
            ))}
          </ul>
        )}
        <Dialog open={saving !== null} onClose={() => setSaving(null)} title="Tambah Tabungan">
          {saving && <SavingsForm goal={saving} onSaved={async (goal) => { setSaving(null); await done(`Tabungan ${goal.name}: ${formatRupiah(goal.saved)}`); }} />}
        </Dialog>
        <Outlet />
        <ListNotice />
      </>
    );
  },
});

function SavingsForm({ goal, onSaved }: { goal: AdminGoal; onSaved: (goal: AdminGoal) => Promise<void> }) {
  const [text, setText] = useState('');
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  const amount = parseRupiah(text);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await onSaved((await apiFetch<{ data: AdminGoal }>(`/admin/goals/${goal.id}/savings`, { method: 'POST', body: JSON.stringify({ amount }) })).data);
    } catch (e) {
      setError(e as ApiError);
      setPending(false);
    }
  }
  return (
    <form onSubmit={submit} noValidate className="mt-3 space-y-5">
      <p className="font-bold wrap-anywhere">{goal.name}</p>
      <Field label="Jumlah (rupiah)" hint={amount ? `Jadi ${formatRupiah(goal.saved + amount)} dari ${formatRupiah(goal.price)}.` : `Sekarang ${formatRupiah(goal.saved)}.`} errors={error?.details.amount}>
        {(props) => <input {...props} inputMode="numeric" autoComplete="off" maxLength={20} value={text} onChange={(e) => setText(e.target.value)} className="field" />}
      </Field>
      {error && !error.details.amount && <p role="alert" className="text-danger">{error.message}</p>}
      <button disabled={pending} className="button button-primary">{pending ? 'Menyimpan…' : 'Tambahkan'}</button>
    </form>
  );
}
