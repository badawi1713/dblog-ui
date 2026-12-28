import { formatStampDate } from '~/lib/format';

/** Tunas di atas potongan kayu, garis tepinya saja. Dipakai juga oleh gambar di lib/passport-image.ts. */
export const logoOutline = 'M7 24a13 4.5 0 1 0 26 0a13 4.5 0 1 0-26 0M7 24v5c0 2.5 5.8 4.5 13 4.5s13-2 13-4.5v-5M20 24V12M20 14C20 8 16 5 9 5c0 6 4 9 11 9ZM20 12c0-6 4-9 11-9 0 6-4 9-11 9Z';

/** Stempel kedatangan. Cincin luarnya putus di beberapa tempat, seperti tinta yang tidak merata. */
export const ArrivalStamp = ({ date, className = '' }: { date: string; className?: string }) => (
  <svg role="img" aria-label={`Stempel kedatangan, ${formatStampDate(date)}`} viewBox="0 0 120 120" className={`pointer-events-none -rotate-12 fill-none stroke-stamp text-stamp ${className}`}>
    <circle cx="60" cy="60" r="56" strokeWidth="4" strokeDasharray="96 3 58 2 121 4 40 28" strokeDashoffset="14" />
    <circle cx="60" cy="60" r="49" strokeWidth="1.5" />
    <path d={logoOutline} transform="translate(39 11.5) scale(1.05)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <g className="fill-stamp stroke-none font-display font-bold" textAnchor="middle"><text x="60" y="70" fontSize="21">ARRIVED</text><text x="60" y="85.5" fontSize="14">{formatStampDate(date)}</text><text x="60" y="101" fontSize="11">db-log</text></g>
  </svg>
);
