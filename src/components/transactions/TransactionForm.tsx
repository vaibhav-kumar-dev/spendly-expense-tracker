import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleAlert, Trash2 } from 'lucide-react';
import { CATEGORIES, categoriesFor } from '../../data/categories';
import { todayISO } from '../../lib/date';
import { CURRENCIES } from '../../lib/format';
import { useStore } from '../../state/store';
import type { CategoryId, Transaction, TxType } from '../../types';
import { Segmented } from '../ui/Segmented';

interface Props {
  initial?: Transaction;
  onSubmit: (tx: Omit<Transaction, 'id'>) => void;
  onDelete?: () => void;
}

type Field = 'amount' | 'category' | 'date' | 'note';
type Errors = Partial<Record<Field, string>>;

const NOTE_MAX = 60;

const validate = (v: { amount: string; category: CategoryId | ''; date: string; note: string; type: TxType }): Errors => {
  const errors: Errors = {};
  const amount = v.amount.trim();
  if (!amount) errors.amount = 'Enter an amount.';
  else if (!/^\d+(\.\d{0,2})?$/.test(amount)) errors.amount = 'Use numbers only, with up to 2 decimals.';
  else if (Number(amount) <= 0) errors.amount = 'Amount must be greater than zero.';
  else if (Number(amount) > 10_000_000) errors.amount = 'That looks too large for one transaction.';
  if (!v.category || CATEGORIES[v.category].type !== v.type) errors.category = 'Pick a category.';
  if (!v.date) errors.date = 'Pick a date.';
  else if (v.date > todayISO()) errors.date = 'Date can’t be in the future.';
  else if (v.date < '2000-01-01') errors.date = 'Pick a date after 2000.';
  if (v.note.length > NOTE_MAX) errors.note = `Keep the note under ${NOTE_MAX} characters.`;
  return errors;
};

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="flex items-center gap-1.5 overflow-hidden text-xs font-medium text-rose-600 dark:text-rose-400"
        >
          <CircleAlert className="mt-1.5 size-3.5 shrink-0" aria-hidden />
          <span className="pt-1.5">{message}</span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

const labelCls = 'mb-1.5 block text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400';
const inputCls =
  'h-11 w-full rounded-2xl border bg-white px-3.5 text-sm font-medium text-zinc-900 transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 focus:outline-none dark:bg-white/[0.04] dark:text-zinc-100';
const borderCls = (bad: boolean) => (bad ? 'border-rose-400 dark:border-rose-500/70' : 'border-forest-800/15 dark:border-white/10');

