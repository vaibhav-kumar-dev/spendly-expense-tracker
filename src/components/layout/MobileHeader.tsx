import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, EllipsisVertical, RotateCcw } from 'lucide-react';
import { useAppActions } from '../../hooks/useAppActions';
import { CurrencySwitch } from './CurrencySwitch';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

export function MobileHeader() {
  const { exportCSV, reset } = useAppActions();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const item =
    'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/[0.06]';

  return (
    <header className="sticky top-0 z-40 border-b border-forest-800/[0.07] bg-paper/80 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-xl lg:hidden dark:border-white/[0.06] dark:bg-night/80">
      <div className="flex h-16 items-center gap-2">
        <Logo />
        <div className="ml-auto flex items-center gap-2">
          <CurrencySwitch compact />
          <ThemeToggle />
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="More actions"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="grid size-10 place-items-center rounded-full border border-forest-800/10 bg-white/70 text-zinc-600 transition active:scale-95 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300"
            >
              <EllipsisVertical className="size-[18px]" aria-hidden />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, scale: 0.95, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute top-12 right-0 w-56 origin-top-right rounded-3xl border border-forest-800/10 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-forest-900"
                >
                  <button
                    role="menuitem"
                    type="button"
                    className={item}
                    onClick={() => {
                      exportCSV();
                      setMenuOpen(false);
                    }}
                  >
                    <Download className="size-4" aria-hidden /> Export all to CSV
                  </button>
                  <button
                    role="menuitem"
                    type="button"
                    className={item}
                    onClick={() => {
                      reset();
                      setMenuOpen(false);
                    }}
                  >
                    <RotateCcw className="size-4" aria-hidden /> Reset demo data
                  </button>
                  <p className="px-3 pt-1.5 pb-2 text-[11px] leading-snug text-zinc-500">
                    Currency switch changes formatting only — amounts are not converted.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
