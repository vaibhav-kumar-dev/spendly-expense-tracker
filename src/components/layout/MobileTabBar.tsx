import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { useEditor } from '../../state/editor';
import type { Route } from '../../types';
import { NAV, routeHref } from './nav';

export function MobileTabBar({ route }: { route: Route }) {
  const { openAdd } = useEditor();
  return (
    <>
      <motion.button
        type="button"
        onClick={openAdd}
        initial={{ scale: 0, rotate: -45 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 22, delay: 0.3 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Add transaction"
        className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-600/35 lg:hidden"
      >
        <Plus className="size-6" strokeWidth={2.5} aria-hidden />
      </motion.button>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200/70 bg-white/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden dark:border-white/[0.07] dark:bg-[#0d1311]/85"
      >
        <div className="mx-auto flex max-w-md items-center px-2">
          {NAV.map(({ route: r, label, icon: Icon }) => {
            const active = r === route;
            return (
      <a
                key={r}
                href={routeHref(r)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors ${
                  active ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tab-active"
                    className="absolute top-0 h-0.5 w-10 rounded-full bg-emerald-500"
                    transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  />
                )}
                <Icon className="size-5" aria-hidden />
                {label}
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
