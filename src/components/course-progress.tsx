import { bookPercent, formatDuration } from '~/lib/book';

/** Progres satu mata kuliah. Tanpa jumlah pertemuan tetap tidak ada persennya, jadi batangnya tidak digambar. */
export function StudyBar({ passed, lessons, minutes = 0 }: { passed: number; lessons: number | null; minutes?: number }) {
  return (
    <div>
      {lessons !== null && <div aria-hidden className="mb-1.5 h-3 overflow-hidden rounded-pill bg-line"><div className="h-full rounded-pill bg-primary" style={{ width: `${bookPercent(passed, lessons)}%` }} /></div>}
      {lessons !== null && <p className="text-sm text-muted">{passed.toLocaleString('id-ID')} dari {lessons.toLocaleString('id-ID')} pertemuan, {passed >= lessons ? 'selesai' : `${bookPercent(passed, lessons)}%`}</p>}
      {lessons === null && passed > 0 && <p className="text-sm text-muted">{passed.toLocaleString('id-ID')} pertemuan lulus</p>}
      {minutes > 0 && <p className="text-sm text-muted">Total belajar {formatDuration(minutes)}</p>}
    </div>
  );
}
