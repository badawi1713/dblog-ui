import { ArrowSquareOutIcon, ShareNetworkIcon, ShoppingBagIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { type Goal, mediaSrcSet, mediaUrl } from '~/lib/api';
import { countdown, formatRupiah, formatTarget, depositText, goalPercent, shopOf } from '~/lib/goal';
import { drawGoal, goalColors } from '~/lib/goal-image';
import { fileNameOf } from '~/lib/passport-card';
import { Dialog } from './form';
import { SavingTip } from './saving-tip';
import { ShareImage } from './share-image';

/** Kertas pastel yang ditempel selotip, sama seperti widget pengunjung. Tulisannya selalu tinta gelap di kedua tema. */
export function GoalWidget({ goals, today }: { goals: Goal[]; today: string }) {
  const [sharing, setSharing] = useState<Goal | null>(null);
  return (
    <section id="target-beli" aria-labelledby="judul-target" className="relative min-w-0 scroll-mt-6 rounded-md bg-note-peach px-5 pt-8 pb-3 text-tile-ink">
      <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-2 rounded-xs bg-tile-teal" />
      <h2 id="judul-target" className="flex items-center gap-2 text-title"><ShoppingBagIcon aria-hidden size={26} weight="fill" className="shrink-0" />Target Beli</h2>
      <ul className="divide-y divide-tile-ink/20">
        {goals.map((goal) => (
          <li key={goal.id} id={`target-${goal.id}`} className={`grid scroll-mt-6 gap-x-4 py-5 ${goal.cover ? 'grid-cols-[auto_minmax(0,1fr)]' : ''}`}>
            {goal.cover && <img src={mediaUrl(goal.cover.id)} srcSet={mediaSrcSet(goal.cover)} sizes="112px" alt={goal.cover.alt} width={goal.cover.width} height={goal.cover.height} loading="lazy" className="size-20 shrink-0 rounded-control object-cover sm:row-span-2 sm:size-28" />}
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="min-w-0 font-display text-xl leading-tight font-bold wrap-anywhere">{goal.name}</h3>
                <button type="button" aria-label={`Bagikan ${goal.name}`} title="Bagikan" onClick={() => setSharing(goal)} className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-tile-ink/10 focus-visible:outline-tile-ink active:translate-y-px"><ShareNetworkIcon aria-hidden size={22} weight="bold" /></button>
              </div>
              {goal.note && <p className="mt-1 wrap-anywhere">{goal.note}</p>}
            </div>
            <div className={`min-w-0 ${goal.cover ? 'max-sm:col-span-2' : ''}`}>
              <div aria-hidden className="mt-3 h-3 overflow-hidden rounded-pill bg-tile-ink/20"><div className="h-full rounded-pill bg-tile-ink" style={{ width: `${goalPercent(goal)}%` }} /></div>
              <p className="mt-1.5 flex flex-wrap justify-between gap-x-4 tabular-nums"><span><b>{formatRupiah(goal.saved)}</b> dari {formatRupiah(goal.price)}</span><b>{goalPercent(goal)}%</b></p>
              <p className="mt-1 flex flex-wrap gap-x-4 text-sm"><b>{countdown(goal, today)}</b><time dateTime={goal.target_at}>{formatTarget(goal)}</time></p>
              {goal.deposits > 0 && <p className="mt-1 text-sm">{depositText(goal)}</p>}
              <SavingTip goal={goal} today={today} className="mt-3 rounded-control bg-tile-ink/8 px-3 py-2" />
              {goal.url && <a href={goal.url} target="_blank" rel="noopener noreferrer nofollow" className="mt-1 -mb-2 flex min-h-11 w-fit max-w-full items-center gap-1.5 font-bold underline underline-offset-4 focus-visible:outline-tile-ink"><ArrowSquareOutIcon aria-hidden size={20} weight="bold" className="shrink-0" /><span className="min-w-0 wrap-anywhere">Lihat di {shopOf(goal.url)}<span className="sr-only">: {goal.name}, buka tab baru</span></span></a>}
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={sharing !== null} onClose={() => setSharing(null)} title="Bagikan Target">{sharing && <ShareGoal goal={sharing} today={today} />}</Dialog>
    </section>
  );
}

const ShareGoal = ({ goal, today }: { goal: Goal; today: string }) => (
  <ShareImage colors={goalColors} draw={(canvas, color) => drawGoal(canvas, goal, today, color)} drawKey={JSON.stringify([goal, today])}
    label={`Gambar target ${goal.name}: ${formatRupiah(goal.saved)} dari ${formatRupiah(goal.price)}, ${countdown(goal, today)}`}
    fileName={fileNameOf(goal.name, 'target')} title={`Target beli: ${goal.name}`} query={`?target=${goal.id}`} />
);
