import { ClockIcon, LeafIcon } from '@phosphor-icons/react';
import { type CSSProperties, type ReactNode, useState } from 'react';
import type { BoardNote } from '~/lib/api';
import { formatStamp } from '~/lib/format';
import { noteColors } from '~/lib/mading';
import { hasWords } from '~/lib/reply';
import { Dialog } from './form';
import { SPRITE_SIZE, spriteUrl } from '~/lib/pokemon';
import { NoteImage } from './note-image';
import { NoteText } from './note-text';

const tilts = ['-rotate-1', 'rotate-1', 'rotate-[0.5deg]', '-rotate-[1.5deg]'];
const moves = { datang: 'animate-arrive', tempel: 'animate-stick', cabut: 'animate-crumple' };
const statusText = { menunggu: 'Menunggu review', ditolak: 'Nggak ditampilkan', tampil: '' };

const Stamp = ({ label, at }: { label: string; at: string }) => <div className="flex justify-between gap-4 py-2"><dt className="text-muted">{label}</dt><dd className="font-bold"><time dateTime={at}>{formatStamp(at)}</time></dd></div>;

export function StickyNote({ note, index = 0, motion, children }: { note: BoardNote; index?: number; motion?: keyof typeof moves | undefined; children?: ReactNode }) {
  const status = note.status && statusText[note.status];
  const answered = note.reply || note.reply_pokemon;
  return (
    <article style={{ '--i': index } as CSSProperties} className={`relative flex min-h-52 flex-col rounded-md px-4 pt-8 text-tile-ink ${note.reply_pokemon ? 'pb-12' : note.reply ? 'pb-7' : 'pb-4'} [corner-shape:round_round_bevel_round] ${noteColors[note.color]?.className ?? 'bg-note-yellow'} ${tilts[index % tilts.length]} ${motion ? moves[motion] : ''}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="absolute -top-2 left-1/2 w-7 -translate-x-1/2 [.animate-arrive>&]:animate-arrive-pin [.animate-stick>&]:animate-pin"><circle cx="12" cy="12" r="10" className="fill-wood-frame" /><circle cx="12" cy="11" r="8.5" className="fill-tile-coral" /><circle cx="9.5" cy="8.5" r="2.5" className="fill-on-band" /></svg>
      {status && <p className="mb-2 w-fit rounded-control bg-tile-ink px-2.5 py-0.5 text-sm font-bold text-on-band">{status}</p>}
      {note.image && <NoteImage image={note.image} sizes="(min-width: 40rem) 340px, 90vw" className="mb-3 h-auto max-h-96 w-full rounded-sm border-4 border-on-band bg-on-band object-cover" />}
      <NoteText note={note} />
      <div className="mt-auto pt-4">
        <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-bold wrap-anywhere">{note.by_admin && <LeafIcon aria-hidden size={18} weight="fill" className="shrink-0" />}{note.name || 'Anonim'}{note.by_admin && <span className="sr-only"> (pemilik website)</span>}</p>
        <Detail note={note} />
        </div>
        {note.pokemon && <PokemonSticker pokemon={note.pokemon} className="size-20" />}
        </div>
        {children}
      </div>
      {answered && <Reply text={note.reply} pokemon={note.reply_pokemon} />}
    </article>
  );
}

const PokemonSticker = ({ pokemon: { number, name }, className }: { pokemon: NonNullable<BoardNote['pokemon']>; className: string }) => (
  <img src={spriteUrl(number)} alt={name} title={name} width={SPRITE_SIZE} height={SPRITE_SIZE} loading="lazy" className={`shrink-0 object-contain [image-rendering:pixelated] ${className}`} />
);

/** Di kertasnya cukup tanggal tulis. Waktu lain dan gambar utuhnya ada di pop-up. */
function Detail({ note }: { note: BoardNote }) {
  const [open, setOpen] = useState(false);
  const name = note.name || 'Anonim';
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="-mx-2 flex min-h-11 items-center gap-1.5 rounded-control px-2 text-sm whitespace-nowrap underline-offset-4 hover:underline focus-visible:outline-tile-ink active:translate-y-px">
        <ClockIcon aria-hidden size={18} weight="bold" className="shrink-0" />
        <span className="sr-only">Lihat detail catatan {name}, ditulis </span><time dateTime={note.created_at}>{formatStamp(note.created_at)}</time>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Detail Catatan">
        {note.image && <NoteImage image={note.image} className="mt-4 h-auto max-h-[50dvh] w-full rounded-image object-contain" />}
        <NoteText note={note} className="mt-4" />
        <dl className="mt-4 divide-y-2 divide-line border-y-2 border-line">
          <div className="flex justify-between gap-4 py-2"><dt className="text-muted">Penulis</dt><dd className="text-right font-bold wrap-anywhere">{name}</dd></div>
          {note.pokemon && <div className="flex justify-between gap-4 py-2"><dt className="text-muted">Pokémon</dt><dd className="text-right font-bold wrap-anywhere">{note.pokemon.name}</dd></div>}
          <Stamp label="Ditulis" at={note.created_at} />
          {note.updated_at !== note.created_at && <Stamp label="Diedit" at={note.updated_at} />}
          {note.reviewed_at && !note.by_admin && <Stamp label="Direview" at={note.reviewed_at} />}
          {(note.reply || note.reply_pokemon) && <div className="flex justify-between gap-4 py-2"><dt className="text-muted">Balasan admin</dt><dd className="text-right font-bold">{[note.reply, note.reply_pokemon?.name].filter(Boolean).join(' ')}</dd></div>}
        </dl>
      </Dialog>
    </>
  );
}

/** Keterangannya muncul saat disorot, difokus, atau ditekan. Layar sentuh tidak punya sorot, jadi tekan juga membukanya. */
function Reply({ text, pokemon }: { text: string; pokemon: BoardNote['reply_pokemon'] }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" onClick={() => setOpen(!open)} onBlur={() => setOpen(false)}
      className={`group absolute right-3 -bottom-6 min-h-11 min-w-11 rounded-image border-2 border-tile-ink bg-on-band px-3 py-1 leading-tight whitespace-nowrap focus-visible:outline-tile-ink ${hasWords(text) ? 'font-bold' : 'text-2xl'}`}>
      <svg aria-hidden viewBox="0 0 16 14" className="absolute -top-[11px] left-4 w-4"><path d="M1 12 5 1l9 11v3H1Z" className="fill-on-band" /><path d="M1 12 5 1l9 11" className="fill-none stroke-tile-ink" strokeWidth="2" strokeLinejoin="round" /></svg>
      <span className="sr-only">Respon dari admin: </span>
      <span className="flex items-center justify-center gap-1">{text}{pokemon && <PokemonSticker pokemon={pokemon} className="-mx-1.5 -my-2 size-16" />}</span>
      <span aria-hidden className={`pointer-events-none absolute right-0 bottom-full mb-3.5 rounded-control bg-tile-ink px-3 py-1.5 text-sm font-bold whitespace-nowrap text-on-band transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 ${open ? 'opacity-100' : 'opacity-0'}`}>Respon dari admin</span>
    </button>
  );
}
