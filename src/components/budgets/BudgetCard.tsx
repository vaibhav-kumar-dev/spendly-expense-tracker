import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, CircleAlert, Pencil, X } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { budgetStatus, STATUS_STYLES } from '../../lib/budget';
import { CURRENCIES, formatMoney } from '../../lib/format';
import { fadeUp } from '../../lib/motion';
import { useStore } from '../../state/store';
import type { ExpenseCategory } from '../../types';
import { CategoryIcon } from '../ui/CategoryIcon';
import { BudgetBar } from './BudgetBar';

interface Props {
  category: ExpenseCategory;
  spent: number;
  limit: number;
  /** Days left in the month, when looking at the current month */
  daysLeft?: number;
  delay: number;
  onSave: (amount: number) => void;
}

const validate = (raw: string) => {
  const v = raw.trim();
  if (!v) return 'Enter a monthly limit.';
  if (!/^\d+(\.\d{0,2})?$/.test(v)) return 'Numbers only, up to 2 decimals.';
  if (Number(v) <= 0) return 'Limit must be greater than zero.';
  if (Number(v) > 10_000_000) return 'That limit looks too large.';
  return null;
};

export function BudgetCard({ category, spent, limit, daysLeft, delay, onSave }: Props) {
  const { currency } = useStore();
  const meta = CATEGORIES[category];
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const status = budgetStatus(spent, limit);
  const pct = limit > 0 ? (spent / limit) * 100 : 0;
  const remaining = limit - spent;
  const inputId = `budget-${category}`;

  const startEdit = () => {
    setDraft(limit > 0 ? String(limit) : '');
    setError(null);
    setEditing(true);
  };

  const save = () => {
    const err = validate(draft);
    if (err) {
      setError(err);
      return;
    }
    onSave(Math.round(Number(draft) * 100) / 100);
    setEditing(false);
  };

  return (
    <motion.article variants={fadeUp} layout whileHover={{ y: -2 }} className="glass flex flex-col p-5">
      <div className="flex items-center gap-3">
        <CategoryIcon category={category} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-lg font-bold tracking-[-0.03em]">{meta.label}</h3>
          {limit > 0 ? (
            <p className={`text-xs font-semibold ${STATUS_STYLES[status].text}`}>{STATUS_STYLES[status].label}</p>
          ) : (
            <p className="text-xs font-medium text-zinc-500">No budget set</p>
          )}
        </div>
        {!editing && (
          <button
            type="button"
            onClick={startEdit}
            aria-label={`Edit ${meta.label} budget`}
            className="rounded-xl p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 active:scale-90 dark:hover:bg-white/10 dark:hover:text-zinc-200"
          >
            <Pencil className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {editing ? (
          <motion.form
            key="edit"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
            className="mt-4"
            noValidate
          >
            <label htmlFor={inputId} className="mb-1.5 block text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Monthly limit
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-zinc-400">
                  {CURRENCIES[currency].symbol}
                </span>
                <input
                  id={inputId}
                  autoFocus
                  inputMode="decimal"
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value.replace(',', '.'));
                    if (error) setError(validate(e.target.value.replace(',', '.')));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.stopPropagation();
                      setEditing(false);
                    }
                  }}
                  aria-invalid={!!error}
                  aria-describedby={`${inputId}-error`}
                  className={`tabular h-10 w-full rounded-full border bg-white pr-3 pl-8 text-sm font-semibold transition focus:ring-4 focus:ring-emerald-500/15 focus:outline-none dark:bg-white/[0.04] ${
                    error ? 'border-rose-400 dark:border-rose-500/70' : 'border-forest-800/15 focus:border-emerald-500 dark:border-white/10'
                  }`}
                />
              </div>
              <button
                type="submit"
                aria-label="Save budget"
                className="grid size-10 place-items-center rounded-full bg-zest-400 text-forest-900 shadow-md shadow-zest-500/30 transition active:scale-90"
              >
                <Check className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label="Cancel editing"
                className="grid size-10 place-items-center rounded-full border border-forest-800/15 text-zinc-500 transition hover:text-zinc-800 active:scale-90 dark:border-white/10 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <AnimatePresence initial={false}>
              {error && (
                <motion.p
                  id={`${inputId}-error`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-1.5 overflow-hidden pt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  <CircleAlert className="size-3.5 shrink-0" aria-hidden />
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.form>
        ) : (
          <motion.div key="view" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            <div className="mt-4 flex items-end justify-between gap-2">
              <p className="num-display text-[1.7rem]">
                {formatMoney(spent, currency, { decimals: false })}
                <span className="font-sans text-sm font-medium tracking-normal text-zinc-500"> / {limit > 0 ? formatMoney(limit, currency, { decimals: false }) : '—'}</span>
              </p>
              {limit > 0 && <span className={`tabular text-sm font-bold ${STATUS_STYLES[status].text}`}>{Math.round(pct)}%</span>}
            </div>
            <div className="mt-3">
              <BudgetBar spent={spent} limit={limit} delay={delay} label={`${meta.label} budget`} />
            </div>
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              {limit <= 0 ? (
                <button type="button" onClick={startEdit} className="font-semibold text-forest-600 underline decoration-zest-400 decoration-2 underline-offset-4 dark:text-zest-300">
                  Set a monthly budget
                </button>
              ) : remaining < 0 ? (
                <>
                  <span className="tabular font-semibold text-rose-600 dark:text-rose-400">{formatMoney(-remaining, currency)}</span> over budget
                </>
              ) : (
                <>
                  <span className="tabular font-semibold text-zinc-800 dark:text-zinc-200">{formatMoney(remaining, currency)}</span> left
                  {daysLeft !== undefined && daysLeft > 0 && (
                    <> · about {formatMoney(remaining / daysLeft, currency, { decimals: false })}/day</>
                  )}
                </>
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
