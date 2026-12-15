import { ArrowRight } from 'lucide-react';
import { CATEGORIES, EXPENSE_CATEGORIES } from '../../data/categories';
import { budgetStatus, STATUS_STYLES } from '../../lib/budget';
import { monthKey } from '../../lib/date';
import { formatMoney } from '../../lib/format';
import { inMonth } from '../../lib/stats';
import { useStore } from '../../state/store';
import { BudgetBar } from '../budgets/BudgetBar';
import { Card, CardHeader } from '../ui/Card';
import { CategoryIcon } from '../ui/CategoryIcon';

export function BudgetSnapshot({ className = '' }: { className?: string }) {
  const { transactions, budgets, currency } = useStore();
  const rows = inMonth(transactions, monthKey(new Date()));
  const items = EXPENSE_CATEGORIES.filter((c) => (budgets[c] ?? 0) > 0)
    .map((c) => {
      const spent = rows.filter((t) => t.type === 'expense' && t.category === c).reduce((a, t) => a + t.amount, 0);
      const limit = budgets[c] ?? 0;
      return { c, spent, limit, pct: spent / limit };
    })
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);

  return (
    <Card className={`p-5 ${className}`}>
      <CardHeader
        title="Budget watch"
        subtitle="Categories closest to their limit"
        action={
          <a href="#/budgets" className="group inline-flex items-center gap-1 rounded-full bg-forest-800/[0.06] px-3 py-1.5 text-sm font-semibold text-forest-700 transition hover:bg-forest-800/10 dark:bg-white/[0.06] dark:text-zest-300 dark:hover:bg-white/10">
            Budgets <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </a>
        }
      />
      <ul className="mt-4 space-y-4">
        {items.map(({ c, spent, limit }, i) => {
          const status = budgetStatus(spent, limit);
          return (
            <li key={c}>
              <div className="mb-2 flex items-center gap-3">
                <CategoryIcon category={c} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{CATEGORIES[c].label}</p>
                  <p className="tabular text-xs text-zinc-500 dark:text-zinc-400">
                    {formatMoney(spent, currency, { decimals: false })} of {formatMoney(limit, currency, { decimals: false })}
                  </p>
                </div>
                <span className={`text-xs font-bold ${STATUS_STYLES[status].text}`}>{Math.round((spent / limit) * 100)}%</span>
              </div>
              <BudgetBar spent={spent} limit={limit} size="sm" delay={0.2 + i * 0.08} label={`${CATEGORIES[c].label} budget`} />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
