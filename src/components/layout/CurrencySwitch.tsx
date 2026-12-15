import { CURRENCIES } from '../../lib/format';
import { useStore } from '../../state/store';
import type { CurrencyCode } from '../../types';
import { Segmented } from '../ui/Segmented';

const CODES: CurrencyCode[] = ['INR', 'USD', 'EUR'];

export function CurrencySwitch({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency } = useStore();
  return (
    <Segmented
      label="Display currency (formatting only, amounts are not converted)"
      value={currency}
      onChange={setCurrency}
      size={compact ? 'sm' : 'md'}
      className={compact ? '' : 'w-full'}
      options={CODES.map((c) => ({
        value: c,
        ariaLabel: `${CURRENCIES[c].label} (${c})`,
        label: compact ? CURRENCIES[c].symbol : `${CURRENCIES[c].symbol} ${c}`,
      }))}
    />
  );
}
