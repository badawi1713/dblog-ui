import { createFileRoute, Link, Outlet, useRouter } from '@tanstack/react-router';
import { type FormEvent, useEffect, useState } from 'react';
import { Dialog, Field } from '~/components/form';
import { MadingTabs } from '~/components/mading-tabs';
import { ListNotice } from '~/components/record-dialog';
import { SavingTip } from '~/components/saving-tip';
import { AdminSkeleton } from '~/components/skeletons';
import { Stamps } from '~/components/stamps';
import { type AdminGoal, type ApiError, apiFetch, type GoalDetail, mediaSrcSet, mediaUrl } from '~/lib/api';
import { formatDay, todayInJakarta } from '~/lib/format';
import { countdown, depositText, formatRupiah, formatTarget, goalPercent, parseRupiah } from '~/lib/goal';

export const Route = createFileRoute('/admin/mading/target')({
  loader: async () => ({ today: todayInJakarta(), goals: (await apiFetch<{ data: AdminGoal[] }>('/admin/goals')).data }),
  pendingComponent: AdminSkeleton,
  component: function AdminGoals() {
    const { today, goals } = Route.useLoaderData();
    const [saving, setSaving] = useState<AdminGoal | null>(null);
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
                  {goal.deposits > 0 && <p className="text-sm text-muted">{depositText(goal)}</p>}
                  <SavingTip goal={goal} today={today} className="mt-2" />
                  <button type="button" aria-label={`Tabungan ${goal.name}`} onClick={() => setSaving(goal)} className="button button-quiet relative z-1 mt-3 px-4">{goal.bought ? 'Lihat Tabungan' : 'Tambah Tabungan'}</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Dialog open={saving !== null} onClose={() => setSaving(null)} title="Tabungan">
          {saving && <Savings id={saving.id} today={today} />}
        </Dialog>
        <Outlet />
        <ListNotice />
      </>
    );
  },
});

/** Form menabung dan riwayatnya. Tetap terbuka setelah disimpan, supaya catatan barunya langsung terlihat. */
function Savings({ id, today }: { id: string; today: string }) {
  const router = useRouter();
  const [goal, setGoal] = useState<GoalDetail | null>(null);
  const [text, setText] = useState('');
  const [date, setDate] = useState(today);
  const [asking, setAsking] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(true);
  const amount = parseRupiah(text);

  async function run(work: () => Promise<{ data: GoalDetail }>, message: string) {
    setPending(true);
    setError(null);
    setNotice('');
    try {
      setGoal((await work()).data);
      setNotice(message);
      return true;
    } catch (e) {
      setError(e as ApiError);
      return false;
    } finally {
      setPending(false);
    }
  }
  useEffect(() => { void run(() => apiFetch(`/admin/goals/${id}`), ''); }, [id]);

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!await run(() => apiFetch(`/admin/goals/${id}/savings`, { method: 'POST', body: JSON.stringify({ amount, saved_on: date }) }), `Tercatat ${formatRupiah(amount ?? 0)}.`)) return;
    setText('');
    await router.invalidate();
  }
  async function remove(savings: string) {
    setAsking(null);
    if (await run(() => apiFetch(`/admin/goals/${id}/savings/${savings}`, { method: 'DELETE' }), 'Catatan tabungannya dihapus.')) await router.invalidate();
  }

  const fieldErrors = error?.details ?? {};
  return (
    <div className="mt-3">
      {goal && <p className="font-bold wrap-anywhere">{goal.name}</p>}
      {goal && <p className="text-muted">{formatRupiah(goal.saved)} dari {formatRupiah(goal.price)}, {goalPercent(goal)}%</p>}
      {goal && !goal.bought && (
        <form onSubmit={add} noValidate className="mt-5 space-y-5">
          <div className="grid items-start gap-3 min-[26rem]:grid-cols-2">
            <Field label="Jumlah (rupiah)" hint={amount ? `Totalnya jadi ${formatRupiah(goal.saved + amount)}.` : 'Contoh: 500.000'} errors={fieldErrors.amount}>
              {(props) => <input {...props} inputMode="numeric" autoComplete="off" maxLength={20} value={text} onChange={(e) => setText(e.target.value)} className="field" />}
            </Field>
            <Field label="Tanggal" errors={fieldErrors.saved_on}>{(props) => <input {...props} type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field" />}</Field>
          </div>
          <button disabled={pending} className="button button-primary">{pending ? 'Menyimpan…' : 'Tambahkan'}</button>
        </form>
      )}
      <p role="status" className="mt-3 text-muted empty:hidden">{notice}</p>
      {error && !fieldErrors.amount && !fieldErrors.saved_on && <p role="alert" className="mt-3 text-danger">{error.message}</p>}
      {goal && (
        <section aria-labelledby="riwayat-tabungan" className="mt-6">
          <h3 id="riwayat-tabungan" className="text-lg">{goal.deposits === 0 ? 'Belum ada catatan menabung' : `${goal.deposits.toLocaleString('id-ID')} kali nabung`}</h3>
          <ul className="mt-2 divide-y-2 divide-line">
            {goal.savings.map((item) => (
              <li key={item.id} className="flex min-h-13 flex-wrap items-center justify-between gap-x-3 py-1">
                <span><b className="tabular-nums">{formatRupiah(item.amount)}</b><span className="block text-sm text-muted">{formatDay(item.saved_on)}</span></span>
                {asking === item.id
                  ? <span className="flex"><button type="button" onClick={() => setAsking(null)} className="button px-3 hover:bg-raised">Batal</button><button type="button" disabled={pending} onClick={() => remove(item.id)} className="button px-3 text-danger hover:bg-raised">Ya, hapus</button></span>
                  : <button type="button" aria-label={`Hapus tabungan ${formatRupiah(item.amount)}, ${formatDay(item.saved_on)}`} onClick={() => setAsking(item.id)} className="button px-3 text-danger hover:bg-raised">Hapus</button>}
              </li>
            ))}
            {goal.opening > 0 && <li className="py-2"><b className="tabular-nums">{formatRupiah(goal.opening)}</b><span className="block text-sm text-muted">Saldo awal, diubah dari Edit Target</span></li>}
          </ul>
        </section>
      )}
    </div>
  );
}