export function TransactionForm({ initial, onSubmit, onDelete }: Props) {
  const { currency } = useStore();
  const [type, setType] = useState<TxType>(initial?.type ?? 'expense');
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [category, setCategory] = useState<CategoryId | ''>(initial?.category ?? '');
  const [date, setDate] = useState(initial?.date ?? todayISO());
  const [note, setNote] = useState(initial?.note ?? '');
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => amountRef.current?.focus(), 120);
    return () => window.clearTimeout(t);
  }, []);

  const errors = validate({ amount, category, date, note, type });
  const show = (f: Field) => (submitted || touched[f] ? errors[f] : undefined);
  const blur = (f: Field) => () => setTouched((t) => ({ ...t, [f]: true }));

  const changeType = (next: TxType) => {
    setType(next);
    if (category && CATEGORIES[category].type !== next) setCategory('');
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0 || !category) {
      const first = (['amount', 'category', 'date', 'note'] as Field[]).find((f) => errors[f]);
      document.getElementById(`tx-${first}`)?.focus();
      return;
    }
    onSubmit({
      type,
      amount: Math.round(Number(amount) * 100) / 100,
      category,
      date,
      note: note.trim() || CATEGORIES[category].label,
    });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5 pt-2">
      <Segmented
        label="Transaction type"
        value={type}
        onChange={changeType}
        className="w-full"
        activeClassName={type === 'income' ? 'bg-zest-400 shadow-sm' : 'bg-forest-800 shadow-sm dark:bg-white'}
        options={[
          { value: 'expense', label: <span className={type === 'expense' ? 'text-white dark:text-forest-900' : ''}>Expense</span> },
          { value: 'income', label: <span className={type === 'income' ? 'text-forest-900' : ''}>Income</span> },
        ]}
      />

      <div>
        <label htmlFor="tx-amount" className={labelCls}>
          Amount
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-2xl font-semibold text-zinc-400">
            {CURRENCIES[currency].symbol}
          </span>
          <input
            ref={amountRef}
            id="tx-amount"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(',', '.'))}
            onBlur={blur('amount')}
            aria-invalid={!!show('amount')}
            aria-describedby="tx-amount-error"
            className={`${inputCls} ${borderCls(!!show('amount'))} tabular h-16 pl-11 font-display text-[2rem] font-bold tracking-[-0.04em]`}
          />
        </div>
        <FieldError id="tx-amount-error" message={show('amount')} />
      </div>

      <fieldset>
        <legend className={labelCls}>Category</legend>
        <div
          id="tx-category"
          tabIndex={-1}
          className="grid grid-cols-4 gap-2 focus:outline-none sm:grid-cols-5"
          aria-describedby="tx-category-error"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {categoriesFor(type).map((id, i) => {
              const c = CATEGORIES[id];
              const active = category === id;
              return (
                <motion.button
                  key={id}
                  type="button"
                  layout
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1, transition: { delay: i * 0.02 } }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    setCategory(id);
                    setTouched((t) => ({ ...t, category: true }));
                  }}
                  aria-pressed={active}
                  className={`relative flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-2.5 text-[11px] leading-tight font-semibold transition-colors ${
                    active
                      ? 'border-transparent text-zinc-900 dark:text-white'
                      : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/[0.04]'
                  }`}
                  style={active ? { backgroundColor: `color-mix(in oklab, ${c.color} 14%, transparent)`, boxShadow: `inset 0 0 0 2px ${c.color}` } : undefined}
                >
                  <c.icon className="size-5" style={{ color: c.color }} aria-hidden />
                  <span className="line-clamp-2 text-center">{c.label}</span>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
        <FieldError id="tx-category-error" message={show('category')} />
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="tx-date" className={labelCls}>
            Date
          </label>
          <input
            id="tx-date"
            type="date"
            value={date}
            max={todayISO()}
            onChange={(e) => setDate(e.target.value)}
            onBlur={blur('date')}
            aria-invalid={!!show('date')}
            aria-describedby="tx-date-error"
            className={`${inputCls} ${borderCls(!!show('date'))}`}
          />
          <FieldError id="tx-date-error" message={show('date')} />
        </div>
        <div>
          <label htmlFor="tx-note" className={labelCls}>
            Note <span className="font-medium normal-case">(optional)</span>
          </label>
          <input
            id="tx-note"
            value={note}
            placeholder="e.g. Dinner with friends"
            onChange={(e) => setNote(e.target.value)}
            onBlur={blur('note')}
            aria-invalid={!!show('note')}
            aria-describedby="tx-note-error"
            className={`${inputCls} ${borderCls(!!show('note'))}`}
          />
          <div className="flex justify-between gap-2">
            <FieldError id="tx-note-error" message={show('note')} />
            <span className={`ml-auto pt-1.5 text-[11px] tabular ${note.length > NOTE_MAX ? 'text-rose-500' : 'text-zinc-400'}`}>
              {note.length}/{NOTE_MAX}
            </span>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-5 flex flex-col-reverse gap-2 border-t border-zinc-100 bg-white px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:flex-row sm:border-0 sm:bg-transparent sm:p-0 sm:pt-1 dark:border-white/[0.06] dark:bg-[#0b1912] sm:dark:bg-transparent">
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 active:scale-[0.98] dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <Trash2 className="size-4" aria-hidden />
            Delete
          </button>
        )}
        <motion.button
          type="submit"
          whileTap={{ scale: 0.98 }}
          className="h-12 shrink-0 rounded-full bg-zest-400 text-sm font-bold text-forest-900 shadow-[0_12px_28px_-14px_rgba(127,168,12,0.9),inset_0_1px_0_rgba(255,255,255,0.6)] transition hover:bg-zest-300 sm:flex-1"
        >
          {initial ? 'Save changes' : type === 'income' ? 'Add income' : 'Add expense'}
        </motion.button>
      </div>
    </form>
  );
}
