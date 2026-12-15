import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { fadeUp } from '../../lib/motion';
import { useEditor } from '../../state/editor';
import { ThemeToggle } from './ThemeToggle';

interface Props {
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
}

export function PageHeader({ eyebrow, title, subtitle, children }: Props) {
  const { openAdd } = useEditor();
  return (
    <motion.header variants={fadeUp} className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="text-xs font-semibold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-[28px]">{title}</h1>
        {subtitle && <div className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</div>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          <motion.button
            type="button"
            onClick={openAdd}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 text-sm font-bold text-white shadow-lg shadow-emerald-500/25"
          >
            <Plus className="size-4" strokeWidth={2.6} aria-hidden />
            Add transaction
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}
