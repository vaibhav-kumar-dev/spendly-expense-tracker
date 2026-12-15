import { useCountUp } from '../../hooks/useCountUp';
import { formatMoney, moneyParts } from '../../lib/format';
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

/** Display-size money: big whole part, smaller cents, counting up on change. */
export function BigMoney({ value, className = '', fractionClassName = 'text-[0.45em] tracking-[-0.02em] opacity-60' }: { value: number; className?: string; fractionClassName?: string }) {
  const { currency } = useStore();
  const shown = useCountUp(value);
  const { main, fraction } = moneyParts(shown, currency);
  return (
    <span className={`num-display ${className}`}>
      <span className="sr-only">{formatMoney(value, currency)}</span>
      <span aria-hidden>
        {main}
        {fraction && <span className={`align-baseline ${fractionClassName}`}>{fraction}</span>}
      </span>
    </span>
  );
}
