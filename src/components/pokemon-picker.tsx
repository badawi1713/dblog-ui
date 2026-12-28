import { useEffect, useId, useRef, useState } from 'react';
import { ApiError, apiFetch, type Pokemon } from '~/lib/api';
import { dexNumber, findNumber } from '~/lib/pokemon';
import { Dialog, Field } from './form';
import { Sprite, TypeTags } from './pokemon-team';

type Names = { number: number; name: string }[];

/**
 * Memilih satu Pokémon dari nama atau nomornya, lengkap dengan pratinjau. `onPick` menerima null kalau kosong, dan 0 kalau belum dikenali.
 * Daftar namanya baru diambil saat isiannya dipakai. Tanpa daftar itu pun, nomornya tetap bisa diketik.
 */
export function PokemonPicker({ label, hint, errors, initial, onPick }: { label: string; hint: string; errors?: string[] | undefined; initial?: { number: number; name: string } | null | undefined; onPick: (number: number | null, found: Pokemon | null) => void }) {
  const id = useId();
  const [text, setText] = useState(initial?.name ?? '');
  const [names, setNames] = useState<Names | null>(null);
  const [found, setFound] = useState<Pokemon | null>(null);
  const [failed, setFailed] = useState('');
  const number = initial && text === initial.name ? initial.number : text.trim() ? findNumber(text, names ?? []) ?? 0 : null;
  const preview = number && found?.number === number ? found : null;
  const latest = useRef(onPick);
  latest.current = onPick;

  useEffect(() => { latest.current(number, preview); }, [number, preview]);
  useEffect(() => {
    setFailed('');
    if (!number) return;
    // Jawaban untuk nomor lama diabaikan.
    let current = true;
    apiFetch<{ data: Pokemon }>(`/pokedex/${number}`).then(({ data }) => { if (current) setFound(data); }, (e: unknown) => {
      if (current) setFailed((e instanceof ApiError && e.details.number?.[0]) || 'Gambarnya belum bisa dibuka. Coba lagi.');
    });
    return () => { current = false; };
  }, [number]);

  const load = () => { if (!names) apiFetch<{ data: Names }>('/pokedex').then(({ data }) => setNames(data), () => undefined); };
  return (
    <div className="space-y-3">
      <Field label={label} hint={hint} errors={errors}>
        {(props) => <input {...props} list={`${id}-daftar`} value={text} onFocus={load} onChange={(e) => { load(); setText(e.target.value); }} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={40} className="field" />}
      </Field>
      <datalist id={`${id}-daftar`}>{names?.map((item) => <option key={item.number} value={item.name}>{dexNumber(item.number)}</option>)}</datalist>
      <div aria-live="polite">
        {preview ? (
          <div className="panel flex items-center gap-4 px-4 py-2">
            <Sprite pokemon={preview} className="size-20 shrink-0" />
            <div className="min-w-0"><p className="mb-1.5 font-bold wrap-anywhere">{preview.name} <span className="font-normal text-muted">{dexNumber(preview.number)}</span></p><TypeTags types={preview.types} /></div>
          </div>
        ) : failed ? <p className="text-danger">{failed}</p> : number ? <p className="text-muted">Mengambil gambarnya…</p> : null}
      </div>
    </div>
  );
}

/** Dibuka dari editor Log dan dari balasan Mading di admin. */
export function PokemonDialog({ open, title = 'Sisipkan Pokémon', submitLabel = 'Sisipkan', onClose, onPicked }: { open: boolean; title?: string; submitLabel?: string; onClose: () => void; onPicked: (pokemon: Pokemon) => void }) {
  const [picked, setPicked] = useState<Pokemon | null>(null);
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      {/* Dialog ini berada di dalam pohon React editor, jadi submit tidak boleh naik ke form editor. */}
      <form className="mt-5 space-y-5" onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); if (picked) { onPicked(picked); onClose(); } }}>
        <PokemonPicker label="Pokémon" hint="Ketik nama atau nomornya, misalnya Pikachu atau 25." onPick={(_number, found) => setPicked(found)} />
        <div className="flex justify-end gap-3">
          <button type="button" className="button button-quiet" onClick={onClose}>Batal</button>
          <button disabled={!picked} className="button button-primary">{submitLabel}</button>
        </div>
      </form>
    </Dialog>
  );
}
