import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Info } from 'lucide-react';
import { BudgetBar } from '../components/budgets/BudgetBar';
import { BudgetCard } from '../components/budgets/BudgetCard';
import { PageHeader } from '../components/layout/PageHeader';
import { BigMoney } from '../components/ui/AnimatedMoney';
import { MonthSelect } from '../components/ui/MonthSelect';
import { Skeleton } from '../components/ui/Skeleton';
import { CATEGORIES, EXPENSE_CATEGORIES } from '../data/categories';
import { budgetStatus } from '../lib/budget';
import { lastMonths, monthKey, monthLabel } from '../lib/date';
import { fadeUp, staggerContainer } from '../lib/motion';
import { inMonth } from '../lib/stats';
import { useStore } from '../state/store';
import { useToast } from '../state/toast';
import { formatMoney } from '../lib/format';

export function Budgets({ loading }: { loading: boolean }) {
  const { transactions, budgets, setBudget, currency } = useStore();
  const toast = useToast();
  const current = monthKey(new Date());
  const [month, setMonth] = useState(current);

  const items = useMemo(() => {
    const rows = inMonth(transactions, month).filter((t) => t.type === 'expense');
    return EXPENSE_CATEGORIES.map((c) => ({
      category: c,
      limit: budgets[c] ?? 0,
      spent: rows.filter((t) => t.category === c).reduce((a, t) => a + t.amount, 0),
    })).sort((a, b) => (b.limit ? b.spent / b.limit : -1) - (a.limit ? a.spent / a.limit : -1));
  }, [transactions, budgets, month]);

  const budgeted = items.filter((i) => i.limit > 0);
  const totalLimit = budgeted.reduce((a, i) => a + i.limit, 0);
  const totalSpent = budgeted.reduce((a, i) => a + i.spent, 0);
  const counts = { ok: 0, warn: 0, over: 0 };
  for (const i of budgeted) counts[budgetStatus(i.spent, i.limit)]++;

  const now = new Date();
  const daysLeft = month === current ? new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1 : undefined;

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-5">
      <PageHeader eyebrow="Guardrails" title="Budgets" subtitle="Monthly limits per category. Bars turn amber at 80% and red when you go over.">
        <MonthSelect value={month} months={lastMonths(6)} onChange={setMonth} className="w-full sm:w-48" />
      </PageHeader>

      <motion.section variants={fadeUp} className="relative isolate overflow-hidden rounded-[2rem] bg-forest-800 p-6 text-mint-50 shadow-[0_30px_60px_-40px_rgba(11,42,29,0.8)] sm:p-8 dark:border dark:border-white/[0.07] dark:bg-forest-900" aria-label="Budget summary">
        <div className="pointer-events-none absolute -top-24 -right-16 -z-10 size-80 rounded-full bg-zest-400/20 blur-3xl" aria-hidden />
        <div className="grain pointer-events-none absolute inset-0 -z-10 opacity-[0.1] invert" aria-hidden />
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-4 w-32 !bg-white/10" />
            <Skeleton className="h-10 w-56 !bg-white/10" />
            <Skeleton className="h-3 !bg-white/10" />
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-mint-100/70">Spent in {monthLabel(month)}</p>
                <p className="mt-2 text-[2.8rem] sm:text-[3.4rem]">
                  <BigMoney value={totalSpent} />
                  <span className="font-display text-lg font-semibold tracking-[-0.02em] text-mint-100/60"> of {formatMoney(totalLimit, currency, { decimals: false })}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full bg-zest-400 px-3 py-1 text-forest-900">{counts.ok} on track</span>
                <span className="rounded-full bg-amber-300/90 px-3 py-1 text-amber-950">{counts.warn} near limit</span>
                <span className="rounded-full bg-rose-400 px-3 py-1 text-rose-950">{counts.over} over</span>
              </div>
            </div>
            <div className="mt-5">
              <BudgetBar spent={totalSpent} limit={totalLimit} label="Total budget used" delay={0.15} trackClassName="bg-white/10" />
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-mint-100/70">
              <Info className="size-3.5 shrink-0" aria-hidden />
              Budgets repeat every month. Demo data only — not financial advice.
            </p>
          </>
        )}
      </motion.section>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="glass space-y-4 p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-11" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-2.5" />
            </div>
          ))}
        </div>
      ) : (
        <motion.div variants={staggerContainer} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((i, idx) => (
            <BudgetCard
              key={`${month}-${i.category}`}
              category={i.category}
              spent={i.spent}
              limit={i.limit}
              daysLeft={daysLeft}
              delay={0.2 + idx * 0.05}
              onSave={(amount) => {
                setBudget(i.category, amount);
                toast(`${CATEGORIES[i.category].label} budget set to ${formatMoney(amount, currency, { decimals: false })}`);
              }}
            />
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
