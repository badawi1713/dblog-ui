import { type FormEvent, useState } from 'react';
import { ApiError, type BoardNote, mediaUrl } from '~/lib/api';
import { type NoteDraft, noteColors } from '~/lib/mading';
import { formatBytes } from '~/lib/shrink-photo';
import { usePhoto } from '~/lib/use-photo';
import { Field } from './form';

const MAX = 255;
/** Server menyimpan selebar 800px, jadi mengirim lebih dari ini cuma membuang kuota pengunjung. */
const PHOTO_WIDTH = 1200;

/** Dipakai pengunjung dan admin. Kertasnya memakai warna yang dipilih, jadi hasilnya langsung terlihat. */
export function NoteForm({ note, hint, submitLabel, onSave, onCancel }: { note?: BoardNote | undefined; hint: string; submitLabel: string; onSave: (draft: NoteDraft, photo: File | null) => Promise<void>; onCancel: () => void }) {
  const [draft, setDraft] = useState<NoteDraft>({ name: note?.name ?? '', body: note?.body ?? '', color: note?.color ?? 'kuning', website: '' });
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  const [picked, setPicked] = useState<File | undefined>();
  // Nomor ini mengosongkan lagi nama berkas di isiannya saat gambarnya dilepas.
  const [picks, setPicks] = useState(0);
  const { ready, preview } = usePhoto(picked, PHOTO_WIDTH);
  // Gambar lama tetap dipakai sampai dilepas atau diganti.
  const current = !picked && draft.image !== 'lepas' ? note?.image : null;
  const details = error?.details ?? {};
  const set = (change: Partial<NoteDraft>) => setDraft((current) => ({ ...current, ...change }));

  function dropPhoto() {
    if (!picked) return set({ image: 'lepas' });
    setPicked(undefined);
    setPicks(picks + 1);
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (picked && !ready) return;
    setPending(true);
    setError(null);
    try {
      await onSave(draft, ready);
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, 'Belum terkirim. Coba lagi, ya.'));
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-4 space-y-5">
      <Field label="Catatan" errors={details.body}>
        {(props) => <textarea {...props} value={draft.body} onChange={(e) => set({ body: e.target.value })} rows={5} maxLength={MAX} className={`block w-full resize-y rounded-md border-2 border-field p-4 text-lg leading-snug text-tile-ink ${noteColors[draft.color]!.className}`} />}
      </Field>
      <p className="-mt-3 text-right text-sm text-muted tabular-nums">{draft.body.length} dari {MAX} karakter</p>
      <div>
        <Field label="Gambar" hint="Boleh dikosongkan. Foto otomatis dikecilkan, dan data lokasinya dihapus." errors={details.file}>
          {(props) => <input key={picks} {...props} type="file" accept="image/jpeg,image/png,image/webp" className="field file:mr-3 file:font-bold" onChange={(e) => { setPicked(e.target.files?.[0]); setError(null); }} />}
        </Field>
        {(preview || current) && (
          <div className="mt-3 flex items-center gap-4">
            <img src={preview ?? mediaUrl(current!.id)} alt="Gambar yang ditempel" className="max-h-36 max-w-[60%] rounded-sm border-4 border-on-band object-contain" />
            <button type="button" className="button button-quiet" onClick={dropPhoto}>Lepas</button>
          </div>
        )}
        <p role="status" className="mt-2 text-sm text-muted empty:hidden">{picked && (!ready ? 'Lagi menyiapkan foto…' : ready.size < picked.size ? `Dikecilkan dari ${formatBytes(picked.size)} jadi ${formatBytes(ready.size)}.` : '')}</p>
      </div>
      <fieldset>
        <legend className="mb-1.5 font-bold">Warna</legend>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {Object.entries(noteColors).map(([key, { className, label }]) => (
            <label key={key} title={label} className={`relative size-11 cursor-pointer rounded-control border-2 border-field has-checked:border-primary has-checked:outline-3 has-checked:outline-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary ${className}`}>
              <input type="radio" name="color" value={key} checked={draft.color === key} onChange={() => set({ color: key })} className="absolute inset-0 cursor-pointer appearance-none rounded-control outline-none" />
              <span className="sr-only">{label}</span>
              {draft.color === key && <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute inset-0 m-auto w-6 fill-none stroke-tile-ink" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Nama" hint="Boleh dikosongkan, nanti tampil sebagai Anonim." errors={details.name}>{(props) => <input {...props} value={draft.name} onChange={(e) => set({ name: e.target.value })} maxLength={30} autoComplete="nickname" className="field" />}</Field>
      {/* Jebakan bot. Tidak terlihat, tidak bisa difokus, dan tidak dibacakan. */}
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={draft.website} onChange={(e) => set({ website: e.target.value })} /></label></div>
      <p className="text-sm text-muted">{hint}</p>
      {error && !details.body && !details.name && !details.file && <p role="alert" className="text-danger">{error.message}</p>}
      <div className="flex justify-end gap-3">
        <button type="button" className="button button-quiet" onClick={onCancel}>Batal</button>
        <button disabled={pending || Boolean(picked && !ready)} className="button button-primary">{pending ? 'Mengirim…' : submitLabel}</button>
      </div>
    </form>
  );
}
