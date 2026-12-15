import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Download, Search, X } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { MiniCoin } from '../components/three/MiniCoin';
import { TransactionRow } from '../components/transactions/TransactionRow';
import { MonthSelect } from '../components/ui/MonthSelect';
import { Segmented } from '../components/ui/Segmented';
import { Skeleton } from '../components/ui/Skeleton';
import { CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/categories';
import { useAppActions } from '../hooks/useAppActions';
import { useDeleteWithUndo } from '../hooks/useDeleteWithUndo';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { dayLabel, lastMonths, monthKey } from '../lib/date';
import { formatMoney } from '../lib/format';
import { fadeUp, staggerContainer } from '../lib/motion';
import { sumBy } from '../lib/stats';
import { useEditor } from '../state/editor';
import { useStore } from '../state/store';
import type { CategoryId, Transaction, TxType } from '../types';

type TypeFilter = 'all' | TxType;

function ListSkeleton() {
  return (
    <div className="glass space-y-4 p-5" aria-busy="true" aria-label="Loading transactions">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-10" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export function Transactions({ loading }: { loading: boolean }) {
  const { transactions, currency } = useStore();
  const { openEdit, openAdd } = useEditor();
  const { exportCSV } = useAppActions();
  const deleteWithUndo = useDeleteWithUndo();
  const touch = useMediaQuery('(hover: none) and (pointer: coarse)');

  const [query, setQuery] = useState('');
  const [type, setType] = useState<TypeFilter>('all');
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [month, setMonth] = useState(monthKey(new Date()));

  const months = useMemo(() => {
    const set = new Set([...lastMonths(6), ...transactions.map((t) => monthKey(t.date))]);
    return [...set].sort();
  }, [transactions]);

  const chipCategories: CategoryId[] =
    type === 'income' ? INCOME_CATEGORIES : type === 'expense' ? EXPENSE_CATEGORIES : [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter(
      (t) =>
        (month === 'all' || monthKey(t.date) === month) &&
        (type === 'all' || t.type === type) &&
        (category === 'all' || t.category === category) &&
        (!q || t.note.toLowerCase().includes(q) || CATEGORIES[t.category].label.toLowerCase().includes(q)),
    );
  }, [transactions, query, type, category, month]);

  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const t of filtered) map.set(t.date, [...(map.get(t.date) ?? []), t]);
    return [...map.entries()];
  }, [filtered]);

  const changeType = (next: TypeFilter) => {
    setType(next);
    if (category !== 'all' && next !== 'all' && CATEGORIES[category].type !== next) setCategory('all');
  };

  const hasFilters = query !== '' || type !== 'all' || category !== 'all';
  const clearFilters = () => {
    setQuery('');
    setType('all');
    setCategory('all');
  };

  const income = sumBy(filtered, 'income');
  const expense = sumBy(filtered, 'expense');

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-5">
      <PageHeader eyebrow="Ledger" title="Transactions" subtitle="Search, filter and tidy up every entry.">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => exportCSV(filtered)}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-forest-800/15 bg-white/70 px-4 text-sm font-semibold text-forest-800 transition hover:border-forest-800/30 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/20"
        >
          <Download className="size-4" aria-hidden />
          Export CSV
        </motion.button>
      </PageHeader>

      <motion.div variants={fadeUp} className="glass space-y-3 p-3 sm:p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search transactions</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes or categories"
              className="h-10 w-full rounded-full border border-forest-800/10 bg-white/80 pr-9 pl-10 text-sm font-medium transition placeholder:text-zinc-500 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 focus:outline-none dark:border-white/10 dark:bg-white/[0.04] dark:placeholder:text-zinc-500 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <MonthSelect value={month} months={months} onChange={setMonth} allowAll className="sm:w-48" />
            <Segmented
              className="w-full sm:w-auto"
              label="Transaction type"
              value={type}
              onChange={changeType}
              options={[
                { value: 'all', label: 'All' },
                { value: 'income', label: 'Income' },
                { value: 'expense', label: 'Expense' },
              ]}
            />
          </div>
        </div>
        <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-0.5 sm:-mx-4 sm:px-4" role="group" aria-label="Filter by category">
          {(['all', ...chipCategories] as const).map((id) => {
            const active = category === id;
            const meta = id === 'all' ? null : CATEGORIES[id];
            return (
              <motion.button
                key={id}
                type="button"
                layout
                whileTap={{ scale: 0.95 }}
                onClick={() => setCategory(id)}
                aria-pressed={active}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-forest-800 bg-forest-800 text-zest-300 shadow-sm shadow-forest-800/30 dark:border-zest-400 dark:bg-zest-400 dark:text-forest-900'
                    : 'border-forest-800/10 bg-white/70 text-zinc-700 hover:border-forest-800/25 hover:text-ink dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:text-white'
                }`}
              >
                {meta && <meta.icon className="size-3.5" style={active ? undefined : { color: meta.color }} aria-hidden />}
                {meta ? meta.label : 'All categories'}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-x-5 gap-y-1 px-1 text-sm text-zinc-500 dark:text-zinc-400" aria-live="polite">
        <span>
          <span className="font-semibold text-ink dark:text-zinc-100">{filtered.length}</span> transaction{filtered.length === 1 ? '' : 's'}
        </span>
        <span>
          In <span className="tabular font-semibold text-emerald-700 dark:text-zest-300">{formatMoney(income, currency)}</span>
        </span>
        <span>
          Out <span className="tabular font-semibold text-ink dark:text-zinc-100">{formatMoney(expense, currency)}</span>
        </span>
        {touch && <span className="w-full text-xs text-zinc-500 sm:w-auto">Tip: swipe a row left to delete</span>}
      </motion.div>

      {loading ? (
        <ListSkeleton />
      ) : groups.length === 0 ? (
        <motion.div variants={fadeUp} className="glass grid place-items-center px-6 py-12 text-center">
          <MiniCoin className="size-32" />
          <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em]">{transactions.length === 0 ? 'No transactions yet' : 'Nothing matches these filters'}</h2>
          <p className="mt-1 max-w-xs text-sm text-zinc-500 dark:text-zinc-400">
            {transactions.length === 0 ? 'Add your first expense or income to get started.' : 'Try another month, category or search term.'}
          </p>
          <button
            type="button"
            onClick={transactions.length === 0 ? openAdd : hasFilters ? clearFilters : () => setMonth('all')}
            className="mt-5 rounded-full bg-zest-400 px-5 py-2.5 text-sm font-bold text-forest-900 shadow-md shadow-zest-500/30 transition hover:bg-zest-300 active:scale-95"
          >
            {transactions.length === 0 ? 'Add transaction' : hasFilters ? 'Clear filters' : 'Show all months'}
          </button>
        </motion.div>
      ) : (
        <LayoutGroup>
          <motion.div layout className="space-y-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {groups.map(([date, rows]) => {
                const net = sumBy(rows, 'income') - sumBy(rows, 'expense');
                return (
                  <motion.section
                    key={date}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    className="glass p-2 sm:p-3"
                    aria-label={dayLabel(date)}
                  >
                    <div className="flex items-center justify-between px-2 pt-1 pb-2 sm:px-3">
                      <h2 className="font-display text-sm font-bold tracking-[-0.01em] text-forest-700 dark:text-mint-200">{dayLabel(date)}</h2>
                      <span
                        className={`tabular text-xs font-semibold ${net >= 0 ? 'text-emerald-700 dark:text-zest-300' : 'text-zinc-500 dark:text-zinc-400'}`}
                      >
                        {net >= 0 ? '+' : '−'}
                        {formatMoney(Math.abs(net), currency)}
                      </span>
                    </div>
                    <ul>
                      <AnimatePresence mode="popLayout" initial={false}>
                        {rows.map((tx) => (
                          <motion.li
                            key={tx.id}
                            layout
                            initial={{ opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
                            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                          >
                            <TransactionRow tx={tx} onEdit={openEdit} onDelete={deleteWithUndo} swipeable={touch} />
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  </motion.section>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>
      )}
    </motion.div>
  );
}
