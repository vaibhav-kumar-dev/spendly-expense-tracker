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

/** Splits a formatted amount into the big part ("₹22,501") and the cents (".54") for display typography. */
export const moneyParts = (value: number, currency: CurrencyCode) => {
  const { locale } = CURRENCIES[currency];
  const parts = getFormatter(`${currency}-parts`, () =>
    new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  ).formatToParts(value);
  const cut = parts.findIndex((p) => p.type === 'decimal');
  const join = (list: Intl.NumberFormatPart[]) => list.map((p) => p.value).join('');
  return cut === -1 ? { main: join(parts), fraction: '' } : { main: join(parts.slice(0, cut)), fraction: join(parts.slice(cut)) };
};
