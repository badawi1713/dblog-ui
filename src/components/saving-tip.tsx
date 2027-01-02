import type { Goal } from '~/lib/api';
import { formatRupiah, savingTip } from '~/lib/goal';

/** Warnanya ikut tempatnya, karena dipakai di kertas pastel Mading dan di admin. */
export function SavingTip({ goal, today, className = '' }: { goal: Pick<Goal, 'price' | 'saved' | 'target_at' | 'bought'>; today: string; className?: string }) {
  const tip = savingTip(goal, today);
  if (!tip) return null;
  return (
    <div className={`text-sm ${className}`}>
      <p>{tip.text}</p>
      {tip.amounts.length > 0 && (
        <ul aria-label="Saran menabung" className="mt-1 flex flex-wrap gap-x-4 tabular-nums">
          {tip.amounts.map(({ unit, amount }) => <li key={unit}><b>{formatRupiah(amount)}</b> per {unit}</li>)}
        </ul>
      )}
    </div>
  );
}
