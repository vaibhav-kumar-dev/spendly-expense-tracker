import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createDemoTransactions, DEMO_BUDGETS } from '../data/demo';
import { readJSON, writeJSON } from '../lib/storage';
import { createId } from '../lib/id';
import type { Budgets, CurrencyCode, ExpenseCategory, Transaction } from '../types';

const STORAGE_KEY = 'spendly:data:v1';

interface PersistedState {
  transactions: Transaction[];
  budgets: Budgets;
  currency: CurrencyCode;
}

const demoState = (currency: CurrencyCode = 'INR'): PersistedState => ({
  transactions: createDemoTransactions(),
  budgets: { ...DEMO_BUDGETS },
  currency,
});

const loadState = (): PersistedState => {
  const saved = readJSON<PersistedState>(STORAGE_KEY);
  if (saved && Array.isArray(saved.transactions) && saved.budgets && saved.currency) return saved;
  return demoState();
};

interface StoreValue extends PersistedState {
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (tx: Transaction) => void;
  removeTransaction: (id: string) => Transaction | undefined;
  restoreTransaction: (tx: Transaction) => void;
  setBudget: (category: ExpenseCategory, amount: number) => void;
  setCurrency: (currency: CurrencyCode) => void;
  /** Restores demo data and returns the previous state so it can be undone */
  resetDemo: () => PersistedState;
  replaceState: (state: PersistedState) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

const byDateDesc = (a: Transaction, b: Transaction) => b.date.localeCompare(a.date);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => writeJSON(STORAGE_KEY, state), [state]);

  const addTransaction = useCallback((tx: Omit<Transaction, 'id'>) => {
    setState((s) => ({ ...s, transactions: [{ ...tx, id: createId() }, ...s.transactions].sort(byDateDesc) }));
  }, []);

  const updateTransaction = useCallback((tx: Transaction) => {
    setState((s) => ({ ...s, transactions: s.transactions.map((t) => (t.id === tx.id ? tx : t)).sort(byDateDesc) }));
  }, []);

  const removeTransaction = useCallback(
    (id: string) => {
      const removed = state.transactions.find((t) => t.id === id);
      setState((s) => ({ ...s, transactions: s.transactions.filter((t) => t.id !== id) }));
      return removed;
    },
    [state.transactions],
  );

  const restoreTransaction = useCallback((tx: Transaction) => {
    setState((s) =>
      s.transactions.some((t) => t.id === tx.id) ? s : { ...s, transactions: [...s.transactions, tx].sort(byDateDesc) },
    );
  }, []);

  const setBudget = useCallback((category: ExpenseCategory, amount: number) => {
    setState((s) => ({ ...s, budgets: { ...s.budgets, [category]: amount } }));
  }, []);

  const setCurrency = useCallback((currency: CurrencyCode) => setState((s) => ({ ...s, currency })), []);

  const resetDemo = useCallback(() => {
    const previous = state;
    setState(demoState(state.currency));
    return previous;
  }, [state]);

  const replaceState = useCallback((next: PersistedState) => setState(next), []);

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      addTransaction,
      updateTransaction,
      removeTransaction,
      restoreTransaction,
      setBudget,
      setCurrency,
      resetDemo,
      replaceState,
    }),
    [state, addTransaction, updateTransaction, removeTransaction, restoreTransaction, setBudget, setCurrency, resetDemo, replaceState],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
