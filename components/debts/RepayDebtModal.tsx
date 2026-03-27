"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { REPAY_DEBT, GET_DEBTS, GET_ACCOUNTS } from "@/lib/graphql-operations";

interface Account { id: string; name: string; type: string; balance: number; }

export default function RepayDebtModal({
  debt,
  onClose,
}: {
  debt: { id: string; personName: string; amount: number; paidAmount: number; type: string };
  onClose: () => void;
}) {
  const remaining = Number(debt.amount) - Number(debt.paidAmount);
  const [amount, setAmount] = useState(remaining.toString());
  const [accountId, setAccountId] = useState("");
  const [error, setError] = useState("");

  const { data: accData } = useQuery<{ accounts: Account[] }>(GET_ACCOUNTS);
  const accounts = accData?.accounts?.filter(a => a.type !== "CREDIT_CARD") ?? [];

  const [repayDebt, { loading }] = useMutation(REPAY_DEBT, {
    refetchQueries: [GET_DEBTS, GET_ACCOUNTS],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!accountId) return setError("Please select an account");
    
    try {
      await repayDebt({
        variables: {
          input: {
            debtId: debt.id,
            accountId,
            amount: parseFloat(amount),
          },
        },
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to record repayment");
    }
  }

  const inputCls =
    "w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground outline-none focus:border-primary transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface rounded-[var(--radius-card)] border border-surface-border shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-sm font-semibold">Repayment for {debt.personName}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted hover:text-foreground">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <div className="px-3 py-2.5 rounded text-expense text-sm bg-expense-muted">{error}</div>}

          <div className="text-xs text-subtle mb-4">
            Total Debt: ₫{debt.amount.toLocaleString()} <br/>
            Paid so far: ₫{debt.paidAmount.toLocaleString()} <br/>
            Remaining: <strong className="text-foreground">₫{remaining.toLocaleString()}</strong>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Repayment Amount (₫)</label>
            <input type="number" required min="1" max={remaining} value={amount} onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount to pay..." className={inputCls} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Account ({debt.type === "BORROW" ? "Paying from" : "Receiving into"})</label>
            <select required value={accountId} onChange={(e) => setAccountId(e.target.value)} className={inputCls}>
              <option value="">Select account…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name} (₫{a.balance.toLocaleString()})</option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors">
            {loading ? "Processing..." : "Submit Repayment"}
          </button>
        </form>
      </div>
    </div>
  );
}
