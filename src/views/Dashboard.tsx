import { motion } from 'motion/react';
import { Info, PiggyBank, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { BudgetSnapshot } from '../components/dashboard/BudgetSnapshot';
import { CashFlowChart } from '../components/dashboard/CashFlowChart';
import { CategoryDonut } from '../components/dashboard/CategoryDonut';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { StatCard } from '../components/dashboard/StatCard';
import { PageHeader } from '../components/layout/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { greeting, monthKey, monthLabel } from '../lib/date';
import { staggerContainer } from '../lib/motion';
import { monthOverview } from '../lib/stats';
import { useStore } from '../state/store';

function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading overview">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={`glass space-y-4 p-5 ${i === 0 ? 'col-span-2 sm:col-span-1' : ''}`}>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-4 w-32" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="glass p-5 xl:col-span-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-6 h-64" />
        </div>
        <div className="glass p-5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mx-auto mt-6 size-44 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function Dashboard({ loading }: { loading: boolean }) {
  const { transactions } = useStore();
  const key = monthKey(new Date());
  const o = monthOverview(transactions, key);

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-5">
      <PageHeader
        eyebrow={greeting()}
        title="Your money at a glance"
        subtitle={
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            {monthLabel(key)} overview
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-200/60 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-white/[0.06] dark:text-zinc-400">
              <Info className="size-3" aria-hidden /> Demo data only · not financial advice
            </span>
          </span>
        }
      />
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard featured className="col-span-2 sm:col-span-1" label="Total balance" value={o.balance} icon={Wallet} change={o.balanceChange} hint="this month" />
            <StatCard label="Income" value={o.income} icon={TrendingUp} change={o.incomeChange} hint="vs last month" />
            <StatCard label="Expenses" value={o.expense} icon={TrendingDown} change={o.expenseChange} upIsGood={false} hint="vs last month" />
            <StatCard
              className="col-span-2 sm:col-span-1"
              label="Savings rate"
              value={o.savingsRate}
              icon={PiggyBank}
              format="percent"
              change={o.savingsChange}
              changeUnit="pp"
              hint="vs last month"
            />
          </div>
          <div className="grid gap-5 xl:grid-cols-3">
            <CashFlowChart className="xl:col-span-2" />
            <CategoryDonut />
          </div>
          <div className="grid gap-5 xl:grid-cols-3">
            <RecentTransactions className="xl:col-span-2" />
            <BudgetSnapshot />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
