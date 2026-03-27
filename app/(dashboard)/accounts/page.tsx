"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_ACCOUNTS } from "@/lib/graphql-operations";
import CreateAccountModal from "@/components/accounts/CreateAccountModal";

interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
  creditLimit?: number;
  billingDate?: number;
  dueDate?: number;
}

const TYPE_META: Record<string, { label: string; icon: string; color: string }> = {
  CASH: { label: "Cash", icon: "payments", color: "text-income" },
  BANK: { label: "Bank", icon: "account_balance", color: "text-primary" },
  E_WALLET: { label: "E-Wallet", icon: "smartphone", color: "text-primary-hover" },
  CREDIT_CARD: { label: "Credit Card", icon: "credit_card", color: "text-expense" },
};

function formatVND(amount: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function AccountsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const { data, loading } = useQuery<{ accounts: Account[] }>(GET_ACCOUNTS);
  const accounts = data?.accounts ?? [];

  const totalBalance = accounts
    .filter((a) => a.type !== "CREDIT_CARD")
    .reduce((s, a) => s + Number(a.balance), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Accounts</h1>
          <p className="text-muted text-sm mt-0.5">Manage your financial accounts</p>
        </div>
        <button
          id="create-account-btn"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Account
        </button>
      </div>

      {/* Total balance strip */}
      <div className="px-5 py-4 rounded-[var(--radius-card)] bg-surface border border-surface-border flex items-center justify-between">
        <span className="text-sm text-muted">Total across accounts</span>
        {loading ? (
          <div className="h-5 w-32 bg-surface-hover rounded animate-pulse" />
        ) : (
          <span className="text-lg font-semibold">{formatVND(totalBalance)}</span>
        )}
      </div>

      {/* Account Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[150px] rounded-[var(--radius-card)] bg-surface border border-surface-border animate-pulse" />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <div className="rounded-[var(--radius-card)] bg-surface border border-surface-border py-16 flex flex-col items-center gap-3">
          <span className="material-symbols-rounded text-subtle" style={{ fontSize: "40px" }}>account_balance_wallet</span>
          <p className="text-sm text-muted">No accounts yet</p>
          <button onClick={() => setShowCreate(true)}
            className="text-sm text-primary hover:text-primary-hover transition-colors">
            Add your first account →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {accounts.map((acc) => {
            const meta = TYPE_META[acc.type] ?? { label: acc.type, icon: "wallet", color: "text-muted" };
            const isCreditCard = acc.type === "CREDIT_CARD";
            const usedPercent = isCreditCard && acc.creditLimit
              ? Math.min(100, (Number(acc.balance) / Number(acc.creditLimit)) * 100)
              : 0;

            return (
              <div key={acc.id}
                className="rounded-[var(--radius-card)] bg-surface border border-surface-border p-5 space-y-4 hover:border-subtle transition-colors group">
                {/* Type row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`material-symbols-rounded ${meta.color}`} style={{ fontSize: "20px" }}>
                      {meta.icon}
                    </span>
                    <span className="text-xs text-subtle">{meta.label}</span>
                  </div>
                </div>

                {/* Name + Balance */}
                <div>
                  <p className="text-sm font-medium text-foreground">{acc.name}</p>
                  <p className={`text-xl font-semibold tabular-nums mt-0.5 ${isCreditCard ? "text-expense" : "text-foreground"}`}>
                    {formatVND(Number(acc.balance))}
                  </p>
                </div>

                {/* Credit card progress */}
                {isCreditCard && acc.creditLimit && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-subtle">
                      <span>Used {usedPercent.toFixed(0)}%</span>
                      <span>Limit {formatVND(Number(acc.creditLimit))}</span>
                    </div>
                    <div className="h-1.5 bg-surface-hover rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-expense transition-all"
                        style={{ width: `${usedPercent}%` }}
                      />
                    </div>
                    {acc.billingDate && (
                      <p className="text-xs text-subtle">
                        Billing day {acc.billingDate} · Due day {acc.dueDate}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showCreate && <CreateAccountModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
