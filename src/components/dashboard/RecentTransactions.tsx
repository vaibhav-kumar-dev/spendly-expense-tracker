import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Inbox } from 'lucide-react';
import { dayLabel } from '../../lib/date';
import { useEditor } from '../../state/editor';
import { useStore } from '../../state/store';
import { TransactionRow } from '../transactions/TransactionRow';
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
            className="group inline-flex items-center gap-1 rounded-lg text-sm font-semibold text-emerald-600 dark:text-emerald-400"
          >
            View all <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </a>
        }
      />
      {recent.length === 0 ? (
        <div className="py-10 text-center">
          <Inbox className="mx-auto size-8 text-zinc-300 dark:text-zinc-600" aria-hidden />
          <p className="mt-2 text-sm font-medium text-zinc-500">No transactions yet</p>
          <button type="button" onClick={openAdd} className="mt-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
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
