// `y` adalah tinggi tanah di titik `x`, ditambah sekitar 3 supaya pangkal batangnya tertanam. Hitung ulang kalau lengkung bukit diubah.
const tree = (x: number, y: number, size: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x="-5" y="-26" width="10" height="28" rx="4" className="fill-field" />
    <circle cx="0" cy="-50" r="28" className="fill-primary" />
    <circle cx="-19" cy="-34" r="18" className="fill-primary" />
    <circle cx="19" cy="-34" r="18" className="fill-primary" />
  </g>
);

/** Bukit, pohon, dan awan sederhana. Digambar sendiri untuk website ini, bukan aset dari game mana pun. */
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

export function Clouds() {
  return (
    <svg aria-hidden viewBox="0 0 1600 300" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 h-72 w-full">
      {[[130, 70, 1], [690, 40, 0.7], [1420, 80, 1.1]].map(([x, y, size]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`} className="fill-cloud">
          <rect x="-70" y="0" width="140" height="34" rx="17" /><circle cx="-24" cy="2" r="26" /><circle cx="20" cy="-6" r="34" />
        </g>
      ))}
    </svg>
  );
}
