import { ChevronDown } from 'lucide-react';
import { monthLabel } from '../../lib/date';

interface Props {
  value: string;
  months: string[];
  onChange: (value: string) => void;
  allowAll?: boolean;
  className?: string;
}

export function MonthSelect({ value, months, onChange, allowAll, className = '' }: Props) {
  return (
    <label className={`relative inline-flex ${className}`}>
      <span className="sr-only">Month</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full cursor-pointer appearance-none rounded-full border border-forest-800/10 bg-white/80 pr-9 pl-4 text-sm font-semibold text-ink transition hover:border-forest-800/25 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100 dark:hover:border-white/20"
      >
        {allowAll && <option value="all">All months</option>}
        {[...months].reverse().map((m) => (
          <option key={m} value={m}>
            {monthLabel(m)}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-zinc-400" aria-hidden />
    </label>
  );
}
