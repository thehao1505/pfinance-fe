"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { PAY_CREDIT_CARD, GET_ACCOUNTS, GET_CREDIT_CARD_STATEMENT } from "@/lib/graphql-operations";

interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
}

export default function PayCreditCardModal({
  card,
  suggestedAmount,
  onClose,
}: {
  card: { id: string; name: string };
  suggestedAmount: number;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState(suggestedAmount > 0 ? suggestedAmount.toString() : "");
  const [fromAccountId, setFromAccountId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");

  const { data: accData } = useQuery<{ accounts: Account[] }>(GET_ACCOUNTS);
  const paymentSources = accData?.accounts?.filter((a) => a.type === "CASH" || a.type === "BANK") ?? [];

  const [payCreditCard, { loading }] = useMutation(PAY_CREDIT_CARD, {
    refetchQueries: [GET_ACCOUNTS, GET_CREDIT_CARD_STATEMENT],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!fromAccountId) return setError("Please select a payment source");
    
    try {
      await payCreditCard({
        variables: {
          input: {
            creditCardId: card.id,
            fromAccountId,
            amount: parseFloat(amount),
            date: new Date(date).toISOString(),
          },
        },
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Payment failed");
    }
  }

  const inputCls =
    "w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground placeholder:text-subtle focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface rounded-[var(--radius-card)] border border-surface-border shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border bg-gradient-to-r from-surface to-primary/5 rounded-t-[var(--radius-card)]">
          <h2 className="text-sm font-semibold">Pay {card.name}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="px-3 py-2.5 rounded-[var(--radius-input)] bg-expense-muted text-expense text-sm">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Amount to Pay (₫)</label>
            <input type="number" required min="1" value={amount}
              onChange={(e) => setAmount(e.target.value)} placeholder="0" className={inputCls} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Pay From</label>
            <select required value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)} className={inputCls}>
              <option value="">Select account…</option>
              {paymentSources.map((a) => (
                <option key={a.id} value={a.id}>{a.name} (₫{a.balance.toLocaleString()})</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted">Payment Date</label>
            <input type="date" required value={date}
              onChange={(e) => setDate(e.target.value)} className={inputCls} />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors"
          >
            {loading ? "Processing..." : "Submit Payment"}
          </button>
        </form>
      </div>
    </div>
  );
}
