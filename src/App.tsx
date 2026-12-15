import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Credit } from './components/layout/Credit';
import { MobileHeader } from './components/layout/MobileHeader';
import { MobileTabBar } from './components/layout/MobileTabBar';
import { Sidebar } from './components/layout/Sidebar';
import { useHashRoute } from './hooks/useHashRoute';
import { useSpotlight } from './hooks/useSpotlight';
import { EditorProvider, useEditor } from './state/editor';
import { StoreProvider } from './state/store';
import { ThemeProvider } from './state/theme';
import { ToastProvider } from './state/toast';
import { Budgets } from './views/Budgets';
import { Dashboard } from './views/Dashboard';
import { Transactions } from './views/Transactions';

/** Soft aurora behind everything, plus a film-grain layer on top. */
function Atmosphere() {
  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
        <div className="absolute -top-48 -left-40 size-[38rem] rounded-full bg-mint-300/45 blur-3xl dark:bg-emerald-500/[0.09]" />
        <div className="absolute top-1/4 -right-48 size-[32rem] rounded-full bg-zest-300/35 blur-3xl dark:bg-zest-400/[0.05]" />
        <div className="absolute -bottom-56 left-1/4 size-[30rem] rounded-full bg-emerald-200/40 blur-3xl dark:bg-teal-500/[0.05]" />
      </div>
      <div className="grain pointer-events-none fixed inset-0 z-[90] opacity-[0.06] dark:opacity-[0.045] dark:invert" aria-hidden />
    </>
  );
}

function Shell() {
  const { route } = useHashRoute();
  const { openAdd } = useEditor();
  const [loading, setLoading] = useState(true);
  useSpotlight();

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 600);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (target.closest('input, textarea, select, [contenteditable], [role="dialog"]')) return;
      e.preventDefault();
      openAdd();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openAdd]);

  return (
    <div className="flex min-h-dvh">
      <Atmosphere />
      <Sidebar route={route} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-32 sm:px-6 lg:px-10 lg:pt-10 lg:pb-10">
          <AnimatePresence mode="wait">
            <motion.div key={route} exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}>
              {route === 'dashboard' && <Dashboard loading={loading} />}
              {route === 'transactions' && <Transactions loading={loading} />}
              {route === 'budgets' && <Budgets loading={loading} />}
            </motion.div>
          </AnimatePresence>
          <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-forest-800/[0.08] pt-5 text-xs text-zinc-500 sm:flex-row lg:hidden dark:border-white/[0.06]">
            <span>Spendly · demo data only, stored in your browser</span>
            <Credit />
          </footer>
          <p className="mt-10 hidden text-xs text-zinc-500 lg:block">
            Spendly is a portfolio demo. All data is fictional and stays in your browser’s local storage. Press{' '}
            <kbd className="rounded border border-zinc-300 px-1 font-sans dark:border-white/15">N</kbd> to add a transaction.
          </p>
        </main>
      </div>
      <MobileTabBar route={route} />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <StoreProvider>
          <ToastProvider>
            <EditorProvider>
              <Shell />
            </EditorProvider>
          </ToastProvider>
        </StoreProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
