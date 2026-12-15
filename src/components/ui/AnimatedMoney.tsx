import { useCountUp } from '../../hooks/useCountUp';
import { formatMoney } from '../../lib/format';
import { useStore } from '../../state/store';

export function AnimatedMoney({ value, className = '' }: { value: number; className?: string }) {
  const { currency } = useStore();
  const shown = useCountUp(value);
  return (
    <span className={`tabular ${className}`}>
      <span className="sr-only">{formatMoney(value, currency)}</span>
      <span aria-hidden>{formatMoney(shown, currency)}</span>
    </span>
  );
}
