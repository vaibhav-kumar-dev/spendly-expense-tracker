import { motion, type HTMLMotionProps } from 'motion/react';
import { fadeUp } from '../../lib/motion';

/** Bento tile that takes part in its parent's staggered entrance. */
export function Card({ className = '', children, ...rest }: HTMLMotionProps<'section'>) {
  return (
    <motion.section variants={fadeUp} className={`glass ${className}`} {...rest}>
      {children}
    </motion.section>
  );
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-display text-xl leading-tight font-bold tracking-[-0.03em] text-ink dark:text-white">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
