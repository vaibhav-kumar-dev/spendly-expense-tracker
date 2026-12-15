export type TxType = 'income' | 'expense';

export type IncomeCategory = 'salary' | 'freelance' | 'investments' | 'other-income';
export type ExpenseCategory =
  | 'groceries'
  | 'dining'
  | 'housing'
  | 'utilities'
  | 'transport'
  | 'shopping'
  | 'entertainment'
  | 'health'
  | 'travel'
  | 'education';
export type CategoryId = IncomeCategory | ExpenseCategory;

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  category: CategoryId;
  /** Local calendar date, YYYY-MM-DD */
  date: string;
  note: string;
}

export type Budgets = Partial<Record<ExpenseCategory, number>>;

export type CurrencyCode = 'INR' | 'USD' | 'EUR';

export type Route = 'dashboard' | 'transactions' | 'budgets';
