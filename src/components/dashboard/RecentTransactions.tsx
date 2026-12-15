import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { dayLabel } from '../../lib/date';
import { useEditor } from '../../state/editor';
import { useStore } from '../../state/store';
import { TransactionRow } from '../transactions/TransactionRow';
import { MiniCoin } from '../three/MiniCoin';
import { Card, CardHeader } from '../ui/Card';

export function RecentTransactions({ className = '' }: { className?: string }) {
  const { transactions } = useStore();
  const { openEdit, openAdd } = useEditor();
  const recent = transactions.slice(0, 6);

  return (
    <Card className={`p-5 ${className}`}>
      <CardHeader
        title="Recent transactions"
        subtitle="Your latest activity"
        action={
          <a
            href="#/transactions"
            className="group inline-flex items-center gap-1 rounded-full bg-forest-800/[0.06] px-3 py-1.5 text-sm font-semibold text-forest-700 transition hover:bg-forest-800/10 dark:bg-white/[0.06] dark:text-zest-300 dark:hover:bg-white/10"
          >
            View all <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </a>
        }
      />
      {recent.length === 0 ? (
        <div className="flex flex-col items-center py-6 text-center">
          <MiniCoin className="size-24" />
          <p className="mt-1 font-display text-lg font-bold tracking-tight">No transactions yet</p>
          <button type="button" onClick={openAdd} className="mt-2 text-sm font-semibold text-forest-600 underline decoration-zest-400 decoration-2 underline-offset-4 dark:text-zest-300">
            Add your first one
          </button>
        </div>
      ) : (
        <ul className="-mx-2 mt-3 sm:-mx-3">
          <AnimatePresence initial={false}>
            {recent.map((tx) => (
              <motion.li key={tx.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <TransactionRow tx={tx} onEdit={openEdit} meta={dayLabel(tx.date)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Card>
  );
}
