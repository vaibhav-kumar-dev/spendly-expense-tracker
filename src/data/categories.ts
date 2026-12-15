import {
  Banknote,
  BookOpen,
  Car,
  Clapperboard,
  Gift,
  HeartPulse,
  House,
  Laptop,
  Plane,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  UtensilsCrossed,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { CategoryId, ExpenseCategory, IncomeCategory, TxType } from '../types';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  type: TxType;
  icon: LucideIcon;
  /** Accent used for icons, chart slices and chips */
  color: string;
}

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  salary: { id: 'salary', label: 'Salary', type: 'income', icon: Banknote, color: '#10b981' },
  freelance: { id: 'freelance', label: 'Freelance', type: 'income', icon: Laptop, color: '#14b8a6' },
  investments: { id: 'investments', label: 'Investments', type: 'income', icon: TrendingUp, color: '#0ea5e9' },
  'other-income': { id: 'other-income', label: 'Gifts & other', type: 'income', icon: Gift, color: '#8b5cf6' },
  groceries: { id: 'groceries', label: 'Groceries', type: 'expense', icon: ShoppingCart, color: '#10b981' },
  dining: { id: 'dining', label: 'Food & dining', type: 'expense', icon: UtensilsCrossed, color: '#f97316' },
  housing: { id: 'housing', label: 'Rent & home', type: 'expense', icon: House, color: '#6366f1' },
  utilities: { id: 'utilities', label: 'Bills & utilities', type: 'expense', icon: Zap, color: '#eab308' },
  transport: { id: 'transport', label: 'Transport', type: 'expense', icon: Car, color: '#0ea5e9' },
  shopping: { id: 'shopping', label: 'Shopping', type: 'expense', icon: ShoppingBag, color: '#ec4899' },
  entertainment: { id: 'entertainment', label: 'Entertainment', type: 'expense', icon: Clapperboard, color: '#a855f7' },
  health: { id: 'health', label: 'Health', type: 'expense', icon: HeartPulse, color: '#ef4444' },
  travel: { id: 'travel', label: 'Travel', type: 'expense', icon: Plane, color: '#14b8a6' },
  education: { id: 'education', label: 'Learning', type: 'expense', icon: BookOpen, color: '#84cc16' },
};

export const INCOME_CATEGORIES: IncomeCategory[] = ['salary', 'freelance', 'investments', 'other-income'];
export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'groceries',
  'dining',
  'housing',
  'utilities',
  'transport',
  'shopping',
  'entertainment',
  'health',
  'travel',
  'education',
];

export const categoriesFor = (type: TxType): CategoryId[] =>
  type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
