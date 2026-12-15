import { useCallback } from 'react';
import { downloadCSV } from '../lib/csv';
import { useStore } from '../state/store';
import { useToast } from '../state/toast';
import type { Transaction } from '../types';

export function useAppActions() {
  const { transactions, currency, resetDemo, replaceState } = useStore();
  const toast = useToast();

  const exportCSV = useCallback(
    (rows: Transaction[] = transactions) => {
      if (rows.length === 0) {
        toast('Nothing to export yet', { tone: 'error' });
        return;
      }
      downloadCSV(rows, currency);
      toast(`Exported ${rows.length} transaction${rows.length === 1 ? '' : 's'} to CSV`);
    },
    [transactions, currency, toast],
  );

  const reset = useCallback(() => {
    const previous = resetDemo();
    toast('Demo data restored', { tone: 'info', action: { label: 'Undo', onClick: () => replaceState(previous) } });
  }, [resetDemo, replaceState, toast]);

  return { exportCSV, reset };
}
