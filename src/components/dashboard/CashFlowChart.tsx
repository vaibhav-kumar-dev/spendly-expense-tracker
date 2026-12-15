import { useMemo } from 'react';
import { useReducedMotion } from 'motion/react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { lastMonths, monthLabel, monthShort } from '../../lib/date';
import { formatCompactMoney, formatMoney } from '../../lib/format';
import { inMonth, sumBy } from '../../lib/stats';
import { useStore } from '../../state/store';
import { useTheme } from '../../state/theme';
import { Card, CardHeader } from '../ui/Card';

interface Point {
  key: string;
  month: string;
  income: number;
  expense: number;
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: ReadonlyArray<{ payload?: unknown }> }) {
  const { currency } = useStore();
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as Point;
  return (
    <div className="rounded-xl border border-zinc-200 bg-white/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur dark:border-white/10 dark:bg-zinc-900/95">
      <p className="mb-1.5 font-semibold text-zinc-900 dark:text-zinc-100">{monthLabel(p.key)}</p>
      <p className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
        <span className="size-2 rounded-full bg-emerald-500" /> Income
        <span className="tabular ml-auto pl-4 font-semibold text-zinc-900 dark:text-zinc-100">{formatMoney(p.income, currency)}</span>
      </p>
      <p className="mt-1 flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
        <span className="size-2 rounded-full bg-rose-400" /> Expenses
        <span className="tabular ml-auto pl-4 font-semibold text-zinc-900 dark:text-zinc-100">{formatMoney(p.expense, currency)}</span>
      </p>
      <p className="mt-1.5 border-t border-zinc-100 pt-1.5 text-zinc-500 dark:border-white/10 dark:text-zinc-400">
        Net <span className="tabular font-semibold text-emerald-600 dark:text-emerald-400">{formatMoney(p.income - p.expense, currency)}</span>
      </p>
    </div>
  );
}

export function CashFlowChart({ className = '' }: { className?: string }) {
  const { transactions, currency } = useStore();
  const { theme } = useTheme();
  const reduce = useReducedMotion();

  const data = useMemo<Point[]>(
    () =>
      lastMonths(6).map((key) => {
        const rows = inMonth(transactions, key);
        return { key, month: monthShort(key), income: sumBy(rows, 'income'), expense: sumBy(rows, 'expense') };
      }),
    [transactions],
  );
  const totalIn = data.reduce((a, d) => a + d.income, 0);
  const totalOut = data.reduce((a, d) => a + d.expense, 0);

  const grid = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(24,24,27,0.06)';
  const tick = theme === 'dark' ? '#71717a' : '#a1a1aa';

  return (
    <Card className={`flex flex-col p-5 ${className}`}>
      <CardHeader
        title="Cash flow"
        subtitle="Income vs expenses, last 6 months"
        action={
          <div className="flex items-center gap-4 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-emerald-500" aria-hidden /> In{' '}
              <span className="tabular font-semibold text-zinc-800 dark:text-zinc-200">{formatCompactMoney(totalIn, currency)}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-rose-400" aria-hidden /> Out{' '}
              <span className="tabular font-semibold text-zinc-800 dark:text-zinc-200">{formatCompactMoney(totalOut, currency)}</span>
            </span>
          </div>
        }
      />
      <div className="mt-4 h-64 sm:h-72 xl:h-auto xl:min-h-72 xl:flex-1" role="img" aria-label={`Cash flow chart. Total income ${formatMoney(totalIn, currency)}, total expenses ${formatMoney(totalOut, currency)} over 6 months.`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="gIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gExpense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fb7185" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#fb7185" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={grid} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: tick, fontSize: 12 }} dy={6} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={56}
              tick={{ fill: tick, fontSize: 11 }}
              tickFormatter={(v: number) => formatCompactMoney(v, currency)}
            />
            <Tooltip content={(props) => <ChartTooltip active={props.active} payload={props.payload} />} cursor={{ stroke: tick, strokeDasharray: '4 4' }} />
            <Area
              type="monotone"
              dataKey="income"
              stroke="#10b981"
              strokeWidth={2.5}
              fill="url(#gIncome)"
              isAnimationActive={!reduce}
              animationDuration={1100}
              activeDot={{ r: 5, strokeWidth: 2, stroke: theme === 'dark' ? '#0a0f0d' : '#fff' }}
            />
            <Area
              type="monotone"
              dataKey="expense"
              stroke="#fb7185"
              strokeWidth={2.5}
              fill="url(#gExpense)"
              isAnimationActive={!reduce}
              animationDuration={1100}
              animationBegin={150}
              activeDot={{ r: 5, strokeWidth: 2, stroke: theme === 'dark' ? '#0a0f0d' : '#fff' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
