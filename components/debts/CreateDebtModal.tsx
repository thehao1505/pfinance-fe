"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { CREATE_DEBT, GET_DEBTS, GET_ACCOUNTS } from "@/lib/graphql-operations";

interface Account { id: string; name: string; type: string; balance: number; }

export default function CreateDebtModal({ onClose }: { onClose: () => void }) {
  const [personName, setPersonName] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"LEND" | "BORROW">("BORROW");
  const [accountId, setAccountId] = useState("");
  const [error, setError] = useState("");

  const { data: accData } = useQuery<{ accounts: Account[] }>(GET_ACCOUNTS);
  const accounts = accData?.accounts?.filter(a => a.type !== "CREDIT_CARD") ?? [];

  const [createDebt, { loading }] = useMutation(CREATE_DEBT, {
    refetchQueries: [GET_DEBTS, GET_ACCOUNTS],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!accountId) return setError("Please select an account for the transaction");
    
    try {
      await createDebt({
        variables: {
          input: {
            personName,
            amount: parseFloat(amount),
            type,
            accountId,
          },
        },
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to record debt");
    }
  }

  const inputCls =
    "w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground placeholder:text-subtle focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface rounded-[var(--radius-card)] border border-surface-border shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-sm font-semibold">Record Debt</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted hover:text-foreground">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex gap-2">
            {(["BORROW", "LEND"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setType(t)}
                className={`flex-1 py-2 text-sm font-medium rounded-[var(--radius-btn)] border transition-colors ${
                  type === t
                    ? t === "BORROW"
                      ? "border-income/40 bg-income-muted text-income"
                      : "border-expense/40 bg-expense-muted text-expense"
                    : "border-surface-border text-muted hover:text-foreground"
                }`}>
                {t === "BORROW" ? "I Borrowed" : "I Lent"}
              </button>
            ))}
          </div>

          {error && <div className="px-3 py-2.5 rounded text-expense text-sm bg-expense-muted">{error}</div>}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Who ({type === "BORROW" ? "Lender" : "Borrower"})</label>
            <input type="text" required value={personName} onChange={(e) => setPersonName(e.target.value)}
              placeholder="e.g. John Doe" className={inputCls} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Amount (₫)</label>
            <input type="number" required min="1" value={amount} onChange={(e) => setAmount(e.target.value)}
              placeholder="500000" className={inputCls} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Account (Where funds {type === "BORROW" ? "entered" : "left"})</label>
            <select required value={accountId} onChange={(e) => setAccountId(e.target.value)} className={inputCls}>
              <option value="">Select account…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name} (₫{a.balance.toLocaleString()})</option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors">
            {loading ? "Recording..." : "Save Record"}
          </button>
        </form>
      </div>
    </div>
  );
}
