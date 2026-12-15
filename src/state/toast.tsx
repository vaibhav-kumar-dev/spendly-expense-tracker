import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleAlert, CircleCheck, Undo2, X } from 'lucide-react';
import { CssCoin } from '../components/ui/CssCoin';

interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
  action?: { label: string; onClick: () => void };
  /** Show the spinning coin instead of the tick (money added) */
  coin?: boolean;
}

type ShowToast = (message: string, opts?: { tone?: Toast['tone']; action?: Toast['action']; coin?: boolean }) => void;

const ToastContext = createContext<ShowToast | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    window.clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const show = useCallback<ShowToast>(
    (message, opts = {}) => {
      const id = nextId.current++;
      setToasts((t) => [...t.slice(-2), { id, message, tone: opts.tone ?? 'success', action: opts.action, coin: opts.coin }]);
      timers.current.set(id, window.setTimeout(() => dismiss(id), opts.action ? 6000 : 3500));
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:px-6"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const Icon = t.tone === 'error' ? CircleAlert : CircleCheck;
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.18 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                role="status"
                className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-[1.4rem] border border-white/10 bg-forest-900/95 py-2 pr-2 pl-2.5 text-sm text-mint-50 shadow-2xl shadow-forest-950/30 backdrop-blur-xl dark:bg-[#10251b]/95 dark:shadow-black/50"
              >
                {t.coin ? (
                  <CssCoin className="size-7 shrink-0" />
                ) : (
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10">
                    <Icon
                      className={`size-[18px] ${t.tone === 'error' ? 'text-rose-400' : t.tone === 'info' ? 'text-mint-300' : 'text-zest-300'}`}
                      aria-hidden
                    />
                  </span>
                )}
                <span className="min-w-0 flex-1 font-medium">{t.message}</span>
                {t.action && (
                  <button
                    type="button"
                    onClick={() => {
                      t.action?.onClick();
                      dismiss(t.id);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-zest-400 px-3 py-1.5 font-bold text-forest-900 transition hover:bg-zest-300 active:scale-95"
                  >
                    <Undo2 className="size-4" aria-hidden />
                    {t.action.label}
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => dismiss(t.id)}
                  className="rounded-full p-1.5 text-mint-100/60 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};
