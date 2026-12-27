/** Kepulan debu saat catatan dicabut dari papan. Digambar sendiri: gumpalan awan dan garis cipratan. */
export const Poof = () => (
  <svg aria-hidden viewBox="0 0 200 160" className="pointer-events-none absolute inset-0 m-auto w-56 max-w-full">
    <g className="animate-poof fill-on-band stroke-tile-ink [transform-box:view-box] origin-center" strokeWidth="3" paintOrder="stroke">
      {[[58, 72, 24], [92, 50, 28], [134, 62, 25], [146, 96, 22], [112, 112, 27], [70, 106, 23], [100, 82, 32]].map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
      <g strokeWidth="0">{[[58, 72, 21], [92, 50, 25], [134, 62, 22], [146, 96, 19], [112, 112, 24], [70, 106, 20], [100, 82, 30]].map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}</g>
    </g>
    <path d="M22 56 8 48M30 124l-13 9M100 12V2M172 40l13-9M178 118l14 7" className="animate-burst fill-none stroke-tile-ink [transform-box:view-box] origin-center" strokeWidth="4" strokeLinecap="round" />
  </svg>
);
