import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Modal } from '../components/ui/Modal';
import { TransactionForm } from '../components/transactions/TransactionForm';
import { useDeleteWithUndo } from '../hooks/useDeleteWithUndo';
import { emitCoinPop } from '../lib/coinEvents';
import { useStore } from './store';
import { useToast } from './toast';
import type { Transaction } from '../types';

interface EditorValue {
  openAdd: () => void;
  openEdit: (tx: Transaction) => void;
}

const EditorContext = createContext<EditorValue | null>(null);

/** Owns the add / edit transaction modal so any view can open it. */
export function EditorProvider({ children }: { children: ReactNode }) {
  const { addTransaction, updateTransaction } = useStore();
  const deleteWithUndo = useDeleteWithUndo();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | undefined>();
  const [formKey, setFormKey] = useState(0);

  const openAdd = useCallback(() => {
    setEditing(undefined);
    setFormKey((k) => k + 1);
    setOpen(true);
  }, []);
  const openEdit = useCallback((tx: Transaction) => {
    setEditing(tx);
    setFormKey((k) => k + 1);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  const value = useMemo(() => ({ openAdd, openEdit }), [openAdd, openEdit]);

  return (
    <EditorContext.Provider value={value}>
      {children}
      <Modal
        open={open}
        onClose={close}
        title={editing ? 'Edit transaction' : 'New transaction'}
        description={editing ? 'Update the details below.' : 'Log an expense or income in a few taps.'}
      >
        <TransactionForm
          key={formKey}
          initial={editing}
          onSubmit={(tx) => {
            if (editing) {
              updateTransaction({ ...tx, id: editing.id });
              toast('Transaction updated');
            } else {
              addTransaction(tx);
              emitCoinPop(tx.type);
              toast(tx.type === 'income' ? 'Income added' : 'Expense added', { coin: true });
            }
            close();
          }}
          onDelete={
            editing
              ? () => {
                  deleteWithUndo(editing);
                  close();
                }
              : undefined
          }
        />
      </Modal>
    </EditorContext.Provider>
  );
}

export const useEditor = () => {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error('useEditor must be used inside EditorProvider');
  return ctx;
};
