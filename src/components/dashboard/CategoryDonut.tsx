import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PieChart as PieIcon } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { CATEGORIES } from '../../data/categories';
import { lastMonths, monthKey } from '../../lib/date';
import { formatMoney } from '../../lib/format';
import { inMonth, spendByCategory } from '../../lib/stats';
import { useStore } from '../../state/store';
import { useTheme } from '../../state/theme';
import { AnimatedMoney } from '../ui/AnimatedMoney';
import { Card, CardHeader } from '../ui/Card';
import { Segmented } from '../ui/Segmented';

type Range = 'month' | 'six';

export function CategoryDonut({ className = '' }: { className?: string }) {
  const { transactions, currency } = useStore();
  const { theme } = useTheme();
  const reduce = useReducedMotion();
  const [range, setRange] = useState<Range>('month');
  const [hovered, setHovered] = useState<number | null>(null);

  const slices = useMemo(() => {
    const months = lastMonths(6);
    const rows = range === 'month' ? inMonth(transactions, monthKey(new Date())) : transactions.filter((t) => months.includes(monthKey(t.date)));
    return spendByCategory(rows);
  }, [transactions, range]);
  const total = slices.reduce((a, s) => a + s.value, 0);
  const active = hovered !== null ? slices[hovered] : null;

  return (
    <Card className={`flex flex-col p-5 ${className}`}>
      <CardHeader
        title="Spending by category"
        subtitle={range === 'month' ? 'This month' : 'Last 6 months'}
        action={
          <Segmented
            label="Time range"
            size="sm"
            value={range}
            onChange={setRange}
            options={[
              { value: 'month', label: 'Month' },
              { value: 'six', label: '6 mo' },
            ]}
          />
        }
      />
      {slices.length === 0 ? (
        <div className="grid flex-1 place-items-center py-10 text-center">
          <div>
            <PieIcon className="mx-auto size-8 text-zinc-300 dark:text-zinc-600" aria-hidden />
            <p className="mt-2 text-sm font-medium text-zinc-500">No expenses in this period yet</p>
          </div>
        </div>
      ) : (
        <>
          <div className="relative mx-auto mt-2 size-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  key={range}
                  data={slices}
                  dataKey="value"
                  nameKey="category"
                  innerRadius="70%"
                  outerRadius="100%"
                  paddingAngle={2}
                  cornerRadius={6}
                  stroke={theme === 'dark' ? '#0f1513' : '#ffffff'}
                  strokeWidth={2}
                  isAnimationActive={!reduce}
                  animationDuration={900}
                  onMouseEnter={(_, i) => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {slices.map((s, i) => (
                    <Cell
                      key={s.category}
                      fill={CATEGORIES[s.category].color}
                      opacity={hovered === null || hovered === i ? 1 : 0.35}
                      style={{ transition: 'opacity 200ms', outline: 'none' }}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                  {active ? CATEGORIES[active.category].label : 'Total spent'}
                </p>
                <p className="mt-0.5 text-lg font-extrabold tracking-tight">
                  {active ? <span className="tabular">{formatMoney(active.value, currency, { decimals: false })}</span> : <AnimatedMoney value={total} />}
                </p>
              </div>
            </div>
          </div>
          <ul className="mt-5 space-y-2.5">
            {slices.slice(0, 5).map((s, i) => {
              const c = CATEGORIES[s.category];
              const pct = total ? (s.value / total) * 100 : 0;
              return (
                <motion.li
                  key={`${range}-${s.category}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.06 }}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  className="text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: c.color }} aria-hidden />
                    <span className="min-w-0 flex-1 truncate font-medium text-zinc-700 dark:text-zinc-300">{c.label}</span>
                    <span className="tabular text-xs text-zinc-500 dark:text-zinc-400">{pct.toFixed(0)}%</span>
                    <span className="tabular w-24 text-right font-semibold">{formatMoney(s.value, currency, { decimals: false })}</span>
                  </div>
                  <div className="mt-1.5 ml-[18px] h-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/[0.06]">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: c.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : 0.2 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </>
      )}
    </Card>
  );
}
