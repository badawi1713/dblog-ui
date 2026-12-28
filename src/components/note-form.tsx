import { type FormEvent, lazy, Suspense, useId, useState } from 'react';
import { ApiError, type BoardNote } from '~/lib/api';
import { type NoteDraft, noteColors } from '~/lib/mading';
import { MAX_NOTE, noteLength } from '~/lib/note-text';
import { formatBytes } from '~/lib/shrink-photo';
import { usePhoto } from '~/lib/use-photo';
import { Field } from './form';
import type { NoteEditorProps } from './note-editor';
import { PokemonPicker } from './pokemon-picker';
import { NoteImage } from './note-image';

/** Kalau editornya gagal dimuat, misalnya sinyalnya putus, tulisannya tetap bisa diketik biasa. */
const NoteEditor = lazy(() => import('./note-editor').catch(() => ({ default: PlainEditor })));
const PlainEditor = ({ label, value, onChange, paper, invalid, describedBy }: NoteEditorProps) => (
  <textarea aria-label={label} aria-invalid={invalid} aria-describedby={describedBy} defaultValue={value.body} onChange={(e) => onChange({ body: e.target.value, styles: [] })} rows={5} className={`block w-full resize-y rounded-md border-2 border-field p-4 text-lg leading-snug text-tile-ink ${paper}`} />
);
/** Server menyimpan selebar 800px, jadi mengirim lebih dari ini cuma membuang kuota pengunjung. */
const PHOTO_WIDTH = 1200;
const MAX_GIF_BYTES = 5 * 1024 * 1024;

const previewClass = 'max-h-36 max-w-[60%] rounded-sm border-4 border-on-band object-contain';

/** Dipakai pengunjung dan admin. Kertasnya memakai warna yang dipilih, jadi hasilnya langsung terlihat. */
export function NoteForm({ note, hint, submitLabel, onSave, onCancel }: { note?: BoardNote | undefined; hint: string; submitLabel: string; onSave: (draft: NoteDraft, photo: File | null) => Promise<void>; onCancel: () => void }) {
  const id = useId();
  const [draft, setDraft] = useState<NoteDraft>({ name: note?.name ?? '', body: note?.body ?? '', styles: note?.styles ?? [], color: note?.color ?? 'kuning', pokemon: note?.pokemon?.number ?? null, website: '' });
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  const [picked, setPicked] = useState<File | undefined>();
  // Nomor ini mengosongkan lagi nama berkas di isiannya saat gambarnya dilepas.
  const [picks, setPicks] = useState(0);
  const { ready, preview } = usePhoto(picked, PHOTO_WIDTH);
  // Gambar lama tetap dipakai sampai dilepas atau diganti.
  const current = !picked && draft.image !== 'lepas' ? note?.image : null;
  const details = error?.details ?? {};
  const length = noteLength(draft.body);
  const over = length - MAX_NOTE;
  const bodyErrors = over > 0 ? [`Kepanjangan ${over} karakter.`] : details.body;
  const gifTooBig = picked?.type === 'image/gif' && picked.size > MAX_GIF_BYTES;
  const fileErrors = gifTooBig ? [`GIF-nya ${formatBytes(picked.size)}, maksimal 5 MB. Coba yang lebih kecil, ya.`] : details.file;
  const paper = noteColors[draft.color]!.className;
  const set = (change: Partial<NoteDraft>) => setDraft((current) => ({ ...current, ...change }));

  function dropPhoto() {
    if (!picked) return set({ image: 'lepas' });
    setPicked(undefined);
    setPicks(picks + 1);
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if ((picked && !ready) || over > 0 || gifTooBig) return;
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
      <div>
        <p aria-hidden className="mb-1.5 font-bold">Catatan</p>
        <Suspense fallback={<div role="status" className={`min-h-46 rounded-md border-2 border-field p-4 text-tile-ink ${paper}`}>Menyiapkan editor…</div>}>
          <NoteEditor label="Catatan" value={draft} onChange={({ body, styles }) => set({ body, styles })} paper={paper} invalid={Boolean(bodyErrors?.length)} describedBy={`${id}-count ${id}-error`} />
        </Suspense>
        <p id={`${id}-count`} className="mt-2 text-right text-sm text-muted tabular-nums">{length} dari {MAX_NOTE} karakter</p>
        <p id={`${id}-error`} role="alert" className="text-danger empty:hidden">{bodyErrors?.join(' ')}</p>
      </div>
      <div>
        <Field label="Gambar" hint="Boleh dikosongkan. Foto otomatis dikecilkan, dan data lokasinya dihapus. GIF juga bisa, maksimal 5 MB." errors={fileErrors}>
          {(props) => <input key={picks} {...props} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="field file:mr-3 file:font-bold" onChange={(e) => { setPicked(e.target.files?.[0]); setError(null); }} />}
        </Field>
        {(preview || current) && (
          <div className="mt-3 flex items-center gap-4">
            {preview
              ? <img src={preview} alt="Gambar yang ditempel" className={previewClass} />
              : <NoteImage image={{ ...current!, alt: 'Gambar yang ditempel' }} className={`h-auto w-auto ${previewClass}`} />}
            <button type="button" className="button button-quiet" onClick={dropPhoto}>Lepas</button>
          </div>
        )}
        <p role="status" className="mt-2 text-sm text-muted empty:hidden">{picked && (!ready ? 'Lagi menyiapkan foto…' : ready.size < picked.size ? `Dikecilkan dari ${formatBytes(picked.size)} jadi ${formatBytes(ready.size)}.` : '')}</p>
      </div>
      <PokemonPicker label="Pokémon" hint="Boleh dikosongkan. Ketik nama atau nomornya, misalnya Pikachu atau 25." errors={details.pokemon} initial={note?.pokemon} onPick={(pokemon) => set({ pokemon })} />
      <fieldset>
        <legend className="mb-1.5 font-bold">Warna</legend>
        <div className="grid w-fit grid-cols-4 gap-2 sm:grid-cols-8">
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
      {error && !details.body && !details.name && !details.file && !details.pokemon && <p role="alert" className="text-danger">{error.message}</p>}
      <div className="flex justify-end gap-3">
        <button type="button" className="button button-quiet" onClick={onCancel}>Batal</button>
        <button disabled={pending || Boolean(picked && !ready) || over > 0 || gifTooBig} className="button button-primary">{pending ? 'Mengirim…' : submitLabel}</button>
      </div>
    </form>
  );
}
