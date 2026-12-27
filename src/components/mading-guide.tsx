import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { type ReactNode, useEffect, useState } from 'react';
import { GUIDE_COOKIE } from '~/lib/config';
import { Dialog } from './form';
import { WoodBoard } from './wood-board';

/** Kertas contoh. Sengaja tanpa nama dan tanggal, supaya tidak dikira catatan orang sungguhan. */
const Paper = ({ className, children }: { className: string; children: ReactNode }) => (
  <div className={`relative w-44 animate-stick rounded-md px-4 pt-7 pb-4 text-tile-ink ${className}`}>
    <svg viewBox="0 0 24 24" className="absolute -top-2 left-1/2 w-6 -translate-x-1/2 animate-pin"><circle cx="12" cy="12" r="10" className="fill-wood-frame" /><circle cx="12" cy="11" r="8.5" className="fill-tile-coral" /><circle cx="9.5" cy="8.5" r="2.5" className="fill-on-band" /></svg>
    {children}
  </div>
);
const Lines = () => <svg viewBox="0 0 120 34" className="w-full fill-none stroke-tile-ink opacity-45" strokeWidth="5" strokeLinecap="round"><path d="M4 6h108M4 26h70" /></svg>;

const steps = [
  {
    title: 'Tulis Catatanmu',
    text: 'Tekan Tempel Catatan, lalu tulis apa saja sampai 255 karakter. Kamu bisa pilih warna kertasnya dan menyelipkan satu gambar.',
    scene: (
      <Paper className="-rotate-2 bg-note-pink">
        <svg viewBox="0 0 120 64" className="mb-3 w-full rounded-sm"><path className="fill-note-blue" d="M0 0h120v64H0z" /><circle cx="92" cy="18" r="9" className="fill-tile-yellow" /><path className="fill-sprout-dark" d="M0 64V46l28-20 26 22 18-12 48 28z" /></svg>
        <Lines />
      </Paper>
    ),
  },
  {
    title: 'Aku Cek Dulu',
    text: 'Sebelum tampil ke semua orang, catatanmu aku baca dulu. Kadang aku balas pakai emoji juga.',
    scene: (
      <Paper className="rotate-1 bg-note-blue">
        <p className="mb-3 w-fit rounded-control bg-tile-ink px-2.5 py-0.5 text-sm font-bold text-on-band">Menunggu review</p>
        <Lines />
        <p className="absolute -right-5 -bottom-5 rounded-image border-2 border-tile-ink bg-on-band px-3 py-1 text-2xl leading-tight">🎉</p>
      </Paper>
    ),
  },
  {
    title: 'Edit atau Hapus Kapan Saja',
    text: 'Catatanmu bisa diedit atau dihapus selama kamu pakai browser yang sama. Jatahnya satu catatan per hari untuk tiap jaringan internet.',
    scene: (
      <Paper className="-rotate-1 bg-note-green">
        <Lines />
        <p className="mt-4 flex gap-4 font-bold underline underline-offset-4"><span>Edit</span><span>Hapus</span></p>
      </Paper>
    ),
  },
];

/** showModal membaca atribut ini untuk memilih fokus pertama, sedangkan autoFocus milik React tidak menuliskannya. */
const startHere = (button: HTMLButtonElement | null) => button?.setAttribute('autofocus', '');

const seen = () => document.cookie.split('; ').some((pair) => pair.startsWith(`${GUIDE_COOKIE}=`));

/** Membuka panduan sekali di kunjungan pertama, setelah layar pembuka selesai supaya tidak bertumpuk. */
export function useFirstVisit(skip: boolean, open: () => void) {
  useEffect(() => {
    if (skip || seen()) return;
    const start = () => {
      document.cookie = `${GUIDE_COOKIE}=1; path=/; max-age=31536000; samesite=lax`;
      open();
    };
    const splash = document.querySelector('.splash');
    if (!splash || getComputedStyle(splash).display === 'none') return start();
    const leave = (event: Event) => { if ((event as AnimationEvent).animationName === 'splash-leave') start(); };
    splash.addEventListener('animationend', leave);
    return () => splash.removeEventListener('animationend', leave);
    // Hanya saat halamannya dibuka.
  }, []);
}

export function MadingGuide({ open, onClose, onWrite }: { open: boolean; onClose: () => void; onWrite: () => void }) {
  const [index, setIndex] = useState(0);
  useEffect(() => { if (open) setIndex(0); }, [open]);
  const step = steps[index]!;
  const last = index === steps.length - 1;
  return (
    <Dialog open={open} onClose={onClose} title="Cara Pakai Mading">
      <div aria-hidden className="mt-4"><WoodBoard><div key={index} className="grid h-52 place-items-center">{step.scene}</div></WoodBoard></div>
      <div aria-live="polite" className="mt-5 min-h-40">
        <p className="text-sm text-muted tabular-nums">Langkah {index + 1} dari {steps.length}</p>
        <h3 className="mt-1 text-xl font-bold">{step.title}</h3>
        <p className="mt-1">{step.text}</p>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="-ml-2 mr-auto min-h-11 rounded-control px-2 font-bold underline underline-offset-4 hover:text-primary" onClick={onClose}>Lewati</button>
        <button type="button" aria-label="Langkah sebelumnya" disabled={index === 0} className="button button-quiet px-3 disabled:opacity-40" onClick={() => setIndex(index - 1)}><CaretLeftIcon aria-hidden size={20} weight="bold" /></button>
        {/* Tombolnya tetap satu elemen, supaya fokus keyboard tidak hilang di langkah terakhir. */}
        <button ref={startHere} type="button" aria-label={last ? undefined : 'Langkah berikutnya'} className={`button button-primary ${last ? '' : 'px-3'}`} onClick={() => (last ? onWrite() : setIndex(index + 1))}>{last ? 'Tulis Catatan' : <CaretRightIcon aria-hidden size={20} weight="bold" />}</button>
      </div>
    </Dialog>
  );
}
