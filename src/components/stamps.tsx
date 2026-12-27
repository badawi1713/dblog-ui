import { formatStamp } from '~/lib/format';

export interface Stamped { created_at: string; updated_at: string; created_by?: string | null; updated_by: string | null }

/** Null berarti bukan dari admin, misalnya hasil import. Tidak ditulis sama sekali kalau pembuatnya memang tidak dicatat. */
export const By = ({ who }: { who: string | null | undefined }) => (who === undefined ? null : <span className="wrap-anywhere"> oleh {who ?? 'sistem'}</span>);

/** Kapan dan oleh siapa data dibuat dan terakhir diubah, dalam WIB. Hanya dipakai di admin. */
export const Stamps = ({ record, className = '' }: { record: Stamped; className?: string }) => (
  <p className={`flex flex-wrap gap-x-4 text-sm text-muted ${className}`}>
    <span>Dibuat <time dateTime={record.created_at}>{formatStamp(record.created_at)}</time><By who={record.created_by} /></span>
    <span>Diubah <time dateTime={record.updated_at}>{formatStamp(record.updated_at)}</time><By who={record.updated_by} /></span>
  </p>
);
