import { LeafIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { type BoardNote, mediaSrcSet, mediaUrl } from '~/lib/api';
import { formatStamp } from '~/lib/format';
import { noteColors } from '~/lib/mading';

const tilts = ['-rotate-1', 'rotate-1', 'rotate-[0.5deg]', '-rotate-[1.5deg]'];
const moves = { tempel: 'animate-stick', cabut: 'animate-crumple' };
const statusText = { menunggu: 'Menunggu review', ditolak: 'Nggak ditampilkan', tampil: '' };

const Stamp = ({ label, at }: { label: string; at: string }) => <div className="flex gap-1.5 whitespace-nowrap"><dt>{label}</dt><dd><time dateTime={at}>{formatStamp(at)}</time></dd></div>;

/** Isinya selalu ditulis sebagai teks, jadi HTML dari pengunjung tidak pernah dijalankan. */
export function StickyNote({ note, index = 0, motion, children }: { note: BoardNote; index?: number; motion?: 'tempel' | 'cabut' | undefined; children?: ReactNode }) {
  const status = note.status && statusText[note.status];
  return (
    <article className={`relative flex min-h-52 flex-col rounded-md px-4 pt-8 text-tile-ink ${note.reply ? 'pb-7' : 'pb-4'} [corner-shape:round_round_bevel_round] ${noteColors[note.color]?.className ?? 'bg-note-yellow'} ${tilts[index % tilts.length]} ${motion ? moves[motion] : ''}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="absolute -top-2 left-1/2 w-7 -translate-x-1/2 [.animate-stick>&]:animate-pin"><circle cx="12" cy="12" r="10" className="fill-wood-frame" /><circle cx="12" cy="11" r="8.5" className="fill-tile-coral" /><circle cx="9.5" cy="8.5" r="2.5" className="fill-on-band" /></svg>
      {status && <p className="mb-2 w-fit rounded-control bg-tile-ink px-2.5 py-0.5 text-sm font-bold text-on-band">{status}</p>}
      {note.image && <img src={mediaUrl(note.image.id)} srcSet={mediaSrcSet(note.image)} sizes="(min-width: 40rem) 340px, 90vw" alt={note.image.alt} width={note.image.width} height={note.image.height} loading="lazy" className="mb-3 h-auto max-h-96 w-full rounded-sm border-4 border-on-band bg-on-band object-cover" />}
      <p className="text-lg leading-snug wrap-anywhere whitespace-pre-wrap">{note.body}</p>
      <div className="mt-auto pt-4">
        <p className="flex items-center gap-1.5 font-bold wrap-anywhere">{note.by_admin && <LeafIcon aria-hidden size={18} weight="fill" className="shrink-0" />}{note.name || 'Tamu'}{note.by_admin && <span className="sr-only"> (pemilik website)</span>}</p>
        <dl className="mt-1 text-sm leading-snug">
          <Stamp label="Ditulis" at={note.created_at} />
          {note.updated_at !== note.created_at && <Stamp label="Diedit" at={note.updated_at} />}
          {note.reviewed_at && !note.by_admin && <Stamp label="Direview" at={note.reviewed_at} />}
        </dl>
        {children}
      </div>
      {note.reply && (
        <p className="absolute right-3 -bottom-6 rounded-image border-2 border-tile-ink bg-on-band px-3 py-1 text-2xl leading-tight">
          <svg aria-hidden viewBox="0 0 16 12" className="absolute -top-[11px] left-4 w-4"><path d="M1 12 5 1l9 11Z" className="fill-on-band stroke-tile-ink" strokeWidth="2" strokeLinejoin="round" /><path d="M1 11h14v3H1Z" className="fill-on-band" /></svg>
          <span className="sr-only">Balasan pemilik: </span>{note.reply}
        </p>
      )}
    </article>
  );
}
