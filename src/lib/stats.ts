import type { CategoryId, Transaction } from '../types';
import { monthKey, shiftMonth, todayISO } from './date';

export const sumBy = (rows: Transaction[], type: Transaction['type']) =>
  rows.reduce((acc, t) => (t.type === type ? acc + t.amount : acc), 0);

export const inMonth = (rows: Transaction[], key: string) => rows.filter((t) => monthKey(t.date) === key);

export const balanceOf = (rows: Transaction[]) => sumBy(rows, 'income') - sumBy(rows, 'expense');

export const pctChange = (current: number, previous: number) =>
  previous === 0 ? (current === 0 ? 0 : 100) : ((current - previous) / Math.abs(previous)) * 100;

/** Rows from the start of a month up to the same day-of-month as today (for fair month-to-date comparisons). */
export const monthToDate = (rows: Transaction[], key: string) => {
  const day = todayISO().slice(8, 10);
  return rows.filter((t) => monthKey(t.date) === key && t.date.slice(8, 10) <= day);
};

export const monthOverview = (rows: Transaction[], key: string) => {
  const thisMonth = inMonth(rows, key);
  const prevKey = shiftMonth(key, -1);
  const mtd = monthToDate(rows, key);
  const prevMtd = monthToDate(rows, prevKey);
  const income = sumBy(thisMonth, 'income');
  const expense = sumBy(thisMonth, 'expense');
  const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;
  const prevIncome = sumBy(prevMtd, 'income');
  const prevExpense = sumBy(prevMtd, 'expense');
  const prevSavingsRate = prevIncome > 0 ? ((prevIncome - prevExpense) / prevIncome) * 100 : 0;
  const mtdIncome = sumBy(mtd, 'income');
  const mtdExpense = sumBy(mtd, 'expense');
  const mtdSavingsRate = mtdIncome > 0 ? ((mtdIncome - mtdExpense) / mtdIncome) * 100 : 0;
  const balance = balanceOf(rows);
  const startBalance = balance - (income - expense);
  return {
    income,
    expense,
    savingsRate,
    balance,
    incomeChange: pctChange(mtdIncome, prevIncome),
    expenseChange: pctChange(mtdExpense, prevExpense),
    savingsChange: mtdSavingsRate - prevSavingsRate,
    balanceChange: pctChange(balance, startBalance),
  };
};

export const spendByCategory = (rows: Transaction[]) => {
  const totals = new Map<CategoryId, number>();
  for (const t of rows) if (t.type === 'expense') totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  return [...totals.entries()].map(([category, value]) => ({ category, value })).sort((a, b) => b.value - a.value);
};
