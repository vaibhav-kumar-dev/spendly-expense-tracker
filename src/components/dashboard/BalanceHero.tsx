import { motion } from 'motion/react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { formatMoney, formatPercent } from '../../lib/format';
import { useStore } from '../../state/store';
import { fadeUp } from '../../lib/motion';
import { useEditor } from '../../state/editor';
import { Hero3D } from '../three/Hero3D';
import { BigMoney } from '../ui/AnimatedMoney';
import { MagneticButton } from '../ui/MagneticButton';
import { Skeleton } from '../ui/Skeleton';

interface Props {
  balance: number;
  change: number;
  loading: boolean;
  className?: string;
}

/** Recent activity scrolling along the hero's bottom edge (static when reduced motion is on). */
function ActivityTicker() {
  const { transactions, currency } = useStore();
  const items = transactions.slice(0, 8);
  if (items.length === 0) return null;
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t.id} className="flex items-center gap-2 whitespace-nowrap">
          <span className={`size-1.5 rounded-full ${t.type === 'income' ? 'bg-emerald-500 dark:bg-zest-400' : 'bg-[#ff7a59]'}`} aria-hidden />
          <span className="text-forest-800/75 dark:text-mint-100/70">{t.note}</span>
          <span className="tabular font-display font-bold">
            {t.type === 'income' ? '+' : '−'}
            {formatMoney(t.amount, currency)}
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div
      className="group relative overflow-hidden border-t border-forest-800/10 bg-white/35 py-2.5 text-xs backdrop-blur-md [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] dark:border-white/[0.06] dark:bg-black/20"
      aria-label="Recent activity"
    >
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/** The dashboard's colour-blocked hero: balance in display type beside the 3D coin stack. */
export function BalanceHero({ balance, change, loading, className = '' }: Props) {
  const { openAdd } = useEditor();
  const Arrow = change >= 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <motion.section
      variants={fadeUp}
      aria-label="Total balance"
      className={`relative isolate flex flex-col overflow-hidden rounded-[2rem] border border-forest-800/10 bg-gradient-to-br from-mint-100 via-mint-200 to-zest-200 text-ink shadow-[0_30px_60px_-40px_rgba(11,42,29,0.55)] sm:min-h-[27rem] dark:border-white/[0.07] dark:from-forest-800 dark:via-forest-900 dark:to-forest-950 dark:text-mint-50 ${className}`}
    >
      {/* aurora + grain */}
      <div className="pointer-events-none absolute -top-24 right-[-10%] -z-10 size-[28rem] rounded-full bg-white/50 blur-3xl dark:bg-emerald-400/15" aria-hidden />
      <div className="pointer-events-none absolute -bottom-32 left-[30%] -z-10 size-[24rem] rounded-full bg-zest-300/50 blur-3xl dark:bg-zest-400/[0.12]" aria-hidden />
      <div className="grain pointer-events-none absolute inset-0 -z-10 opacity-[0.12] mix-blend-multiply dark:opacity-[0.1] dark:mix-blend-screen dark:invert" aria-hidden />

      <Hero3D className="-mb-8 h-72 w-full shrink-0 sm:absolute sm:inset-y-0 sm:right-0 sm:mb-0 sm:h-auto sm:w-[60%]" />

      <div className="relative flex flex-1 flex-col justify-between gap-8 p-6 sm:max-w-[48%] sm:p-8 sm:pb-6">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-forest-800/15 bg-white/50 px-3 py-1 text-xs font-semibold backdrop-blur dark:border-white/10 dark:bg-white/[0.06]">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60" />
              <span className="relative size-2 rounded-full bg-emerald-500 dark:bg-zest-400" />
            </span>
            Total balance
          </p>
          {loading ? (
            <div className="mt-5 space-y-3">
              <Skeleton className="h-16 w-64 bg-forest-800/10" />
              <Skeleton className="h-6 w-40 bg-forest-800/10" />
            </div>
          ) : (
            <>
              <p className="mt-4 text-[3.6rem] sm:text-[4.1rem] xl:text-[4.6rem]">
                <BigMoney value={balance} />
              </p>
              <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <span className="inline-flex items-center gap-0.5 rounded-full bg-forest-800 px-2.5 py-1 text-xs font-bold text-zest-300 dark:bg-zest-400 dark:text-forest-900">
                  <Arrow className="size-3.5" aria-hidden />
                  <span className="tabular">{formatPercent(change)}</span>
                </span>
                <span className="text-forest-800/70 dark:text-mint-100/70">this month</span>
              </p>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MagneticButton
            onClick={openAdd}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-forest-800 px-5 text-sm font-bold text-zest-300 shadow-[0_14px_30px_-14px_rgba(11,42,29,0.9)] transition-colors hover:bg-forest-700 dark:bg-zest-400 dark:text-forest-900 dark:shadow-[0_14px_30px_-14px_rgba(198,244,50,0.7)] dark:hover:bg-zest-300"
          >
            <Plus className="size-4" strokeWidth={2.8} aria-hidden />
            Add transaction
          </MagneticButton>
          <a
            href="#/transactions"
            className="group inline-flex h-12 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-forest-800 transition hover:bg-white/40 dark:text-mint-100 dark:hover:bg-white/[0.06]"
          >
            Activity
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </a>
        </div>
      </div>
      <ActivityTicker />
    </motion.section>
  );
}
