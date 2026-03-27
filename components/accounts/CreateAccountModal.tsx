"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { CREATE_ACCOUNT, GET_ACCOUNTS } from "@/lib/graphql-operations";

const ACCOUNT_TYPES = [
  { value: "CASH", label: "Cash", icon: "payments" },
  { value: "BANK", label: "Bank", icon: "account_balance" },
  { value: "E_WALLET", label: "E-Wallet", icon: "smartphone" },
  { value: "CREDIT_CARD", label: "Credit Card", icon: "credit_card" },
];

export default function CreateAccountModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("CASH");
  const [balance, setBalance] = useState("0");
  // Credit card extra fields
  const [creditLimit, setCreditLimit] = useState("");
  const [billingDate, setBillingDate] = useState("25");
  const [dueDate, setDueDate] = useState("5");
  const [error, setError] = useState("");

  const [createAccount, { loading }] = useMutation(CREATE_ACCOUNT, {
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
      }
      await createAccount({ variables: { input } });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create account");
    }
  }

  const inputCls =
    "w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground placeholder:text-subtle focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface rounded-[var(--radius-card)] border border-surface-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-sm font-semibold">New Account</h2>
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

          {/* Initial Balance */}
          <div className="space-y-1.5">
            <label htmlFor="account-balance" className="text-xs font-medium text-muted">
              {type === "CREDIT_CARD" ? "Current Spent (₫)" : "Initial Balance (₫)"}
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

          <button type="submit" disabled={loading} id="create-account-submit"
            className="w-full py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors">
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating…
              </span>
            ) : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
