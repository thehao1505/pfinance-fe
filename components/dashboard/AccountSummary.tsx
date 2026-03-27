"use client";

import { useQuery } from "@apollo/client/react";
import { GET_ACCOUNTS } from "@/lib/graphql-operations";

interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
}

const TYPE_LABELS: Record<string, string> = {
  CASH: "Cash",
  BANK: "Bank",
  CREDIT_CARD: "Credit Card",
  E_WALLET: "E-Wallet",
};

const TYPE_ICON: Record<string, string> = {
  CASH: "💵",
  BANK: "🏦",
  CREDIT_CARD: "💳",
  E_WALLET: "📱",
};

function formatCurrencyShort(amount: number): string {
  if (Math.abs(amount) >= 1_000_000_000)
    return (amount / 1_000_000_000).toFixed(1) + "B";
  if (Math.abs(amount) >= 1_000_000)
    return (amount / 1_000_000).toFixed(1) + "M";
  if (Math.abs(amount) >= 1_000)
    return (amount / 1_000).toFixed(0) + "K";
  return amount.toString();
}

export default function AccountSummary() {
  const { data, loading } = useQuery<{ accounts: Account[] }>(GET_ACCOUNTS);
  const accounts = data?.accounts ?? [];

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-[88px] rounded-[var(--radius-card)] bg-surface border border-surface-border animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] bg-surface border border-surface-border px-5 py-8 text-center">
        <p className="text-sm text-subtle">No accounts yet</p>
        <a href="/accounts" className="text-xs text-primary mt-1 inline-block hover:text-primary-hover">
          Add an account →
        </a>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {accounts.map((acc) => (
        <div
          key={acc.id}
          className="rounded-[var(--radius-card)] bg-surface border border-surface-border px-4 py-3.5 space-y-2 hover:border-subtle transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="text-base">{TYPE_ICON[acc.type] ?? "💰"}</span>
            <span className="text-xs text-subtle">{TYPE_LABELS[acc.type] ?? acc.type}</span>
          </div>
          <div>
            <p className="text-sm font-medium truncate">{acc.name}</p>
            <p className={`text-base font-semibold tabular-nums ${acc.type === "CREDIT_CARD" ? "text-expense" : "text-income"}`}>
              ₫{formatCurrencyShort(Number(acc.balance))}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
