import { useCallback } from 'react';
import { useStore } from '../state/store';
import { useToast } from '../state/toast';
import type { Transaction } from '../types';

export function useDeleteWithUndo() {
  const { removeTransaction, restoreTransaction } = useStore();
  const toast = useToast();
  return useCallback(
    (tx: Transaction) => {
      const removed = removeTransaction(tx.id);
      if (!removed) return;
      toast(`Deleted “${removed.note}”`, { tone: 'info', action: { label: 'Undo', onClick: () => restoreTransaction(removed) } });
    },
    [removeTransaction, restoreTransaction, toast],
  );
}
