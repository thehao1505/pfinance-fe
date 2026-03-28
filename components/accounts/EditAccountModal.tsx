"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { UPDATE_ACCOUNT, REMOVE_ACCOUNT, GET_ACCOUNTS } from "@/lib/graphql-operations";

const ACCOUNT_TYPES = [
  { value: "CASH", label: "Cash", icon: "payments" },
  { value: "BANK", label: "Bank", icon: "account_balance" },
  { value: "E_WALLET", label: "E-Wallet", icon: "smartphone" },
  { value: "CREDIT_CARD", label: "Credit Card", icon: "credit_card" },
];

interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
  creditLimit?: number;
  billingDate?: number;
  dueDate?: number;
}

export default function EditAccountModal({
  account,
  onClose,
}: {
  account: Account;
  onClose: () => void;
}) {
  const [name, setName] = useState(account.name);
  const [type, setType] = useState(account.type);
  const [balance, setBalance] = useState(account.balance.toString());
  // Credit card extra fields
  const [creditLimit, setCreditLimit] = useState(account.creditLimit?.toString() || "");
  const [billingDate, setBillingDate] = useState(account.billingDate?.toString() || "25");
  const [dueDate, setDueDate] = useState(account.dueDate?.toString() || "5");
  const [error, setError] = useState("");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const [updateAccount, { loading: updating }] = useMutation(UPDATE_ACCOUNT, {
    refetchQueries: [GET_ACCOUNTS],
  });

  const [removeAccount, { loading: removing }] = useMutation(REMOVE_ACCOUNT, {
    refetchQueries: [GET_ACCOUNTS],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const input: Record<string, unknown> = {
        name,
        type,
        balance: parseFloat(balance) || 0,
      };
      if (type === "CREDIT_CARD") {
        input.creditLimit = parseFloat(creditLimit) || 0;
        input.billingDate = parseInt(billingDate);
        input.dueDate = parseInt(dueDate);
        input.balance = -1 * parseFloat(balance) || 0;
      }
      await updateAccount({ variables: { id: account.id, input } });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update account");
    }
  }

  async function handleDelete() {
    try {
      await removeAccount({ variables: { id: account.id } });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete account");
      setShowConfirmDelete(false);
    }
  }

  const inputCls =
    "w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground placeholder:text-subtle focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface rounded-[var(--radius-card)] border border-surface-border shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <div className="flex items-center gap-2">
             <h2 className="text-sm font-semibold">Edit Account</h2>
             <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-surface-hover text-subtle border border-surface-border">
                ID: {account.id.slice(-4)}
             </span>
          </div>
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
          {error && (
            <div className="px-3 py-2.5 rounded-[var(--radius-input)] bg-expense-muted text-expense text-sm">{error}</div>
          )}

          {/* Account Type */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted">Account Type</label>
            <div className="grid grid-cols-4 gap-2">
              {ACCOUNT_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setType(t.value)}
                  className={`flex flex-col items-center gap-1.5 py-3 rounded-[var(--radius-btn)] border text-xs font-medium transition-colors ${
                    type === t.value
                      ? "border-primary/50 bg-primary/10 text-primary"
                      : "border-surface-border text-muted hover:text-foreground hover:border-subtle"
                  }`}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: "20px" }}>
                    {t.icon}
                  </span>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <label htmlFor="account-name" className="text-xs font-medium text-muted">Account Name</label>
            <input id="account-name" type="text" required value={name}
              onChange={(e) => setName(e.target.value)} placeholder="e.g. Cash Wallet" className={inputCls} />
          </div>

          {/* Current Balance */}
          <div className="space-y-1.5">
            <label htmlFor="account-balance" className="text-xs font-medium text-muted">
              {type === "CREDIT_CARD" ? "Current Spent (₫)" : "Current Balance (₫)"}
            </label>
            <input id="account-balance" type="number" required min="0" value={balance}
              onChange={(e) => setBalance(e.target.value)} placeholder="0" className={inputCls} />
          </div>

          {/* Credit Card Fields */}
          {type === "CREDIT_CARD" && (
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted">Credit Limit (₫)</label>
                <input type="number" required min="0" value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)} placeholder="20000000" className={inputCls} />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted">Billing Day</label>
                <input type="number" min="1" max="31" value={billingDate}
                  onChange={(e) => setBillingDate(e.target.value)} className={inputCls} />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted">Due Day</label>
                <input type="number" min="1" max="31" value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)} className={inputCls} />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            {!showConfirmDelete ? (
              <button
                type="button"
                onClick={() => setShowConfirmDelete(true)}
                className="px-4 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] border border-expense text-expense hover:bg-expense/5 transition-colors"
                id="edit-account-delete-btn"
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
              <button type="submit" disabled={updating} id="edit-account-submit"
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
