import { CaretLeftIcon, CaretRightIcon, PushPinIcon, QuestionIcon } from '@phosphor-icons/react';
import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { EventCalendar, UpcomingEvents } from '~/components/event-calendar';
import { Feedback } from '~/components/feedback';
import { Dialog } from '~/components/form';
import { MadingGuide, useFirstVisit } from '~/components/mading-guide';
import { PokemonCredit } from '~/components/pokemon-team';
import { NoteForm } from '~/components/note-form';
import { NoteWall } from '~/components/note-wall';
import { Poof } from '~/components/poof';
import { MadingSkeleton } from '~/components/skeletons';
import { ScrollArea } from '~/components/scroll-area';
import { StickyNote } from '~/components/sticky-note';
import { MadingGrid } from '~/components/mading-grid';
import { GoalWidget } from '~/components/goal-widget';
import { FactsWidget } from '~/components/facts-widget';
import { VisitorWidget } from '~/components/visitor-widget';
import { WoodBoard } from '~/components/wood-board';
import { calm } from '~/lib/calm';
import { ApiError, apiFetch, type BoardNote, type CalendarEvent, type Goal, type Page, query, type VisitorStats } from '~/lib/api';
import { todayInJakarta } from '~/lib/format';
import { arrangeNotes, monthRange, type NoteDraft, noteBody } from '~/lib/mading';
import { play } from '~/lib/sound';
import { goalHead, pageHead, siteUrlOf } from '~/lib/seo';

interface Search { bulan?: string | undefined; halaman?: number | undefined; target?: string | undefined }

export const Route = createFileRoute('/mading')({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const page = Number(raw.halaman);
    const search: Search = {};
    if (typeof raw.bulan === 'string' && /^20\d{2}-(0[1-9]|1[0-2])$/.test(raw.bulan)) search.bulan = raw.bulan;
    if (Number.isInteger(page) && page > 1 && page <= 10_000) search.halaman = page;
    if (typeof raw.target === 'string' && /^[0-9a-f-]{36}$/.test(raw.target)) search.target = raw.target;
    return search;
  },
  loaderDeps: ({ search: { bulan, halaman } }) => ({ bulan, halaman }),
  loader: async ({ deps }) => {
    const today = todayInJakarta();
    const month = deps.bulan ?? today.slice(0, 7);
    const [notes, own, events, upcoming, visitors, goals] = await Promise.all([
      apiFetch<Page<BoardNote>>(`/board/notes${query({ page: deps.halaman })}`),
      apiFetch<{ data: BoardNote[] }>('/board/notes/mine'),
      apiFetch<{ data: CalendarEvent[] }>(`/events${query(monthRange(month))}`),
      apiFetch<{ data: CalendarEvent[] }>('/events/upcoming'),
      // Pelengkap saja, jadi Mading tetap terbuka walau angkanya tidak bisa diambil.
      apiFetch<{ data: VisitorStats | null }>('/visitors').catch(() => ({ data: null })),
      apiFetch<{ data: Goal[] }>('/goals').catch(() => ({ data: [] })),
    ]);
    return { today, month, notes, own: own.data, events: events.data, upcoming: upcoming.data, visitors: visitors.data, goals: goals.data };
  },
  head: ({ matches, match, loaderData }) => {
    const goal = loaderData?.goals.find(({ id }) => id === match.search.target);
    const head = goal ? goalHead(siteUrlOf(matches), goal, loaderData!.today)
      : pageHead(siteUrlOf(matches), { title: 'Mading', description: 'Papan catatan dari pengunjung, plus kalender libur nasional Indonesia dan acara terdekat.', path: '/mading', image: '/mading.jpg', card: true });
    return Object.keys(match.search).length ? { ...head, meta: [...head.meta, { name: 'robots', content: 'noindex, follow' }] } : head;
  },
  pendingComponent: MadingSkeleton,
  component: Mading,
});

const jump = 'flex min-h-11 items-center rounded-pill px-5 font-bold hover:bg-moss';
const HINT = 'Catatanmu aku cek dulu sebelum tampil. Maksimal satu catatan per hari dari jaringan internet yang sama.';

/** Sama dengan lama --animate-poof di styles.css. */
const POOF_MS = 460;

