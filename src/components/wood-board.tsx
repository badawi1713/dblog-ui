import { type ReactNode, useId } from 'react';

/** Serat tiap papan: garis bergelombang, dan lingkaran mata kayu seperti penampang batang di logo. */
const planks = [
  'M0 22C90 14 170 30 260 22S420 16 480 22M0 44C60 38 110 40 150 46S250 62 310 54 430 38 480 44M0 72C120 82 200 66 300 74S430 80 480 72',
  'M0 118C80 126 180 110 270 118S410 124 480 118M0 142C100 134 210 148 300 140S420 136 480 142M0 170C70 164 160 176 250 168S400 164 480 170',
  'M0 212C110 204 190 220 290 212S430 206 480 212M0 236C80 244 130 240 180 232S330 226 390 238 450 240 480 236M0 266C100 258 230 272 330 264S440 262 480 266',
];

/** Papan kayu Mading. Semuanya digambar sendiri dengan warna batang di logo, dan polanya berulang mengikuti panjang papan. */
export function WoodBoard({ children }: { children: ReactNode }) {
  const id = useId();
  return (
    <div className="relative isolate overflow-hidden rounded-panel border-10 border-wood-frame bg-wood sm:border-14">
      <svg aria-hidden className="absolute inset-0 -z-10 size-full">
        <pattern id={id} width="480" height="288" patternUnits="userSpaceOnUse">
          <g fill="none" strokeWidth="2.5" strokeLinecap="round" className="stroke-wood-grain">
            {planks.map((d) => <path key={d} d={d} />)}
            <ellipse cx="228" cy="50" rx="17" ry="7" /><ellipse cx="228" cy="50" rx="8" ry="2.5" />
            <ellipse cx="96" cy="154" rx="15" ry="6" /><ellipse cx="96" cy="154" rx="6" ry="2" />
            <ellipse cx="346" cy="250" rx="18" ry="7" /><ellipse cx="346" cy="250" rx="8" ry="2.5" />
          </g>
          <path d="M0 95.5H480M0 191.5H480M0 287.5H480M372 0V95M140 96V191M300 192V287" fill="none" strokeWidth="3" className="stroke-wood-seam" />
          <g className="fill-wood-seam">{[[360, 48], [384, 48], [128, 122], [152, 122], [288, 216], [312, 216]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" />)}</g>
        </pattern>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      {children}
    </div>
  );
}
