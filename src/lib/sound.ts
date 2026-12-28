import { SOUND_COOKIE } from './config';

/** Dari soundcn.xyz, karya Kenney, lisensi CC0. Volumenya sudah dikecilkan di berkasnya. */
const files = { tombol: '/suara/tombol.mp3', tempel: '/suara/tempel.mp3', hapus: '/suara/hapus.mp3', jepret: '/suara/jepret.mp3' };
export type Sound = keyof typeof files;

let context: AudioContext | undefined;
const buffers = new Map<Sound, Promise<AudioBuffer>>();

export const muted = () => document.documentElement.dataset.suara === 'mati';

export function setMuted(next: boolean) {
  if (next) document.documentElement.dataset.suara = 'mati';
  else delete document.documentElement.dataset.suara;
  document.cookie = `${SOUND_COOKIE}=${next ? 'mati' : 'nyala'}; path=/; max-age=31536000; samesite=lax`;
}

async function load(audio: AudioContext, name: Sound) {
  const response = await fetch(files[name]);
  if (!response.ok) throw new Error(`Suara ${name} tidak ada.`);
  return audio.decodeAudioData(await response.arrayBuffer());
}

/** Suara hanya pelengkap: kalau gagal, halamannya tetap jalan tanpa pesan apa pun. */
export async function play(name: Sound) {
  if (muted() || typeof AudioContext === 'undefined') return;
  try {
    // "ambient" supaya di iPhone musik yang sedang diputar tidak berhenti.
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    if (!context && session) session.type = 'ambient';
    const audio = (context ??= new AudioContext());
    if (audio.state !== 'running') await audio.resume();
    if (!buffers.has(name)) buffers.set(name, load(audio, name));
    const source = audio.createBufferSource();
    source.buffer = await buffers.get(name)!;
    source.connect(audio.destination);
    source.start();
  } catch {
    buffers.delete(name);
  }
}

/** Satu pendengar untuk semua tombol. Tautan menu dan tombol editor sengaja diam, karena ditekan terus-menerus. */
export function playButton(event: { target: EventTarget }) {
  const button = (event.target as Element).closest?.('.button, [data-suara-tombol]');
  if (button && !button.matches(':disabled')) void play('tombol');
}
