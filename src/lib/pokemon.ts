import type { TeamMember } from './api';

// Nama kelas ditulis utuh, karena Tailwind hanya membuat kelas yang ia temukan di kode.
/** Tabel tipe dari sisi bertahan, disalin dari PokeAPI 28 Desember 2026. */
export const pokemonTypes = {
  normal: { label: 'Normal', color: 'bg-tile-white', weak: ['fighting'], resist: [], immune: ['ghost'] },
  fire: { label: 'Api', color: 'bg-tile-coral', weak: ['ground', 'rock', 'water'], resist: ['bug', 'steel', 'fire', 'grass', 'ice', 'fairy'], immune: [] },
  water: { label: 'Air', color: 'bg-tile-sky', weak: ['grass', 'electric'], resist: ['steel', 'fire', 'water', 'ice'], immune: [] },
  electric: { label: 'Listrik', color: 'bg-tile-yellow', weak: ['ground'], resist: ['flying', 'steel', 'electric'], immune: [] },
  grass: { label: 'Rumput', color: 'bg-tile-green', weak: ['flying', 'poison', 'bug', 'fire', 'ice'], resist: ['ground', 'water', 'grass', 'electric'], immune: [] },
  ice: { label: 'Es', color: 'bg-tile-teal', weak: ['fighting', 'rock', 'steel', 'fire'], resist: ['ice'], immune: [] },
  fighting: { label: 'Petarung', color: 'bg-tile-coral', weak: ['flying', 'psychic', 'fairy'], resist: ['rock', 'bug', 'dark'], immune: [] },
  poison: { label: 'Racun', color: 'bg-tile-lilac', weak: ['ground', 'psychic'], resist: ['fighting', 'poison', 'bug', 'grass', 'fairy'], immune: [] },
  ground: { label: 'Tanah', color: 'bg-tile-sand', weak: ['water', 'grass', 'ice'], resist: ['poison', 'rock'], immune: ['electric'] },
  flying: { label: 'Terbang', color: 'bg-tile-sky', weak: ['rock', 'electric', 'ice'], resist: ['fighting', 'bug', 'grass'], immune: ['ground'] },
  psychic: { label: 'Psikis', color: 'bg-tile-pink', weak: ['bug', 'ghost', 'dark'], resist: ['fighting', 'psychic'], immune: [] },
  bug: { label: 'Serangga', color: 'bg-tile-green', weak: ['flying', 'rock', 'fire'], resist: ['fighting', 'ground', 'grass'], immune: [] },
  rock: { label: 'Batu', color: 'bg-tile-sand', weak: ['fighting', 'ground', 'steel', 'water', 'grass'], resist: ['normal', 'flying', 'poison', 'fire'], immune: [] },
  ghost: { label: 'Hantu', color: 'bg-tile-lilac', weak: ['ghost', 'dark'], resist: ['poison', 'bug'], immune: ['normal', 'fighting'] },
  dragon: { label: 'Naga', color: 'bg-tile-lilac', weak: ['ice', 'dragon', 'fairy'], resist: ['fire', 'water', 'grass', 'electric'], immune: [] },
  dark: { label: 'Gelap', color: 'bg-tile-gray', weak: ['fighting', 'bug', 'fairy'], resist: ['ghost', 'dark'], immune: ['psychic'] },
  steel: { label: 'Baja', color: 'bg-tile-white', weak: ['fighting', 'ground', 'fire'], resist: ['normal', 'flying', 'rock', 'bug', 'steel', 'grass', 'psychic', 'ice', 'dragon', 'fairy'], immune: ['poison'] },
  fairy: { label: 'Peri', color: 'bg-tile-pink', weak: ['poison', 'steel'], resist: ['fighting', 'bug', 'dark'], immune: ['dragon'] },
} as const satisfies Record<string, { label: string; color: string; weak: readonly string[]; resist: readonly string[]; immune: readonly string[] }>;
export type PokemonType = keyof typeof pokemonTypes;

export const TEAM_SIZE = 6;
export const statNames = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'] as const;
/** Angka dasar tertinggi yang mungkin. */
export const TOP_STAT = 255;
export const genderNames = { male: 'Jantan', female: 'Betina', none: 'Netral' } as const;
export type PokemonGender = keyof typeof genderNames;
export const SPRITE_SIZE = 96;
/** Alamat sprite untuk isi Log dan catatan Mading. Berkasnya disimpan server kita sendiri. */
export const spriteUrl = (number: number) => `/api/v1/pokedex/${number}/sprite`;
/** Versi shiny memakai nomor + 20000. Nilai yang sama ada di backend/src/team/regional.ts. */
export const SHINY = 20_000;
export const baseOf = (number: number) => (number > SHINY ? number - SHINY : number);
export const dexNumber = (dex: number) => `#${String(dex).padStart(4, '0')}`;
/** Untuk riwayat, yang hanya mencatat nomornya. */
export const describeNumber = (number: number) => [number > SHINY && 'shiny', baseOf(number) > 1025 ? 'bentuk regional' : dexNumber(baseOf(number))].filter(Boolean).join(' ');

const has = (list: readonly string[], type: string) => list.includes(type);
/** Pengali kerusakan dari serangan bertipe `attack`, misalnya 4 untuk Batu ke Api/Terbang. */
export const damageFrom = (attack: PokemonType, types: readonly PokemonType[]) =>
  types.reduce((total, type) => { const t = pokemonTypes[type]; return total * (has(t.weak, attack) ? 2 : has(t.resist, attack) ? 0.5 : has(t.immune, attack) ? 0 : 1); }, 1);

/** Tipe yang melukai lebih banyak anggota daripada yang menahannya. Butuh minimal dua anggota yang lemah. Diurutkan dari yang paling sakit, jadi 4 kali lipat dihitung dobel. */
export function teamWeakness(team: readonly Pick<TeamMember, 'types'>[]) {
  return (Object.keys(pokemonTypes) as PokemonType[])
    .map((type) => {
      const damage = team.map(({ types }) => damageFrom(type, types));
      const weak = damage.filter((x) => x > 1).length;
      return { type, weak, gap: weak - damage.filter((x) => x < 1).length, pain: damage.reduce((sum, x) => sum + (x ? Math.log2(x) : -2), 0) };
    })
    .filter(({ weak, gap }) => weak >= 2 && gap > 0)
    .toSorted((a, b) => b.pain - a.pain || b.weak - a.weak)
    .slice(0, 3);
}

const plain = (text: string) => text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
/** Nomor dari yang diketik admin: nama di daftar, atau nomornya langsung. Null kalau tidak dikenali. */
export function findNumber(text: string, list: readonly { number: number; name: string }[]) {
  const wanted = plain(text);
  if (/^\d{1,4}$/.test(wanted)) return Number(wanted) >= 1 && Number(wanted) <= 1025 ? Number(wanted) : null;
  if (!wanted) return null;
  // Urutan katanya bebas, jadi "Zoroark Hisuian" juga dikenali.
  const words = (name: string) => name.split(/\s+/).map(plain).toSorted().join(' ').trim();
  return (list.find(({ name }) => plain(name) === wanted) ?? list.find(({ name }) => words(name) === words(text)))?.number ?? null;
}
