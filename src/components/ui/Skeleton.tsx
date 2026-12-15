export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-forest-800/[0.07] dark:bg-white/[0.06] ${className}`} aria-hidden>
      <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent dark:via-white/[0.07]" />
    </div>
  );
}
