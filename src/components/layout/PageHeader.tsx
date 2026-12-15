import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { fadeUp } from '../../lib/motion';
import { useEditor } from '../../state/editor';
import { MagneticButton, primaryBtn } from '../ui/MagneticButton';

interface Props {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}

export function PageHeader({ eyebrow, title, subtitle, children }: Props) {
  const { openAdd } = useEditor();
  return (
    <motion.header variants={fadeUp} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-forest-600 uppercase dark:text-zest-300">
            <span className="size-1.5 rounded-full bg-zest-500 shadow-[0_0_0_4px_rgba(198,244,50,0.25)]" aria-hidden />
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 font-display text-[2.4rem] leading-[0.95] font-bold tracking-[-0.045em] sm:text-5xl">{title}</h1>
        {subtitle && <div className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400">{subtitle}</div>}
      </div>
      <div className={`flex-wrap items-center gap-2 ${children ? 'flex w-full sm:w-auto' : 'hidden lg:flex'}`}>
        {children}
        <div className="hidden lg:block">
          <MagneticButton onClick={openAdd} className={primaryBtn}>
            <Plus className="size-4" strokeWidth={2.8} aria-hidden />
            Add transaction
          </MagneticButton>
        </div>
      </div>
    </motion.header>
  );
}
