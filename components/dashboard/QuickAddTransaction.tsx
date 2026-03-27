"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  CREATE_TRANSACTION,
  GET_ACCOUNTS,
  GET_CATEGORIES,
  GET_TRANSACTIONS,
} from "@/lib/graphql-operations";

interface Account { id: string; name: string; type: string; }
interface Category { id: string; name: string; type: string; icon?: string; }

const TX_TYPES = [
  { value: "EXPENSE", label: "Expense", className: "text-expense border-expense/40 bg-expense-muted" },
  { value: "INCOME", label: "Income", className: "text-income border-income/40 bg-income-muted" },
];

export default function QuickAddTransaction({ onClose }: { onClose: () => void }) {
  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");

  const { data: accountData } = useQuery<{ accounts: Account[] }>(GET_ACCOUNTS);
  const { data: categoryData } = useQuery<{ categories: Category[] }>(GET_CATEGORIES);
  const [createTransaction, { loading }] = useMutation(CREATE_TRANSACTION, {
    refetchQueries: [GET_TRANSACTIONS, GET_ACCOUNTS],
  });

  const accounts = accountData?.accounts ?? [];
  const categories = (categoryData?.categories ?? []).filter((c) => c.type === type);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!accountId) return setError("Please select an account");
    if (!categoryId) return setError("Please select a category");
    try {
      await createTransaction({
        variables: {
          input: {
            amount: parseFloat(amount),
            type,
            accountId,
            categoryId,
            note: note || undefined,
            date: new Date(date).toISOString(),
          },
        },
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add transaction");
    }
  }

  const inputCls =
    "w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground placeholder:text-subtle focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface rounded-[var(--radius-card)] border border-surface-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-sm font-semibold">Add Transaction</h2>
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
          {/* Type toggle */}
          <div className="flex gap-2">
            {TX_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => { setType(t.value as "EXPENSE" | "INCOME"); setCategoryId(""); }}
                className={`flex-1 py-2 text-sm font-medium rounded-[var(--radius-btn)] border transition-colors ${
                  type === t.value ? t.className : "border-surface-border text-muted hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="px-3 py-2.5 rounded-[var(--radius-input)] bg-expense-muted text-expense text-sm">
              {error}
            </div>
          )}

          {/* Amount */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Amount (₫)</label>
            <input id="quick-amount" type="number" required min="1" value={amount}
              onChange={(e) => setAmount(e.target.value)} placeholder="50000" className={inputCls} />
          </div>

          {/* Account + Category */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted">Account</label>
              <select id="quick-account" value={accountId} onChange={(e) => setAccountId(e.target.value)} className={inputCls}>
                <option value="">Select…</option>
                {accounts.filter(a => a.type !== "CREDIT_CARD").map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted">Category</label>
              <select id="quick-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputCls}>
                <option value="">Select…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Date</label>
            <input id="quick-date" type="date" required value={date}
              onChange={(e) => setDate(e.target.value)} className={inputCls} />
          </div>

          {/* Note */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Note (optional)</label>
            <input id="quick-note" type="text" value={note}
              onChange={(e) => setNote(e.target.value)} placeholder="e.g. Lunch" className={inputCls} />
          </div>

          <button
            type="submit"
            disabled={loading}
            id="quick-add-submit-btn"
            className="w-full py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving…
              </span>
            ) : (
              "Add Transaction"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
