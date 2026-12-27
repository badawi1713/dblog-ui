import { type FormEvent, useState } from 'react';
import { ApiError, type BoardNote } from '~/lib/api';
import { noteColors } from '~/lib/mading';
import { Field } from './form';

const MAX = 255;
export interface NoteDraft { name: string; body: string; color: string; website: string }

/** Dipakai pengunjung dan admin. Kertasnya memakai warna yang dipilih, jadi hasilnya langsung terlihat. */
export function NoteForm({ note, hint, submitLabel, onSave, onCancel }: { note?: BoardNote | undefined; hint: string; submitLabel: string; onSave: (draft: NoteDraft) => Promise<void>; onCancel: () => void }) {
  const [draft, setDraft] = useState<NoteDraft>({ name: note?.name ?? '', body: note?.body ?? '', color: note?.color ?? 'kuning', website: '' });
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  const details = error?.details ?? {};
  const set = (change: Partial<NoteDraft>) => setDraft((current) => ({ ...current, ...change }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await onSave(draft);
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
      <Field label="Nama" hint="Boleh dikosongkan." errors={details.name}>{(props) => <input {...props} value={draft.name} onChange={(e) => set({ name: e.target.value })} maxLength={30} autoComplete="nickname" className="field" />}</Field>
      {/* Jebakan bot. Tidak terlihat, tidak bisa difokus, dan tidak dibacakan. */}
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={draft.website} onChange={(e) => set({ website: e.target.value })} /></label></div>
      <p className="text-sm text-muted">{hint}</p>
      {error && !details.body && !details.name && <p role="alert" className="text-danger">{error.message}</p>}
      <div className="flex justify-end gap-3">
        <button type="button" className="button button-quiet" onClick={onCancel}>Batal</button>
        <button disabled={pending} className="button button-primary">{pending ? 'Mengirim…' : submitLabel}</button>
      </div>
    </form>
  );
}
