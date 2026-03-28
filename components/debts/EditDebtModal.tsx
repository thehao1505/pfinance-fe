"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { UPDATE_DEBT, REMOVE_DEBT, GET_DEBTS, GET_ACCOUNTS } from "@/lib/graphql-operations";

interface Debt {
  id: string;
  personName: string;
  amount: number;
  paidAmount: number;
  type: string;
  status: string;
  note?: string;
  expectedDate?: string;
}

export default function EditDebtModal({
  debt,
  onClose,
}: {
  debt: Debt;
  onClose: () => void;
}) {
  const [personName, setPersonName] = useState(debt.personName);
  const [note, setNote] = useState(debt.note || "");
  const [error, setError] = useState("");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const [updateDebt, { loading: updating }] = useMutation(UPDATE_DEBT, {
    refetchQueries: [GET_DEBTS],
  });

  const [removeDebt, { loading: removing }] = useMutation(REMOVE_DEBT, {
    refetchQueries: [GET_DEBTS, GET_ACCOUNTS],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await updateDebt({
        variables: {
          id: debt.id,
          input: {
            personName,
            note: note || undefined,
          },
        },
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update debt record");
    }
  }

  async function handleDelete() {
    try {
      await removeDebt({ variables: { id: debt.id } });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete debt record");
      setShowConfirmDelete(false);
    }
  }

  const inputCls =
    "w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground placeholder:text-subtle focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface rounded-[var(--radius-card)] border border-surface-border shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-sm font-semibold">Edit Debt Record</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted hover:text-foreground">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="p-3 rounded-lg bg-surface-hover/50 border border-surface-border flex justify-between items-center text-xs">
            <span className="text-muted">{debt.type === "LEND" ? "I Lent" : "I Borrowed"}</span>
            <span className="font-semibold text-sm">₫{debt.amount.toLocaleString()}</span>
          </div>

          {error && <div className="px-3 py-2.5 rounded text-expense text-sm bg-expense-muted">{error}</div>}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Person Name</label>
            <input type="text" required value={personName} onChange={(e) => setPersonName(e.target.value)}
              placeholder="e.g. John Doe" className={inputCls} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Note (optional)</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="Add details about this debt..." className={`${inputCls} min-h-[80px]`} />
          </div>

          <div className="flex gap-3 pt-2">
            {!showConfirmDelete ? (
              <button
                type="button"
                onClick={() => setShowConfirmDelete(true)}
                className="px-4 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] border border-expense text-expense hover:bg-expense/5 transition-colors"
                id="edit-debt-delete-btn"
              >
                Delete
              </button>
            ) : (
              <div className="flex-1 flex gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={removing}
                  className="flex-1 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-expense text-white hover:bg-expense-hover transition-colors"
                >
                  {removing ? "Deleting..." : "Confirm Delete?"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfirmDelete(false)}
                  className="px-4 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-surface-hover text-muted hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
            
            {!showConfirmDelete && (
              <button type="submit" disabled={updating} id="edit-debt-submit"
                className="flex-1 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors">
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
