import { useMemo } from 'react';
import { motion } from 'motion/react';
import { Info, PiggyBank, TrendingDown, TrendingUp } from 'lucide-react';
import { BalanceHero } from '../components/dashboard/BalanceHero';
import { BudgetSnapshot } from '../components/dashboard/BudgetSnapshot';
import { CashFlowChart } from '../components/dashboard/CashFlowChart';
import { CategoryDonut } from '../components/dashboard/CategoryDonut';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { StatCard } from '../components/dashboard/StatCard';
import { PageHeader } from '../components/layout/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { greeting, lastMonths, monthKey, monthLabel } from '../lib/date';
import { staggerContainer } from '../lib/motion';
import { inMonth, monthOverview, sumBy } from '../lib/stats';
import { useStore } from '../state/store';

function TileSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`glass space-y-4 p-5 ${className}`}>
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-36" />
      <Skeleton className="h-4 w-28" />
    </div>
  );
}

export function Dashboard({ loading }: { loading: boolean }) {
  const { transactions } = useStore();
  const key = monthKey(new Date());
  const o = monthOverview(transactions, key);

  const trends = useMemo(() => {
    const months = lastMonths(6).map((m) => inMonth(transactions, m));
    return { income: months.map((r) => sumBy(r, 'income')), expense: months.map((r) => sumBy(r, 'expense')) };
  }, [transactions]);

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-6">
      <PageHeader
        eyebrow={`${greeting()} · ${monthLabel(key)}`}
        title={
          <>
            Your money, <span className="text-forest-600 italic dark:text-zest-300">in hand.</span>
          </>
        }
        subtitle={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-forest-800/10 bg-white/50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400">
            <Info className="size-3" aria-hidden /> Demo data only · not financial advice
          </span>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-12">
        <BalanceHero className="col-span-2 xl:col-span-8 xl:row-span-3" balance={o.balance} change={o.balanceChange} loading={loading} />
        {loading ? (
          <>
            <TileSkeleton className="xl:col-span-4" />
            <TileSkeleton className="xl:col-span-4" />
            <TileSkeleton className="col-span-2 xl:col-span-4" />
          </>
        ) : (
          <>
            <StatCard tone="mint" className="xl:col-span-4" label="Income" value={o.income} icon={TrendingUp} change={o.incomeChange} hint="vs last month" trend={trends.income} />
            <StatCard
              className="xl:col-span-4"
              label="Expenses"
              value={o.expense}
              icon={TrendingDown}
              change={o.expenseChange}
              upIsGood={false}
              hint="vs last month"
              trend={trends.expense}
            />
            <StatCard
              tone="zest"
              className="col-span-2 xl:col-span-4"
              label="Savings rate"
              value={o.savingsRate}
              icon={PiggyBank}
              format="percent"
              change={o.savingsChange}
              changeUnit="pp"
              hint="vs last month"
            />
          </>
        )}

        {loading ? (
          <>
            <div className="glass col-span-2 p-5 xl:col-span-8">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="mt-6 h-64" />
            </div>
            <div className="glass col-span-2 p-5 xl:col-span-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mx-auto mt-6 size-44 rounded-full" />
            </div>
          </>
        ) : (
          <>
            <CashFlowChart className="col-span-2 xl:col-span-8" />
            <CategoryDonut className="col-span-2 xl:col-span-4" />
            <RecentTransactions className="col-span-2 xl:col-span-7" />
            <BudgetSnapshot className="col-span-2 xl:col-span-5" />
          </>
        )}
      </div>
    </motion.div>
  );
}
