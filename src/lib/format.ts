import type { CurrencyCode } from '../types';

export const CURRENCIES: Record<CurrencyCode, { symbol: string; label: string; locale: string }> = {
  INR: { symbol: '₹', label: 'Indian rupee', locale: 'en-IN' },
  USD: { symbol: '$', label: 'US dollar', locale: 'en-US' },
  EUR: { symbol: '€', label: 'Euro', locale: 'en-IE' },
};

const cache = new Map<string, Intl.NumberFormat>();
const getFormatter = (key: string, make: () => Intl.NumberFormat) => {
  let f = cache.get(key);
  if (!f) {
    f = make();
    cache.set(key, f);
  }
  return f;
};

export const formatMoney = (value: number, currency: CurrencyCode, opts: { decimals?: boolean } = {}) => {
  const decimals = opts.decimals ?? true;
  const { locale } = CURRENCIES[currency];
  return getFormatter(`${currency}-${decimals}`, () =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals ? 2 : 0,
      maximumFractionDigits: decimals ? 2 : 0,
    }),
  ).format(value);
};

export const formatCompactMoney = (value: number, currency: CurrencyCode) => {
  const { locale } = CURRENCIES[currency];
  return getFormatter(`${currency}-compact`, () =>
    new Intl.NumberFormat(locale, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }),
  ).format(value);
};

export const formatPercent = (value: number, digits = 1) =>
  `${value > 0 ? '+' : ''}${value.toFixed(digits)}%`;
