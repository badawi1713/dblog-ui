// `y` adalah tinggi tanah di titik `x`, ditambah sekitar 3 supaya pangkal batangnya tertanam. Hitung ulang kalau lengkung bukit diubah.
const tree = (x: number, y: number, size: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x="-5" y="-26" width="10" height="28" rx="4" className="fill-field" />
    {/* Hanya daunnya yang bergoyang, berporos di pangkal batang. Awalnya dibedakan supaya tidak serempak, dalam detik bulat supaya langkahnya tetap sama. */}
    <g className="ambient animate-sway fill-primary" style={{ animationDelay: `${-(x % 11)}s` }}>
      <circle cx="0" cy="-50" r="28" /><circle cx="-19" cy="-34" r="18" /><circle cx="19" cy="-34" r="18" />
    </g>
  </g>
);

/**
 * Bukit, pohon, dan awan sederhana. Digambar sendiri untuk website ini, bukan aset dari game mana pun.
 * Gambarnya membesar mengikuti lebar layar, jadi tingginya perlu minimal 11.5vw. Kurang dari itu, bukitnya naik menutupi isi di atasnya.
 */
export function Scenery({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1600 260" preserveAspectRatio="xMidYMax slice" className={`block w-full overflow-visible ${className}`}>
      <path d="M0 150Q200 60 420 120T860 110T1260 90T1600 140V260H0Z" className="fill-hill" />
      {[tree(230, 99, 0.8), tree(660, 149, 0.65), tree(1330, 110, 0.85), tree(1430, 129, 0.6)]}
      <path d="M0 210Q260 130 560 190T1080 180T1600 200V260H0Z" className="fill-grass" />
      {[tree(110, 186, 1.05), tree(980, 207, 0.95), tree(1510, 179, 1.15)]}
    </svg>
  );
}

/** Tiap awan: x, y, ukuran, dan lama geraknya dalam detik. */
const acrossSky = [[130, 70, 1, 38], [690, 40, 0.7, 54], [1420, 80, 1.1, 46]];

/** Satu lapisan per awan, supaya geraknya dikerjakan GPU tanpa menggambar ulang. */
export function Clouds({ at = acrossSky }: { at?: number[][] }) {
  return at.map(([x, y, size, seconds]) => (
    <svg key={x} aria-hidden viewBox="0 0 1600 300" preserveAspectRatio="xMidYMin slice" style={{ animationDuration: `${seconds}s`, animationDelay: `${-seconds! / 2}s` }}
      className="ambient pointer-events-none absolute inset-x-0 top-0 h-72 w-full animate-drift overflow-visible">
      <g transform={`translate(${x} ${y}) scale(${size})`} className="fill-cloud">
        <rect x="-70" y="0" width="140" height="34" rx="17" /><circle cx="-24" cy="2" r="26" /><circle cx="20" cy="-6" r="34" />
      </g>
    </svg>
  ));
}
