import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { useCountUp } from '../../hooks/useCountUp';
import { formatPercent } from '../../lib/format';
import { fadeUp } from '../../lib/motion';
import { AnimatedMoney } from '../ui/AnimatedMoney';

interface Props {
  label: string;
  value: number;
  icon: LucideIcon;
  /** Percent change, or percentage-point change when `unit` is 'pp' */
  change: number;
  changeUnit?: '%' | 'pp';
  /** Whether a rising value is good news (drives chip colour) */
  upIsGood?: boolean;
  format?: 'money' | 'percent';
  hint: string;
  featured?: boolean;
  className?: string;
}

function AnimatedPercent({ value }: { value: number }) {
  const shown = useCountUp(value);
  return (
    <span className="tabular">
      <span className="sr-only">{value.toFixed(1)}%</span>
      <span aria-hidden>{shown.toFixed(1)}%</span>
    </span>
  );
}

export function StatCard({ label, value, icon: Icon, change, changeUnit = '%', upIsGood = true, format = 'money', hint, featured, className = '' }: Props) {
  const up = change >= 0;
  const good = up === upIsGood || Math.abs(change) < 0.05;
  const changeText = changeUnit === 'pp' ? `${change > 0 ? '+' : ''}${change.toFixed(1)} pts` : formatPercent(change);
  const Arrow = up ? ArrowUpRight : ArrowDownRight;

  return (
    <motion.section
      variants={fadeUp}
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={
        featured
          ? `relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 p-5 text-white shadow-xl shadow-emerald-600/20 dark:from-emerald-500/90 dark:via-emerald-600/80 dark:to-teal-800 ${className}`
          : `glass min-w-0 p-4 sm:p-5 ${className}`
      }
    >
      {featured && (
        <>
          <div className="pointer-events-none absolute -top-16 -right-10 size-44 rounded-full bg-white/15 blur-2xl" aria-hidden />
          <div className="pointer-events-none absolute -bottom-20 -left-10 size-40 rounded-full bg-teal-300/20 blur-2xl" aria-hidden />
        </>
      )}
      <div className="relative flex items-center justify-between gap-2">
        <h3 className={`truncate text-sm font-semibold ${featured ? 'text-emerald-50' : 'text-zinc-500 dark:text-zinc-400'}`}>{label}</h3>
        <span
          className={`grid size-9 place-items-center rounded-xl ${
            featured ? 'bg-white/15 text-white' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
          }`}
          aria-hidden
        >
          <Icon className="size-[18px]" />
        </span>
      </div>
      <p className={`relative mt-3 leading-tight font-extrabold tracking-tight ${featured ? 'text-[28px] text-white sm:text-[26px]' : 'text-lg sm:text-[26px]'}`}>
        {format === 'money' ? <AnimatedMoney value={value} /> : <AnimatedPercent value={value} />}
      </p>
      <div className="relative mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span
          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-bold ${
            featured
              ? 'bg-white/20 text-white'
              : good
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
          }`}
        >
          <Arrow className="size-3.5" aria-hidden />
          <span className="tabular">{changeText}</span>
        </span>
        <span className={featured ? 'text-emerald-50/90' : 'text-zinc-500 dark:text-zinc-400'}>{hint}</span>
      </div>
    </motion.section>
  );
}
