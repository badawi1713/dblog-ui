import { GenderFemaleIcon, GenderMaleIcon, GenderNeuterIcon, SparkleIcon } from '@phosphor-icons/react';
import type { TeamMember } from '~/lib/api';
import { HoverPopover } from './hover-popover';
import { dexNumber, genderNames, type PokemonGender, type PokemonType, pokemonTypes, SHINY, statNames, teamWeakness, TOP_STAT } from '~/lib/pokemon';

const listing = new Intl.ListFormat('id', { type: 'conjunction' });

export const TypeTags = ({ types }: { types: readonly PokemonType[] }) => (
  <ul aria-label="Tipe" className="flex flex-wrap gap-1.5">
    {types.map((type) => <li key={type} className={`rounded-pill px-2.5 py-0.5 text-sm font-bold text-tile-ink ${pokemonTypes[type].color}`}>{pokemonTypes[type].label}</li>)}
  </ul>
);

/** Sprite-nya piksel, jadi diperbesar tanpa dihaluskan. */
export const Sprite = ({ pokemon: { sprite, name }, className = '' }: { pokemon: Pick<TeamMember, 'sprite' | 'name'>; className?: string }) => (
  <img src={sprite} alt={name} width={96} height={96} className={`object-contain [image-rendering:pixelated] ${className}`} />
);

const genderColors = { male: 'text-male', female: 'text-female', none: 'text-muted' };
const genderIcons = { male: GenderMaleIcon, female: GenderFemaleIcon, none: GenderNeuterIcon };
export function Gender({ value }: { value: PokemonGender | null }) {
  if (!value) return null;
  const Icon = genderIcons[value];
  return <span title={genderNames[value]} className={`inline-flex shrink-0 ${genderColors[value]}`}><Icon aria-hidden size={20} weight="bold" /><span className="sr-only">{genderNames[value]}</span></span>;
}

/** Nama tanpa kata "Shiny", karena sudah ada ikonnya. */
const plainName = (name: string) => name.replace(/^Shiny /, '');
const Name = ({ member }: { member: TeamMember }) => (
  <>
    <span className="min-w-0">{member.nickname || plainName(member.name)}</span>
    {member.number > SHINY && <span title="Shiny" className="inline-flex shrink-0 text-flame"><SparkleIcon aria-hidden size={20} weight="fill" /><span className="sr-only">Shiny</span></span>}
    <Gender value={member.gender} />
  </>
);

const about = ({ nickname, name, dex, level }: TeamMember) => [nickname && plainName(name), dexNumber(dex), level && `Lv. ${level}`].filter(Boolean).join(', ');

const Stats = ({ stats }: { stats: readonly number[] }) => (
  <dl className="space-y-1.5 tabular-nums">
    {stats.map((value, i) => (
      <div key={statNames[i]} className="grid grid-cols-[4.5rem_2.25rem_minmax(0,1fr)] items-center gap-2">
        <dt className="text-muted">{statNames[i]}</dt><dd className="text-right font-bold">{value}</dd>
        <span aria-hidden className="h-2.5 overflow-hidden rounded-pill bg-line"><span style={{ width: `${(value / TOP_STAT) * 100}%` }} className="block h-full rounded-pill bg-chart-coding" /></span>
      </div>
    ))}
  </dl>
);

/** Sprite tim di paspor. Stats-nya muncul saat disorot atau ditekan. */
export const PassportTeam = ({ team }: { team: TeamMember[] }) => (
  <ul aria-label="Tim Pokémon" className="grid grid-cols-6 px-2 pb-3 max-[359px]:grid-cols-3">
    {team.map((member) => (
      <li key={member.id} className="min-w-0">
        <HoverPopover label={`${member.nickname || member.name}, lihat stats`} width={300} tall={300} className="grid h-16 w-full place-items-center rounded-control hover:bg-moss" trigger={/* Pinggir sprite-nya kosong, jadi boleh sedikit melewati kotaknya supaya tidak terlalu kecil. */ <Sprite pokemon={member} className="-m-3 size-15 max-w-none sm:size-19" />}>
          <div className="px-2 pb-1">
            <p className="flex items-center gap-1.5 font-display text-lg leading-tight font-bold wrap-anywhere"><Name member={member} /></p>
            <p className="mb-2 text-sm text-muted">{about(member)}</p>
            <TypeTags types={member.types} />
            <div className="mt-3 text-sm"><Stats stats={member.stats} /></div>
          </div>
        </HoverPopover>
      </li>
    ))}
  </ul>
);

/** Wajib ada di tiap halaman yang menampilkan sprite. */
export const PokemonCredit = ({ className = '' }: { className?: string }) => (
  <p className={`text-sm text-muted ${className}`}>Data dan sprite: <a href="https://pokeapi.co/" rel="noopener" className="link">PokéAPI</a>. Pokémon &copy; Nintendo, Creatures Inc., GAME FREAK inc., dan The Pokémon Company.</p>
);

/** Tim Pokémon pemilik, sampai enam. Tidak tampil sama sekali sebelum diisi. */
export function PokemonTeam({ team }: { team: TeamMember[] }) {
  const weakness = teamWeakness(team);
  return (
    <section aria-labelledby="judul-tim" className="shell mt-(--section-gap)">
      <h2 id="judul-tim" className="text-section">Tim Pokémon-ku</h2>
      {weakness.length > 0 && <p className="mt-3 max-w-[60ch] text-lead text-muted">Paling waspada kalau ketemu tipe {listing.format(weakness.map(({ type }) => pokemonTypes[type].label))}.</p>}
      <ul className="mt-10 grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
        {team.map((member) => (
          <li key={member.id} className="panel overflow-hidden">
            <div className="grid grid-cols-[auto_minmax(0,1fr)]">
              <span className={`grid w-32 place-items-center ${pokemonTypes[member.types[0]!].color}`}><Sprite pokemon={member} className="size-28" /></span>
              <div className="min-w-0 px-5 py-4">
                <h3 className="flex items-center gap-2 text-title wrap-anywhere"><Name member={member} /></h3>
                <p className="mb-2.5 text-muted">{about(member)}</p>
                <TypeTags types={member.types} />
              </div>
            </div>
            <div className="border-t-2 border-line px-5 pt-3 pb-2">
              {member.reason && <p className="text-lg wrap-anywhere">{member.reason}</p>}
              <details>
                <summary className="link w-fit py-2.5">Lihat Stats</summary>
                <div className="mb-3"><Stats stats={member.stats} /></div>
              </details>
            </div>
          </li>
        ))}
      </ul>
      <PokemonCredit className="mt-5" />
    </section>
  );
}
