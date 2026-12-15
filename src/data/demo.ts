import type { Budgets, CategoryId, Transaction, TxType } from '../types';
import { toISODate } from '../lib/date';

/** [monthsAgo, dayOfMonth, type, category, amount, note] */
type Seed = [number, number, TxType, CategoryId, number, string];

const RECURRING = (monthsAgo: number): Seed[] => [
  [monthsAgo, 1, 'income', 'salary', monthsAgo <= 2 ? 5450 : 5200, 'Monthly salary — Fernhill Labs'],
  [monthsAgo, 3, 'expense', 'housing', 1450, 'Apartment rent'],
  [monthsAgo, 8, 'expense', 'utilities', 64.99, 'Fiber internet + mobile plan'],
  [monthsAgo, 12, 'expense', 'entertainment', 26.98, 'Music & video streaming'],
];

const VARIABLE: Seed[] = [
  [5, 7, 'expense', 'groceries', 142.3, 'Weekly groceries — FreshMart'],
  [5, 10, 'expense', 'dining', 58.4, 'Dinner at Olive & Thyme'],
  [5, 18, 'expense', 'utilities', 96.2, 'Electricity bill'],
  [5, 20, 'income', 'freelance', 850, 'Landing page project — Northwind Studio'],
  [5, 24, 'expense', 'shopping', 119.99, 'Running shoes'],

  [4, 5, 'expense', 'groceries', 128.75, 'Groceries — FreshMart'],
  [4, 15, 'expense', 'dining', 42.8, 'Brunch with friends'],
  [4, 19, 'expense', 'travel', 186, 'Weekend train to the coast'],
  [4, 21, 'expense', 'utilities', 104.6, 'Electricity bill'],
  [4, 28, 'income', 'investments', 128.4, 'Index fund dividend'],

  [3, 6, 'expense', 'groceries', 151.2, 'Groceries — FreshMart'],
  [3, 9, 'expense', 'education', 49, 'Online course: data visualisation'],
  [3, 13, 'expense', 'transport', 58.3, 'Fuel'],
  [3, 17, 'income', 'freelance', 420, 'Website fixes — Bluebird Café'],
  [3, 20, 'expense', 'utilities', 88.1, 'Electricity bill'],

  [2, 4, 'expense', 'groceries', 136.4, 'Groceries — FreshMart'],
  [2, 11, 'expense', 'entertainment', 95, 'Concert tickets'],
  [2, 16, 'expense', 'travel', 412, 'Flights — Lisbon'],
  [2, 18, 'expense', 'travel', 268, 'Hotel — Lisbon, 2 nights'],
  [2, 19, 'expense', 'dining', 71.2, 'Dinner in Alfama'],
  [2, 22, 'expense', 'utilities', 92.7, 'Electricity bill'],
  [2, 25, 'income', 'other-income', 150, 'Birthday gift from family'],

  [1, 3, 'expense', 'groceries', 147.6, 'Groceries — FreshMart'],
  [1, 9, 'expense', 'shopping', 189, 'Winter jacket'],
  [1, 12, 'expense', 'health', 85, 'Dentist check-up'],
  [1, 14, 'income', 'freelance', 1200, 'API integration — Acme Labs'],
  [1, 15, 'expense', 'dining', 32.4, 'Pizza night'],
  [1, 21, 'expense', 'utilities', 109.3, 'Electricity bill'],
  [1, 27, 'income', 'investments', 131.1, 'Index fund dividend'],

  [0, 2, 'expense', 'groceries', 138.9, 'Groceries — FreshMart'],
  [0, 5, 'expense', 'dining', 64.5, 'Dinner at Olive & Thyme'],
  [0, 6, 'expense', 'shopping', 248, 'Holiday gifts'],
  [0, 9, 'expense', 'transport', 40, 'Metro card top-up'],
  [0, 10, 'expense', 'entertainment', 28.6, 'Cinema & snacks'],
  [0, 11, 'expense', 'dining', 18.2, 'Coffee & pastries'],
  [0, 12, 'expense', 'dining', 38.4, 'Sushi takeaway'],
  [0, 13, 'income', 'freelance', 540, 'Logo refresh — Pinecrest Yoga'],
  [0, 13, 'expense', 'groceries', 46.3, 'Farmers market'],
  [0, 14, 'expense', 'shopping', 129, 'Wireless headphones'],
];

const seedToTransaction = ([monthsAgo, day, type, category, amount, note]: Seed, index: number, now: Date): Transaction => {
  const first = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const maxDay = monthsAgo === 0 ? Math.min(daysInMonth, now.getDate()) : daysInMonth;
  const date = new Date(first.getFullYear(), first.getMonth(), Math.min(day, maxDay));
  return { id: `demo_${index}`, type, category, amount, note, date: toISODate(date) };
};

/** ~63 realistic transactions spread over the last six months, dated relative to today. */
export const createDemoTransactions = (now = new Date()): Transaction[] => {
  const seeds = [...[5, 4, 3, 2, 1, 0].flatMap(RECURRING), ...VARIABLE];
  return seeds
    .map((s, i) => seedToTransaction(s, i, now))
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
};

export const DEMO_BUDGETS: Budgets = {
  groceries: 450,
  dining: 150,
  housing: 2000,
  utilities: 220,
  transport: 150,
  shopping: 300,
  entertainment: 120,
  health: 120,
  travel: 300,
  education: 60,
};
