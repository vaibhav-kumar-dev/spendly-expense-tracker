import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { useCountUp } from '../../hooks/useCountUp';
import { formatPercent } from '../../lib/format';
import { fadeUp } from '../../lib/motion';
import { BigMoney } from '../ui/AnimatedMoney';

type Tone = 'plain' | 'mint' | 'zest';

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
  tone?: Tone;
  /** Last few months, oldest first, drawn as a sparkline */
  trend?: number[];
  className?: string;
}

const TONES: Record<Tone, string> = {
  plain: 'glass',
  mint: 'rounded-[1.75rem] border border-mint-300/60 bg-mint-100/90 dark:border-white/[0.06] dark:bg-forest-800/55',
  zest: 'rounded-[1.75rem] bg-zest-400 text-forest-900 shadow-[0_20px_40px_-28px_rgba(127,168,12,0.9)] dark:bg-zest-400',
};

function Sparkline({ values }: { values: number[] }) {
  const reduce = useReducedMotion();
  const w = 112;
  const h = 40;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 4 - ((v - min) / (max - min || 1)) * (h - 8)]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-10 w-28 overflow-visible" aria-hidden>
      <motion.path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reduce ? 0 : 1.1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      />
      <circle cx={lx} cy={ly} r={3.5} fill="currentColor" />
    </svg>
  );
}

function AnimatedPercent({ value }: { value: number }) {
  const shown = useCountUp(value);
  return (
    <span className="num-display">
      <span className="sr-only">{value.toFixed(1)}%</span>
      <span aria-hidden>
        {shown.toFixed(1)}
        <span className="text-[0.55em]">%</span>
      </span>
    </span>
  );
}

export function StatCard({ label, value, icon: Icon, change, changeUnit = '%', upIsGood = true, format = 'money', hint, tone = 'plain', trend, className = '' }: Props) {
  const up = change >= 0;
  const good = up === upIsGood || Math.abs(change) < 0.05;
  const changeText = changeUnit === 'pp' ? `${change > 0 ? '+' : ''}${change.toFixed(1)} pts` : formatPercent(change);
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  const zest = tone === 'zest';

  const chip = zest
    ? 'bg-forest-900 text-zest-300'
    : good
      ? 'bg-emerald-500/12 text-emerald-700 dark:bg-zest-400/12 dark:text-zest-300'
      : 'bg-rose-500/12 text-rose-700 dark:text-rose-300';

  return (
    <motion.section
      variants={fadeUp}
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={`relative flex min-w-0 flex-col justify-between overflow-hidden p-4 sm:p-5 ${TONES[tone]} ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className={`truncate text-sm font-semibold ${zest ? 'text-forest-800' : 'text-zinc-600 dark:text-zinc-400'}`}>{label}</h3>
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-full ${
            zest ? 'bg-forest-900 text-zest-300' : 'bg-forest-800/[0.07] text-forest-700 dark:bg-white/[0.07] dark:text-zest-300'
          }`}
          aria-hidden
        >
          <Icon className="size-[18px]" />
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[1.65rem] sm:text-[2.1rem]">
            {format === 'money' ? <BigMoney value={value} fractionClassName="text-[0.5em] opacity-55" /> : <AnimatedPercent value={value} />}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-bold ${chip}`}>
              <Arrow className="size-3.5" aria-hidden />
              <span className="tabular">{changeText}</span>
            </span>
            <span className={zest ? 'text-forest-800/80' : 'text-zinc-500 dark:text-zinc-400'}>{hint}</span>
          </div>
        </div>
        {trend && trend.length > 1 && (
          <div className={`hidden shrink-0 sm:block ${zest ? 'text-forest-800' : good ? 'text-emerald-600 dark:text-zest-300' : 'text-rose-500 dark:text-rose-300'}`}>
            <Sparkline values={trend} />
          </div>
        )}
      </div>
      {zest && format === 'percent' && (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-forest-900/15" role="presentation">
          <motion.div
            className="h-full rounded-full bg-forest-900"
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
            transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      )}
    </motion.section>
  );
}
