/** A lightweight CSS 3D coin that flips in place (toasts and placeholders). */
export function CssCoin({ className = 'size-7', spin = true }: { className?: string; spin?: boolean }) {
  return (
    <span className={`css-coin-wrap inline-block ${className}`} aria-hidden>
      <span className={`css-coin block size-full ${spin ? 'animate-coin-spin' : ''}`}>
        <span />
        <span />
      </span>
    </span>
  );
}
