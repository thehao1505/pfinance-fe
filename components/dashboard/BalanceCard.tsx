"use client";

import { useQuery } from "@apollo/client/react";
import { GET_ACCOUNTS } from "@/lib/graphql-operations";

interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function BalanceCard() {
  const { data, loading } = useQuery<{ accounts: Account[] }>(GET_ACCOUNTS);

  const totalBalance =
    data?.accounts?.reduce((sum, acc) => {
      // Don't include credit card balance in total (it's a liability)
      if (acc.type === "CREDIT_CARD") return sum;
      return sum + Number(acc.balance);
    }, 0) ?? 0;

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 p-6 shadow-[0_0_20px_rgba(99,102,241,0.05)]">
      {/* Background decoration */}
      <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-primary/5" />
      <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-primary/8" />

      <div className="relative space-y-1">
        <p className="text-sm text-muted font-medium">Total Balance</p>

        {loading ? (
          <div className="h-9 w-48 bg-surface-hover rounded-lg animate-pulse mt-1" />
        ) : (
          <p className="text-3xl font-semibold tracking-tight">
            {formatCurrency(totalBalance)}
          </p>
        )}

        <p className="text-xs text-subtle pt-1">
          Across {loading ? "—" : (data?.accounts?.filter(a => a.type !== "CREDIT_CARD").length ?? 0)} accounts
        </p>
      </div>
    </div>
  );
}

export { formatCurrency };
