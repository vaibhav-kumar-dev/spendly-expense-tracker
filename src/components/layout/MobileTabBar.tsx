import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { useEditor } from '../../state/editor';
import type { Route } from '../../types';
import { NAV, routeHref } from './nav';

/** Floating dock for phones: three views plus a lime "add" coin. */
export function MobileTabBar({ route }: { route: Route }) {
  const { openAdd } = useEditor();
  return (
    <motion.nav
      aria-label="Main"
      initial={{ y: 90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30, delay: 0.15 }}
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center gap-1 rounded-full border border-white/10 bg-forest-900/95 p-1.5 shadow-2xl shadow-forest-950/40 backdrop-blur-xl lg:hidden dark:bg-[#0d2018]/95"
    >
      {NAV.map(({ route: r, label, icon: Icon }) => {
        const active = r === route;
        return (
          <a
            key={r}
            href={routeHref(r)}
            aria-current={active ? 'page' : undefined}
            className={`relative flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] font-semibold transition-colors ${
              active ? 'text-forest-900' : 'text-mint-100/70'
            }`}
          >
            {active && (
              <motion.span
                layoutId="tab-active"
                className="absolute inset-0 rounded-full bg-zest-400"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <Icon className="relative size-[18px]" aria-hidden />
            <span className="relative">{label}</span>
          </a>
        );
      })}
      <motion.button
        type="button"
        onClick={openAdd}
        whileTap={{ scale: 0.88, rotate: 90 }}
        aria-label="Add transaction"
        className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-zest-300 to-zest-500 text-forest-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_6px_18px_-6px_rgba(198,244,50,0.8)]"
      >
        <Plus className="size-6" strokeWidth={2.6} aria-hidden />
      </motion.button>
    </motion.nav>
  );
}
