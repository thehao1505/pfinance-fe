"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { UPDATE_TRANSACTION, REMOVE_TRANSACTION, GET_TRANSACTIONS, GET_ACCOUNTS } from "@/lib/graphql-operations";

interface Transaction {
  id: string;
  amount: number;
  type: string;
  note?: string;
  date: string;
  account?: { id: string; name: string };
  category?: { id: string; name: string; icon?: string };
}

export default function EditTransactionModal({
  transaction,
  onClose,
}: {
  transaction: Transaction;
  onClose: () => void;
}) {
  const getLocalISOString = (dateStr: string) => {
    const d = new Date(dateStr);
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().slice(0, 16);
  };

  const [amount, setAmount] = useState(transaction.amount.toString());
  const [note, setNote] = useState(transaction.note || "");
  const [date, setDate] = useState(getLocalISOString(transaction.date));
  const [error, setError] = useState("");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const [updateTransaction, { loading: updating }] = useMutation(UPDATE_TRANSACTION, {
    refetchQueries: [GET_TRANSACTIONS, GET_ACCOUNTS],
  });

  const [removeTransaction, { loading: removing }] = useMutation(REMOVE_TRANSACTION, {
    refetchQueries: [GET_TRANSACTIONS, GET_ACCOUNTS],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await updateTransaction({
        variables: {
          id: transaction.id,
          input: {
            amount: parseFloat(amount) || 0,
            note: note || undefined,
            date: new Date(date).toISOString(),
          },
        },
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update transaction");
    }
  }

  async function handleDelete() {
    try {
      await removeTransaction({ variables: { id: transaction.id } });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete transaction");
      setShowConfirmDelete(false);
    }
  }

  const inputCls =
    "w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground placeholder:text-subtle focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface rounded-[var(--radius-card)] border border-surface-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-sm font-semibold">Edit Transaction</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-surface-hover/50 border border-surface-border text-xs mb-2">
            <span className="text-muted">Type: {transaction.type}</span>
            <span className="font-medium text-primary bg-primary/10 px-2 py-0.5 rounded">{transaction.account?.name}</span>
          </div>

          {error && (
            <div className="px-3 py-2.5 rounded-[var(--radius-input)] bg-expense-muted text-expense text-sm">{error}</div>
          )}

          {/* Amount */}
          <div className="space-y-1.5">
            <label htmlFor="tx-amount" className="text-xs font-medium text-muted">Amount (₫)</label>
            <input id="tx-amount" type="number" required min="1" value={amount}
              onChange={(e) => setAmount(e.target.value)} className={inputCls} />
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <label htmlFor="tx-date" className="text-xs font-medium text-muted">Date & Time</label>
            <input id="tx-date" type="datetime-local" required value={date}
              onChange={(e) => setDate(e.target.value)} className={inputCls} />
          </div>

          {/* Note */}
          <div className="space-y-1.5">
            <label htmlFor="tx-note" className="text-xs font-medium text-muted">Note (optional)</label>
            <input id="tx-note" type="text" value={note}
              onChange={(e) => setNote(e.target.value)} placeholder="e.g. Lunch" className={inputCls} />
          </div>

          <div className="flex gap-3 pt-2">
            {!showConfirmDelete ? (
              <button
                type="button"
                onClick={() => setShowConfirmDelete(true)}
                className="px-4 py-2 text-sm font-medium rounded-[var(--radius-btn)] border border-expense text-expense hover:bg-expense/5 transition-colors"
              >
                Delete
              </button>
            ) : (
              <div className="flex-1 flex gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={removing}
                  className="flex-1 py-2 text-sm font-medium rounded-[var(--radius-btn)] bg-expense text-white hover:bg-expense-hover transition-colors"
                >
                  {removing ? "Deleting..." : "Confirm Delete?"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfirmDelete(false)}
                  className="px-4 py-2 text-sm font-medium rounded-[var(--radius-btn)] bg-surface-hover text-muted hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
            
            {!showConfirmDelete && (
              <button type="submit" disabled={updating} id="edit-tx-submit"
                className="flex-1 py-2 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors">
                {updating ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving…
                  </span>
                ) : "Save Changes"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
