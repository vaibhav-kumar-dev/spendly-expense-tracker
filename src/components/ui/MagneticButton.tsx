import { motion, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps } from 'motion/react';

type Props = HTMLMotionProps<'button'> & { strength?: number };

/** A button that leans toward the pointer while hovered (mouse only), then springs back. */
export function MagneticButton({ strength = 0.28, className = '', children, onPointerMove, onPointerLeave, ...rest }: Props) {
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18, mass: 0.4 });

  return (
    <motion.button
      type="button"
      style={{ x, y }}
      whileTap={{ scale: 0.96 }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (reduce || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        x.set(0);
        y.set(0);
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

/** Shared look for the primary call to action: a lime pill with forest ink. */
export const primaryBtn =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-zest-400 px-5 text-sm font-bold text-forest-900 shadow-[0_10px_30px_-12px_rgba(166,214,26,0.9),inset_0_1px_0_rgba(255,255,255,0.6)] transition-colors hover:bg-zest-300';
