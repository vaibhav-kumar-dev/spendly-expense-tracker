import { useState } from 'react';
import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react';
import { Pencil, Trash2 } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { formatMoney } from '../../lib/format';
import { useStore } from '../../state/store';
import type { Transaction } from '../../types';
import { CategoryIcon } from '../ui/CategoryIcon';

interface Props {
  tx: Transaction;
  onEdit: (tx: Transaction) => void;
  onDelete?: (tx: Transaction) => void;
  /** Touch devices reveal delete by swiping left; mouse users get hover actions. */
  swipeable?: boolean;
  meta?: string;
}

const REVEAL = 84;

export function TransactionRow({ tx, onEdit, onDelete, swipeable = false, meta }: Props) {
  const { currency } = useStore();
  const x = useMotionValue(0);
  const actionOpacity = useTransform(x, [-REVEAL, -REVEAL / 2, 0], [1, 0, 0]);
  const [revealed, setRevealed] = useState(false);
  const cat = CATEGORIES[tx.category];
  const income = tx.type === 'income';

  const settle = (open: boolean) => {
    setRevealed(open);
    animate(x, open ? -REVEAL : 0, { type: 'spring', stiffness: 500, damping: 40 });
  };

  const onDragEnd = (_: unknown, info: PanInfo) => settle(info.offset.x < -REVEAL / 2 || info.velocity.x < -400);

  return (
    <div className="group relative overflow-hidden rounded-2xl">
      {swipeable && onDelete && (
        <motion.div style={{ opacity: actionOpacity }} className="absolute inset-y-0 right-0 flex w-[84px] items-center justify-center">
          <button
            type="button"
            onClick={() => onDelete(tx)}
            tabIndex={revealed ? 0 : -1}
            aria-label={`Delete ${tx.note}`}
            className="flex size-12 flex-col items-center justify-center rounded-2xl bg-rose-500 text-white shadow-lg shadow-rose-500/30 active:scale-95"
          >
            <Trash2 className="size-5" aria-hidden />
          </button>
        </motion.div>
      )}
      <motion.div
        style={{ x }}
        drag={swipeable && onDelete ? 'x' : false}
        dragConstraints={{ left: -REVEAL, right: 0 }}
        dragElastic={{ left: 0.15, right: 0 }}
        dragDirectionLock
        onDragEnd={onDragEnd}
        className={`relative flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors sm:px-3 ${
          swipeable ? 'active:bg-forest-800/[0.04] dark:active:bg-white/[0.04]' : 'hover:bg-forest-800/[0.04] dark:hover:bg-white/[0.04]'
        }`}
      >
        <button
          type="button"
          onClick={() => (revealed ? settle(false) : onEdit(tx))}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left"
          aria-label={`Edit ${tx.note}, ${cat.label}, ${income ? '' : 'minus '}${formatMoney(tx.amount, currency)}`}
        >
          <CategoryIcon category={tx.category} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-ink dark:text-zinc-100">{tx.note}</span>
            <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">
              {cat.label}
              {meta && <> · {meta}</>}
            </span>
          </span>
          <span
            className={`tabular shrink-0 font-display text-[15px] font-bold tracking-[-0.02em] ${income ? 'text-emerald-600 dark:text-zest-300' : 'text-ink dark:text-zinc-100'}`}
          >
            {income ? '+' : '−'}
            {formatMoney(tx.amount, currency)}
          </span>
        </button>
        {!swipeable && onDelete && (
          <div className="-ml-3 flex w-0 shrink-0 items-center gap-1 overflow-hidden opacity-0 transition-all duration-200 group-focus-within:ml-0 group-focus-within:w-[72px] group-focus-within:opacity-100 group-hover:ml-0 group-hover:w-[72px] group-hover:opacity-100">
            <button
              type="button"
              onClick={() => onEdit(tx)}
              aria-label={`Edit ${tx.note}`}
              className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 active:scale-90 dark:hover:bg-white/10 dark:hover:text-zinc-200"
            >
              <Pencil className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => onDelete(tx)}
              aria-label={`Delete ${tx.note}`}
              className="rounded-lg p-2 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600 active:scale-90 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
