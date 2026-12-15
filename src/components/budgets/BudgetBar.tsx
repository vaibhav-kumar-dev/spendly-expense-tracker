import { motion, useReducedMotion } from 'motion/react';
import { budgetStatus, STATUS_STYLES } from '../../lib/budget';

interface Props {
  spent: number;
  limit: number;
  label: string;
  size?: 'sm' | 'md';
  delay?: number;
  trackClassName?: string;
}

export function BudgetBar({ spent, limit, label, size = 'md', delay = 0, trackClassName = 'bg-forest-800/[0.08] dark:bg-white/[0.07]' }: Props) {
  const reduce = useReducedMotion();
  const pct = limit > 0 ? (spent / limit) * 100 : 0;
  const status = budgetStatus(spent, limit);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(Math.min(pct, 100))}
      aria-valuetext={`${Math.round(pct)}% used, ${STATUS_STYLES[status].label.toLowerCase()}`}
      className={`relative w-full overflow-hidden rounded-full ${trackClassName} ${size === 'sm' ? 'h-2' : 'h-3'}`}
    >
      <motion.div
        className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${STATUS_STYLES[status].bar}`}
        initial={{ width: reduce ? `${Math.min(pct, 100)}%` : '0%' }}
        animate={{ width: `${Math.min(pct, 100)}%` }}
        transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : delay, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}
