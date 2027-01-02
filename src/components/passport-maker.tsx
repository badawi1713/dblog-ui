import { BriefcaseIcon, CakeIcon, CameraIcon, DownloadSimpleIcon, type Icon, IdentificationCardIcon, LeafIcon, PaintBrushIcon, StarIcon } from '@phosphor-icons/react';
import { type FormEvent, type InputHTMLAttributes, useRef, useState } from 'react';
import { type Shown, birthInfo, cardColors, fileNameOf, MAX_SKILLS, type PassportCard, parseSkills } from '~/lib/passport-card';
import { drawPassport } from '~/lib/passport-image';
import { saveImage } from '~/lib/save-image';
import { formatStampDate, today } from '~/lib/format';
import { play } from '~/lib/sound';
import { usePhoto } from '~/lib/use-photo';
import { ArrivalStamp } from './arrival-stamp';
import { Dialog } from './form';
import { ZodiacIcon, zodiacs } from './zodiac-icon';

const blank: PassportCard = { title: 'Paspor', badge: 'Warga db-log', footer: '', greeting: '', favorite: '', job: '', name: '', born: '', shown: 'zodiak', skills: '', color: 'hijau' };
const input = 'min-h-11 w-full min-w-0 border-b-2 border-tile-ink/45 bg-transparent py-1 font-bold text-tile-ink placeholder:font-normal placeholder:text-tile-ink/75 hover:border-tile-ink focus-visible:outline-tile-ink aria-invalid:border-danger';
const done = { dibagikan: 'Paspormu sudah jadi.', diunduh: 'Paspormu sudah jadi. Cek folder unduhanmu, ya.', batal: '' };

