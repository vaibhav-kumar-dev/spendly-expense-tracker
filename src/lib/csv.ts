import { CATEGORIES } from '../data/categories';
import type { CurrencyCode, Transaction } from '../types';
import { todayISO } from './date';

const escapeCell = (value: string | number) => {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const transactionsToCSV = (rows: Transaction[], currency: CurrencyCode) => {
  const header = ['Date', 'Type', 'Category', 'Note', `Amount (${currency}, display only)`];
  const lines = [...rows]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((t) =>
      [t.date, t.type, CATEGORIES[t.category].label, t.note, (t.type === 'expense' ? -t.amount : t.amount).toFixed(2)]
        .map(escapeCell)
        .join(','),
    );
  return [header.join(','), ...lines].join('\n');
};

export const downloadCSV = (rows: Transaction[], currency: CurrencyCode) => {
  const blob = new Blob([transactionsToCSV(rows, currency)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `spendly-transactions-${todayISO()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
