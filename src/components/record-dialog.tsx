import { XIcon } from '@phosphor-icons/react';
import { useLocation, useRouter } from '@tanstack/react-router';
import { type FormEvent, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { focusInvalid } from './form';
import { type RecordForm, SaveBar } from './record-form';

const NOTICE_MS = 4000;
type List = '/admin/pengalaman' | '/admin/buku' | '/admin/kuliah' | '/admin/kategori' | '/admin/tim' | '/admin/mading/kalender' | '/admin/mading/target';

declare module '@tanstack/react-router' {
  interface HistoryState { notice?: string }
}

/** Jalan kembali dari dialog ke daftarnya. Daftarnya tidak ikut tergulir ke atas. */
export function useBackToList(list: List) {
  const router = useRouter();
  const go = (options: { ignoreBlocker?: boolean; state?: { notice: string }; year?: number | undefined }) => router.navigate({
    to: list, search: (old: { tahun?: number | undefined }) => (options.year ? { tahun: options.year } : { tahun: old.tahun }), replace: true, resetScroll: false,
    ...(options.ignoreBlocker ? { ignoreBlocker: true } : {}), ...(options.state ? { state: options.state } : {}),
  });
  return {
    /** Tertahan dulu kalau ada perubahan yang belum disimpan. */
    close: () => { void go({}); },
    done: async (notice: string, year?: number) => {
      await go({ ignoreBlocker: true, state: { notice }, year });
      await router.invalidate();
    },
  };
}

/** Kerangka dialog form admin: selebar layar di HP, kartu di tengah di layar lebar. Hanya isinya yang digulir. */
function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Layout effect, karena close() harus jalan selagi dialognya masih di halaman. Kalau tidak, fokusnya tidak kembali ke daftar.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // Fokus mulai dari judul, supaya keyboard HP tidak langsung menutupi isinya.
    dialog.querySelector('h2')!.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={titleId}
      onCancel={(e) => { if (e.target !== e.currentTarget) return; e.preventDefault(); onClose(); }}
      // Escape kedua ditutup paksa oleh Chrome, padahal bisa jadi ada tulisan yang belum disimpan. Dialognya dibuka lagi dan ditanya dulu.
      onClose={(e) => { if (e.target !== e.currentTarget || !ref.current || ref.current.open) return; ref.current.showModal(); onClose(); }}
      className="m-auto h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-paper text-ink backdrop:bg-scrim open:flex sm:h-auto sm:max-h-[calc(100dvh-48px)] sm:w-[min(640px,calc(100%-32px))] sm:rounded-panel sm:border-2 sm:border-line">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-line pt-[max(10px,env(safe-area-inset-top))] pr-3 pb-2.5 pl-4 sm:pl-6">
        <h2 id={titleId} tabIndex={-1} className="min-w-0 text-title wrap-anywhere outline-none">{title}</h2>
        <button type="button" aria-label="Tutup dialog" title="Tutup" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-control text-muted hover:bg-raised hover:text-ink active:translate-y-px"><XIcon aria-hidden size={22} weight="bold" /></button>
      </div>
      {children}
    </dialog>
  );
}

/** Form pendek di atas daftarnya. Alamatnya tetap sendiri, jadi tombol Kembali di HP menutup dialognya. */
export function RecordDialog({ title, list, record, publicUrl, deleting, children }: {
  title: string; list: List; record: RecordForm & { submit: (event: FormEvent) => Promise<void> };
  publicUrl?: string | undefined; deleting?: { button: string; title: string; text: string }; children: ReactNode;
}) {
  const form = useRef<HTMLFormElement>(null);
  const { close } = useBackToList(list);
  // Isian yang salah bisa ada di luar bagian yang terlihat.
  useEffect(() => { if (record.error) focusInvalid(form.current); }, [record.error]);
  return (
    <Sheet title={title} onClose={close}>
      <form ref={form} onSubmit={record.submit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">{children}</div>
        <SaveBar record={record} publicUrl={publicUrl} {...(deleting ? { deleting } : {})} inDialog />
      </form>
    </Sheet>
  );
}

export function MissingRecord({ list }: { list: List }) {
  const { close } = useBackToList(list);
  return (
    <Sheet title="Datanya nggak ketemu" onClose={close}>
      <div className="px-4 py-5 sm:px-6"><p className="text-lg">Mungkin sudah dihapus dari perangkat lain.</p><button type="button" onClick={close} className="button button-primary mt-6">Kembali ke daftar</button></div>
    </Sheet>
  );
}

/** Kabar singkat setelah dialognya tertutup. Hanya untuk perubahan selama daftar ini terbuka, jadi tidak muncul lagi saat dimuat ulang. */
export function ListNotice() {
  const { notice, key } = useLocation({ select: ({ state }) => ({ notice: state.notice, key: state.__TSR_key }), structuralSharing: true });
  const [shown, setShown] = useState('');
  const seen = useRef(key);
  useEffect(() => {
    if (seen.current === key) return;
    seen.current = key;
    setShown(notice ?? '');
  }, [notice, key]);
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(''), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [shown]);
  return <p role="status" className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 flex justify-center lg:bottom-6">{shown && <span className="rounded-pill bg-band px-5 py-2.5 font-bold wrap-anywhere text-on-band">{shown}</span>}</p>;
}