/** Tombol dan dialog untuk membuat paspor sendiri. Semuanya berjalan di browser, tidak ada yang dikirim ke server. */
export function PassportMaker({ className }: { className: string }) {
  const [open, setOpen] = useState(false);
  // Disimpan di sini, supaya isinya masih ada kalau dialognya tidak sengaja tertutup.
  const [card, setCard] = useState(blank);
  const [picked, setPicked] = useState<File | undefined>();
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const { ready, preview } = usePhoto(picked, 1200);
  const form = useRef<HTMLFormElement>(null);
  const nameless = error !== '' && !card.name.trim();
  const unreadable = Boolean(picked && ready && !preview);
  const skills = parseSkills(card.skills);
  const now = open ? today() : '';
  const birth = birthInfo(card.born, now);
  const sign = birth ? zodiacs[birth.sign].name : '';
  // Lambang zodiaknya selalu tampil di depan, jadi namanya tidak diulang di pilihan bulan.
  const birthTexts: Record<Shown, string> = { zodiak: sign, bulan: birth?.month ?? '', umur: `${birth?.age} Tahun` };
  const { frame, paper } = cardColors[card.color]!;
  const set = (change: Partial<PassportCard>) => { setCard((current) => ({ ...current, ...change })); setStatus(''); setError(''); };
  const bind = (key: keyof PassportCard, maxLength: number) => ({ value: card[key], maxLength, onChange: (e: { target: { value: string } }) => set({ [key]: e.target.value }) });

  async function save(event: FormEvent) {
    event.preventDefault();
    const root = form.current!;
    setStatus('');
    if (!card.name.trim()) {
      setError('Isi namamu dulu, ya.');
      return root.querySelector<HTMLInputElement>('[name=name]')?.focus();
    }
    setPending(true);
    setError('');
    try {
      const color = (part: string) => getComputedStyle(root.querySelector(`[data-part=${part}]`)!).backgroundColor;
      // Ikon Phosphor yang diisi penuh selalu satu path.
      const path = (part: string) => root.querySelector(`[data-icon=${part}] path`)?.getAttribute('d') ?? '';
      const look = {
        frame: color('frame'), paper: color('paper'), cream: color('cream'), stamp: color('stamp'), date: formatStampDate(now), ink: getComputedStyle(root.querySelector('[data-part=frame]')!).color,
        icons: { star: path('star'), job: path('job'), name: path('name'), leaf: path('leaf') },
        birth: birth && { path: zodiacs[birth.sign].path, text: birthTexts[card.shown] },
      };
      const image = await drawPassport(card, preview, look);
      void play('jepret');
      setStatus(done[await saveImage(image, fileNameOf(card.name))]);
    } catch {
      setError('Gambarnya belum jadi. Coba lagi, ya.');
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" className={`button border-2 border-tile-ink bg-sign px-4 text-tile-ink hover:bg-on-band ${className}`} onClick={() => { setStatus(''); setError(''); setOpen(true); }}><PaintBrushIcon aria-hidden size={20} weight="fill" />Kustom Paspormu</button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Kustom Paspormu">
        <form ref={form} onSubmit={save} noValidate className="mt-2 space-y-5">
          <p>Semua yang ada di kartu bisa kamu ganti. Foto dan tulisanmu nggak dikirim ke mana-mana, cuma diolah di browsermu.</p>
          <fieldset>
            <legend className="mb-1.5 font-bold">Warna Kartu</legend>
            <div className="grid w-fit grid-cols-4 gap-2 sm:grid-cols-8">
              {Object.entries(cardColors).map(([key, { label, frame: tile }]) => (
                <label key={key} title={label} className={`relative size-11 cursor-pointer rounded-control border-2 border-field has-checked:border-primary has-checked:outline-3 has-checked:outline-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary ${tile}`}>
                  <input type="radio" name="color" value={key} checked={card.color === key} onChange={() => set({ color: key })} className="absolute inset-0 cursor-pointer appearance-none rounded-control outline-none" />
                  <span className="sr-only">{label}</span>
                  {card.color === key && <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute inset-0 m-auto w-6 fill-none stroke-tile-ink" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>}
                </label>
              ))}
            </div>
          </fieldset>
          <div data-part="frame" className={`-mx-2 scheme-light rounded-panel p-2.5 pt-0 text-tile-ink ${frame}`}>
            {/* Kartunya selalu pastel, jadi tintanya selalu versi terang. */}
            <span hidden data-part="stamp" className="bg-stamp" />
            <CardInput label="Judul kartu" placeholder="Judul kartu" {...bind('title', 14)} className="mx-auto max-w-60 text-center font-display text-2xl" />
            <div data-part="cream" className="mt-2 overflow-hidden rounded-[22px] bg-on-band">
              <div data-part="paper" className={`grid items-center gap-x-5 gap-y-7 p-4 pb-6 min-[28rem]:grid-cols-[minmax(0,10fr)_minmax(0,13fr)] ${paper}`}>
                <div className="relative mx-auto w-full max-w-40">
                  <label className="group relative block cursor-pointer rounded-panel has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-tile-ink">
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="absolute inset-0 size-full cursor-pointer opacity-0" onChange={(e) => { if (e.target.files?.[0]) { setPicked(e.target.files[0]); setStatus(''); setError(''); } }} />
                    {preview
                      ? <img src={preview} alt="Fotomu di paspor" className="pointer-events-none aspect-4/5 w-full rounded-panel border-6 border-on-band object-cover" />
                      : <span aria-hidden className={`pointer-events-none grid aspect-4/5 w-full place-items-center rounded-panel border-6 border-on-band ${frame}`}><LeafIcon size={64} weight="fill" /></span>}
                    <span className="pointer-events-none absolute inset-x-0 top-3 mx-auto flex w-max items-center gap-1.5 rounded-lg bg-on-band px-2.5 py-1 text-sm font-bold group-hover:underline"><CameraIcon aria-hidden size={18} weight="fill" />{preview ? 'Ganti Foto' : 'Pilih Foto'}</span>
                  </label>
                  <div className="absolute -bottom-4 left-1/2 flex w-[calc(100%+0.75rem)] -translate-x-1/2 -rotate-4 items-center gap-1.5 rounded-lg border-2 border-tile-ink bg-on-band px-2 outline-2 outline-on-band">
                    <span data-icon="leaf" className="shrink-0"><LeafIcon aria-hidden size={18} weight="fill" /></span>
                    <input aria-label="Label di foto" placeholder="Label foto" autoComplete="off" {...bind('badge', 14)} className="min-h-10 w-full min-w-0 bg-transparent font-bold text-tile-ink placeholder:text-tile-ink/75 focus-visible:outline-tile-ink" />
                  </div>
                </div>
                <div className="min-w-0 space-y-1.5">
                  <CardInput label="Salam" placeholder="Salam, contoh: Halo!" {...bind('greeting', 14)} className="mb-3 rounded-image border-0! bg-on-band! px-3.5" />
                  <CardInput label="Favorit" icon={StarIcon} part="star" placeholder="Makanan favorit" {...bind('favorite', 20)} />
                  <CardInput label="Pekerjaan" icon={BriefcaseIcon} part="job" placeholder="Pekerjaan" {...bind('job', 20)} />
                  <CardInput label="Nama" icon={IdentificationCardIcon} part="name" name="name" autoComplete="nickname" placeholder="Nama (wajib)" aria-invalid={nameless} aria-describedby={nameless ? 'galat-paspor' : undefined} {...bind('name', 20)} className="font-display text-xl" />
                  <CardInput label="Tanggal lahir" icon={CakeIcon} type="date" min="1900-01-01" max={now} {...bind('born', 10)} className="cursor-pointer" />
                  {birth && (
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0"><ZodiacIcon sign={birth.sign} size={18} /></span>
                      <select aria-label="Yang tampil di kartu" title="Yang tampil di kartu" value={card.shown} onChange={(e) => set({ shown: e.target.value as Shown })} className={`${input} cursor-pointer`}>{Object.entries(birthTexts).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-4">
                <textarea aria-label="Keahlian" aria-describedby="petunjuk-keahlian" rows={3} placeholder="Keahlian, pisahkan dengan koma" {...bind('skills', 180)} className={`${input} block resize-y rounded-md border-2 px-3`} />
                <p id="petunjuk-keahlian" className="mt-1 text-sm">Contoh: Menyeduh kopi, Main gitar. Paling banyak {MAX_SKILLS}.</p>
                {skills.length > 0 && <ul aria-label="Keahlian di kartu" className="mt-3 flex flex-wrap gap-2">{skills.map((name) => <li key={name} className={`max-w-full rounded-pill px-3.5 py-1 font-bold wrap-break-word ${paper}`}>{name}</li>)}</ul>}
              </div>
              <div className="border-t-2 border-dashed border-tile-ink/30 px-4 py-2"><CardInput label="Tulisan di bawah kartu" placeholder="Catatan (opsional)" {...bind('footer', 24)} /></div>
            </div>
          </div>
          <p role="status" className="text-sm empty:hidden">{picked && !ready ? 'Lagi menyiapkan foto…' : status}</p>
          {(error || unreadable) && <p id="galat-paspor" role="alert" className="text-danger">{error || 'Fotonya nggak bisa dibaca. Coba yang JPG atau PNG.'}</p>}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <ArrivalStamp date={now} className="size-20 shrink-0 max-[22rem]:size-14" />
            <div className="flex flex-wrap justify-end gap-3">
            <button disabled={pending || Boolean(picked && !ready)} className="button button-primary"><DownloadSimpleIcon aria-hidden size={20} weight="bold" />{pending ? 'Menggambar…' : 'Simpan Gambar'}</button>
            </div>
          </div>
        </form>
      </Dialog>
    </>
  );
}

/** Labelnya cukup ikon dan placeholder, supaya kartunya mirip hasil jadinya. Pembaca layar tetap mendapat namanya. */
const CardInput = ({ label, icon: Icon, part, className = '', ...props }: { label: string; icon?: Icon; part?: string } & InputHTMLAttributes<HTMLInputElement>) => (
  <div className="group flex min-w-0 items-center gap-2">
    {Icon && <span data-icon={part} className="shrink-0"><Icon aria-hidden size={18} weight="fill" /></span>}
    {/* Isian tanggal tidak punya placeholder, dan di iPhone tampil kosong. */}
    {props.type === 'date' && <span aria-hidden className="shrink-0">Lahir</span>}
    <input aria-label={label} title={label} autoComplete="off" {...props} className={`${input} ${className}`} />
    {props.type !== 'date' && <span aria-hidden className="hidden shrink-0 text-sm tabular-nums group-focus-within:block">{String(props.value).length}/{props.maxLength}</span>}
  </div>
);
