const pad = (n: number) => String(n).padStart(2, '0');

export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseISODate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = () => toISODate(new Date());

/** YYYY-MM key for a date string or Date */
export const monthKey = (d: string | Date) => (typeof d === 'string' ? d.slice(0, 7) : toISODate(d).slice(0, 7));

export const shiftMonth = (key: string, delta: number) => {
  const [y, m] = key.split('-').map(Number);
  return monthKey(new Date(y, m - 1 + delta, 1));
};

/** Most recent `count` month keys, oldest first, ending with the current month */
export const lastMonths = (count: number, from = new Date()) => {
  const current = monthKey(from);
  return Array.from({ length: count }, (_, i) => shiftMonth(current, i - count + 1));
};

const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
const monthShortFmt = new Intl.DateTimeFormat('en-GB', { month: 'short' });
const dayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

export const monthLabel = (key: string) => monthFmt.format(parseISODate(`${key}-01`));
export const monthShort = (key: string) => monthShortFmt.format(parseISODate(`${key}-01`));

export const dayLabel = (iso: string) => {
  const today = todayISO();
  if (iso === today) return 'Today';
  const y = new Date();
  y.setDate(y.getDate() - 1);
  if (iso === toISODate(y)) return 'Yesterday';
  return dayFmt.format(parseISODate(iso));
};

export const greeting = (d = new Date()) => {
  const h = d.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};