function Mading() {
  const { today, month, notes, own, events, upcoming, visitors, goals } = Route.useLoaderData();
  const router = useRouter();
  const { target } = Route.useSearch();
  // Link yang dibagikan langsung membuka targetnya.
  useEffect(() => { if (target) document.getElementById(`target-${target}`)?.scrollIntoView({ block: 'center' }); }, [target]);
  const [editing, setEditing] = useState<BoardNote | 'baru' | null>(null);
  const [removing, setRemoving] = useState<BoardNote | null>(null);
  // Catatan yang baru ditempel atau sedang dicabut, supaya hanya itu yang bergerak.
  const [moving, setMoving] = useState<{ id: string; motion: 'tempel' | 'cabut' } | null>(null);
  const [guide, setGuide] = useState(false);
  // Yang sudah pernah menempel tidak perlu diajari lagi.
  useFirstVisit(own.length > 0 || target !== undefined, () => setGuide(true));
  const board = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const [notice, setNotice] = useState('');
  const [failed, setFailed] = useState('');
  const { current_page: page, last_page: last } = notes.meta;
  const mine = new Set(own.map(({ id }) => id));
  const shown = arrangeNotes(notes.data, own, page);
  const note = editing === 'baru' || editing === null ? undefined : editing;

  async function save(draft: NoteDraft, photo: File | null) {
    const { data } = await apiFetch<{ data: BoardNote }>(note ? `/board/notes/${note.id}` : '/board/notes', { method: note ? 'PUT' : 'POST', body: noteBody(draft, photo), signal: AbortSignal.timeout(120_000) });
    if (!note) void play('tempel');
    setEditing(null);
    setMoving(note ? null : { id: data.id, motion: 'tempel' });
    setNotice(note ? 'Tersimpan. Kalau isinya berubah, catatanmu aku cek lagi sebelum tampil.' : 'Terkirim, makasih! Catatanmu tampil di papan setelah aku cek.');
    await router.invalidate();
    // Catatan baru ada di paling atas.
    if (!note) board.current?.scrollTo({ top: 0 });
  }
  async function remove(target: BoardNote) {
    setFailed('');
    try {
      await apiFetch(`/board/notes/${target.id}`, { method: 'DELETE' });
    } catch (error) {
      return setFailed(error instanceof ApiError ? error.message : 'Belum terhapus. Coba lagi, ya.');
    }
    setRemoving(null);
    void play('hapus');
    setMoving({ id: target.id, motion: 'cabut' });
    if (!calm()) await new Promise((done) => setTimeout(done, POOF_MS));
    await router.invalidate();
    setMoving(null);
    setNotice('Catatanmu sudah dihapus.');
    // Tombol Hapus tadi ikut hilang, jadi fokus keyboard dipindahkan ke tempat yang masih ada.
    addButton.current?.focus({ preventScroll: true });
  }

  return (
    <div className="shell pt-8 pb-24 sm:pt-16">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
        <h1 className="text-display">Mading</h1>
        <button type="button" aria-label="Cara pakai Mading" title="Cara pakai Mading" onClick={() => setGuide(true)} className="grid size-11 place-items-center rounded-control text-muted hover:bg-raised hover:text-ink active:translate-y-px"><QuestionIcon aria-hidden size={28} weight="bold" /></button>
        <div className="sm:ml-auto"><Feedback /></div>
      </div>
      <p className="mt-4 font-display text-title font-bold text-primary italic" lang="en">Share your thoughts!</p>
      <p className="mt-1 max-w-[52ch] text-lead">Lagi capek, kesel, atau punya cerita receh? Tumpahkan aja di sini, dan bisa anonim. Tiap catatan aku baca dulu, jadi papannya tetap nyaman buat semua. 🙌</p>
      <nav aria-label="Bagian Mading" className="-mx-2 mt-5 flex gap-1 lg:hidden"><a href="#papan" className={jump}>Kata Warga</a><a href="#kalender" className={jump}>Kalender</a>{goals.length > 0 && <a href="#target-beli" className={jump}>Target</a>}</nav>
      <MadingGrid>
        <section id="papan" aria-labelledby="judul-papan" className="min-w-0 scroll-mt-4">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 id="judul-papan" className="text-section">Kata Warga</h2>
            <button ref={addButton} type="button" className="button button-primary" onClick={() => { setNotice(''); setEditing('baru'); }}><PushPinIcon aria-hidden size={20} weight="fill" />Tempel Catatan</button>
          </div>
          <p role="status" className={notice ? 'mb-4 rounded-control bg-moss px-4 py-3 font-bold' : 'sr-only'}>{notice}</p>
          <WoodBoard>
            {shown.length === 0 ? (
              <div className="grid min-h-80 place-items-center p-6"><p className="max-w-[30ch] -rotate-1 rounded-md bg-note-yellow p-6 text-center text-lg font-bold text-tile-ink">Papannya masih kosong. Jadi yang pertama nempel, yuk!</p></div>
            ) : (
              <ScrollArea key={page} ref={board} id="papan-kata-warga" label="Catatan di papan">
                <NoteWall>
                  {shown.map((item, index) => (
                    <li key={item.id} className="relative" inert={moving?.id === item.id && moving.motion === 'cabut'}>
                      <StickyNote note={item} index={index} motion={moving?.id === item.id ? moving.motion : 'datang'}>
                        {mine.has(item.id) && (
                          <div className={`-mx-2 mt-2 flex gap-1 ${item.reply || item.reply_pokemon ? '' : '-mb-2'}`}>
                            <button type="button" className="min-h-11 px-2 font-bold underline underline-offset-4 focus-visible:outline-tile-ink" onClick={() => { setNotice(''); setEditing(item); }}>Edit</button>
                            <button type="button" className="min-h-11 px-2 font-bold underline underline-offset-4 focus-visible:outline-tile-ink" onClick={() => { setFailed(''); setNotice(''); setRemoving(item); }}>Hapus</button>
                          </div>
                        )}
                      </StickyNote>
                      {moving?.id === item.id && moving.motion === 'cabut' && <Poof />}
                    </li>
                  ))}
                </NoteWall>
              </ScrollArea>
            )}
          </WoodBoard>
          {shown.some((item) => item.pokemon || item.reply_pokemon) && <PokemonCredit className="mt-4" />}
          {last > 1 && (
            <nav aria-label="Halaman papan" className="mt-5 flex items-center justify-center gap-4">
              {page > 1 && <Link to="/mading" hash="papan" search={(old: Search) => ({ ...old, halaman: page > 2 ? page - 1 : undefined })} className="button button-quiet"><CaretLeftIcon aria-hidden size={18} weight="bold" />Lebih Baru</Link>}
              <span className="tabular-nums">{page} dari {last}</span>
              {page < last && <Link to="/mading" hash="papan" search={(old: Search) => ({ ...old, halaman: page + 1 })} className="button button-quiet">Lebih Lama<CaretRightIcon aria-hidden size={18} weight="bold" /></Link>}
            </nav>
          )}
        </section>
        <div className="min-w-0 space-y-6">
          <UpcomingEvents events={upcoming} today={today} />
          <EventCalendar month={month} events={events} today={today} />
        </div>
        {goals.length > 0 && <GoalWidget goals={goals} today={today} />}
        {visitors && <VisitorWidget stats={visitors} />}
        <FactsWidget today={today} />
      </MadingGrid>
      <MadingGuide open={guide} onClose={() => setGuide(false)} onWrite={() => { setGuide(false); setNotice(''); setEditing('baru'); }} />
      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={note ? 'Edit Catatan' : 'Tempel Catatan'}>
        <NoteForm note={note} hint={note ? 'Kalau isinya berubah, catatannya turun dulu dari papan sampai aku cek lagi.' : HINT} submitLabel={note ? 'Simpan' : 'Kirim'} onSave={save} onCancel={() => setEditing(null)} />
      </Dialog>
      <Dialog open={removing !== null} onClose={() => setRemoving(null)} title="Hapus catatan ini?">
        <p className="mt-3 text-muted">Catatannya hilang dari papan. Jatah satu catatan hari ini tetap terhitung.</p>
        {failed && <p role="alert" className="mt-3 text-danger">{failed}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="button button-quiet" onClick={() => setRemoving(null)}>Batal</button>
          <button type="button" className="button border-2 border-danger text-danger hover:bg-raised" onClick={() => remove(removing!)}>Hapus Catatan</button>
        </div>
      </Dialog>
    </div>
  );
}
