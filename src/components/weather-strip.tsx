import {
  CloudFogIcon, CloudIcon, CloudLightningIcon, CloudMoonIcon, CloudRainIcon, CloudSunIcon, DropIcon, type IconProps, MoonStarsIcon, SunHorizonIcon, SunIcon,
} from '@phosphor-icons/react';
import type { ComponentType } from 'react';
import type { Weather } from '~/lib/api';

const looks: Record<Weather['kind'], { label: string; Day: ComponentType<IconProps>; Night?: ComponentType<IconProps>; color: string }> = {
  cerah: { label: 'Cerah', Day: SunIcon, Night: MoonStarsIcon, color: 'bg-tile-yellow' },
  'cerah-berawan': { label: 'Cerah berawan', Day: CloudSunIcon, Night: CloudMoonIcon, color: 'bg-tile-yellow' },
  berawan: { label: 'Berawan', Day: CloudIcon, color: 'bg-tile-sky' },
  kabut: { label: 'Berkabut', Day: CloudFogIcon, color: 'bg-tile-sand' },
  gerimis: { label: 'Gerimis', Day: CloudRainIcon, color: 'bg-tile-sky' },
  hujan: { label: 'Hujan', Day: CloudRainIcon, color: 'bg-tile-sky' },
  petir: { label: 'Hujan petir', Day: CloudLightningIcon, color: 'bg-tile-lilac' },
};
const dotted = (time: string) => time.replace(':', '.');

/** Cuaca di tempat pemilik tinggal. Lokasinya tetap, bukan lokasi pengunjung. */
export function WeatherStrip({ weather }: { weather: Weather }) {
  const { label, Day, Night, color } = looks[weather.kind];
  const Glyph = weather.is_day ? Day : (Night ?? Day);
  const facts = [
    { name: 'Lembap', value: `${weather.humidity}%`, Icon: DropIcon },
    { name: 'Terbit', value: dotted(weather.sunrise), Icon: SunHorizonIcon },
    { name: 'Terbenam', value: dotted(weather.sunset), Icon: MoonStarsIcon },
  ];
  return (
    <section aria-label={`Cuaca ${weather.place}`} className="mb-5 border-b-2 border-line pb-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="flex items-center gap-3">
          <span className={`grid size-13 shrink-0 place-items-center rounded-image text-tile-ink ${color}`}><Glyph aria-hidden size={30} weight="fill" /></span>
          <p className="leading-tight">
            <span className="block font-display text-title leading-tight font-bold">{weather.temperature}°C, {label.toLowerCase()}</span>
            <span className="text-muted">{weather.place}</span>
          </p>
        </div>
        <dl className="flex gap-x-5">
          {facts.map(({ name, value, Icon }) => (
            <div key={name}>
              <dt className="text-sm text-muted">{name}</dt>
              <dd className="flex items-center gap-1 font-bold tabular-nums"><Icon aria-hidden size={18} weight="fill" className="shrink-0" />{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-3 text-sm text-muted">Pukul {dotted(weather.observed_at)} WIB, data dari <a href="https://open-meteo.com/" rel="noopener" className="link">Open-Meteo</a></p>
    </section>
  );
}
