import { motion } from 'motion/react';
import { Download, RotateCcw } from 'lucide-react';
import type { Route } from '../../types';
import { useAppActions } from '../../hooks/useAppActions';
import { CurrencySwitch } from './CurrencySwitch';
import { Credit } from './Credit';
import { Logo } from './Logo';
import { NAV, routeHref } from './nav';

export function Sidebar({ route }: { route: Route }) {
  const { exportCSV, reset } = useAppActions();
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-zinc-200/70 px-4 py-6 lg:flex dark:border-white/[0.06]">
      <div className="px-2">
        <Logo />
      </div>
      <nav aria-label="Main" className="mt-8 space-y-1">
        {NAV.map(({ route: r, label, icon: Icon }) => {
          const active = r === route;
          return (
            <a
              key={r}
              href={routeHref(r)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                active ? 'text-emerald-700 dark:text-emerald-300' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/15 dark:bg-emerald-400/10"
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
        <div className="glass p-3.5">
          <p className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">Display currency</p>
          <CurrencySwitch />
          <p className="mt-2 text-[11px] leading-snug text-zinc-400 dark:text-zinc-500">Formatting only — amounts are not converted.</p>
        </div>
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => exportCSV()}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-zinc-100"
          >
            <Download className="size-4" aria-hidden />
            Export all to CSV
          </button>
          <button
            type="button"
            onClick={reset}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-zinc-100"
          >
            <RotateCcw className="size-4" aria-hidden />
            Reset demo data
          </button>
        </div>
        <Credit className="px-3" />
      </div>
    </aside>
  );
}
