import { motion } from 'motion/react';
import { Download, RotateCcw } from 'lucide-react';
import type { Route } from '../../types';
import { useAppActions } from '../../hooks/useAppActions';
import { CurrencySwitch } from './CurrencySwitch';
import { Credit } from './Credit';
import { Logo } from './Logo';
import { NAV, routeHref } from './nav';
import { ThemeToggle } from './ThemeToggle';

export function Sidebar({ route }: { route: Route }) {
  const { exportCSV, reset } = useAppActions();
  const quiet =
    'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-forest-800/[0.05] hover:text-ink dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-zinc-100';
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col px-4 py-6 lg:flex">
      <div className="flex items-center justify-between px-2">
        <Logo />
        <ThemeToggle />
      </div>
      <p className="mt-8 px-3 text-[11px] font-semibold tracking-[0.14em] text-zinc-400 uppercase dark:text-zinc-500">Menu</p>
      <nav aria-label="Main" className="mt-2 space-y-1">
        {NAV.map(({ route: r, label, icon: Icon }) => {
          const active = r === route;
          return (
            <a
              key={r}
              href={routeHref(r)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex items-center gap-3 rounded-full px-4 py-2.5 text-[15px] font-semibold transition-colors ${
                active ? 'text-zest-300 dark:text-forest-900' : 'text-zinc-600 hover:text-ink dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-full bg-forest-800 shadow-lg shadow-forest-800/25 dark:bg-zest-400 dark:shadow-zest-400/15"
                  transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                />
              )}
              <Icon className="relative size-[18px]" aria-hidden />
              <span className="relative">{label}</span>
            </a>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="glass !rounded-3xl p-3.5">
          <p className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">Display currency</p>
          <CurrencySwitch />
          <p className="mt-2 text-[11px] leading-snug text-zinc-500">Formatting only — amounts are not converted.</p>
        </div>
        <div className="space-y-0.5">
          <button type="button" onClick={() => exportCSV()} className={quiet}>
            <Download className="size-4" aria-hidden />
            Export all to CSV
          </button>
          <button type="button" onClick={reset} className={quiet}>
            <RotateCcw className="size-4" aria-hidden />
            Reset demo data
          </button>
        </div>
        <Credit className="px-3" />
      </div>
    </aside>
  );
}
