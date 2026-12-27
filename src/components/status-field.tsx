import type { Status } from '~/lib/api';
import { statuses, statusLabel } from '~/lib/format';

const hint: Record<Status, string> = {
  draft: 'Belum selesai, hanya kamu yang melihat.',
  privat: 'Selesai, hanya kamu yang melihat.',
  publik: 'Semua orang dan mesin pencari bisa melihat.',
};

export function StatusField({ value, onChange }: { value: Status; onChange: (status: Status) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-bold">Siapa yang bisa melihat</legend>
      {statuses.map((status) => (
        <label key={status} className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
          <input type="radio" name="status" value={status} checked={value === status} onChange={() => onChange(status)} className="mt-1 size-4 accent-primary" />
          <span><span className="font-bold">{statusLabel[status]}</span><span className="block text-sm text-muted">{hint[status]}</span></span>
        </label>
      ))}
    </fieldset>
  );
}
