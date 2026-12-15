export type BudgetStatus = 'ok' | 'warn' | 'over';

const WARN_AT = 80;

export const budgetStatus = (spent: number, limit: number): BudgetStatus => {
  if (limit <= 0) return 'ok';
  const pct = (spent / limit) * 100;
  if (pct > 100) return 'over';
  if (pct >= WARN_AT) return 'warn';
  return 'ok';
};

export const STATUS_STYLES: Record<BudgetStatus, { bar: string; text: string; label: string }> = {
  ok: { bar: 'from-emerald-400 to-teal-500', text: 'text-emerald-600 dark:text-emerald-400', label: 'On track' },
  warn: { bar: 'from-amber-300 to-amber-500', text: 'text-amber-600 dark:text-amber-400', label: 'Near limit' },
  over: { bar: 'from-rose-400 to-rose-600', text: 'text-rose-600 dark:text-rose-400', label: 'Over budget' },
};
