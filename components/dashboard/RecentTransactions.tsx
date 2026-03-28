"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_TRANSACTIONS } from "@/lib/graphql-operations";
import { formatCurrency } from "./BalanceCard";
import EditTransactionModal from "./EditTransactionModal";

interface Transaction {
  id: string;
  amount: number;
  type: string;
  date: string;
  note?: string;
  account?: { id: string; name: string };
  category?: { id: string; name: string; icon?: string };
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  
  const datePart = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
  const timePart = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  
  return isToday ? `Today, ${timePart}` : `${datePart}, ${timePart}`;
}

export default function RecentTransactions() {
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const { data, loading } = useQuery<{ transactions: Transaction[] }>(
    GET_TRANSACTIONS,
    { variables: { skip: 0, take: 8 } }
  );

  const transactions = data?.transactions ?? [];

  return (
    <>
      <div className="rounded-[var(--radius-card)] bg-surface border border-surface-border overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-sm font-semibold">Recent Transactions</h2>
          <a
            href="/transactions"
            className="text-xs text-primary hover:text-primary-hover transition-colors"
          >
            View all →
          </a>
        </div>

        {/* List */}
        <div className="divide-y divide-surface-border">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="w-8 h-8 rounded-lg bg-surface-hover animate-pulse shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-32 bg-surface-hover rounded animate-pulse" />
                    <div className="h-2.5 w-20 bg-surface-hover rounded animate-pulse" />
                  </div>
                  <div className="h-3 w-20 bg-surface-hover rounded animate-pulse" />
                </div>
              ))
            : transactions.length === 0
            ? (
                <div className="px-5 py-10 text-center">
                  <p className="text-sm text-subtle">No transactions yet</p>
                  <p className="text-xs text-subtle mt-1">
                    Add your first transaction to get started
                  </p>
                </div>
              )
            : transactions.map((tx) => (
                <div 
                  key={tx.id} 
                  className="group relative flex items-center gap-4 px-5 py-3.5 hover:bg-surface-hover transition-colors cursor-pointer"
                  onClick={() => setEditingTransaction(tx)}
                >
                  {/* Icon */}
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      tx.type === "INCOME"
                        ? "bg-income-muted text-income"
                        : tx.type === "EXPENSE"
                        ? "bg-expense-muted text-expense"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {tx.category?.icon ? (
                      <span
                        className="material-symbols-rounded select-none"
                        style={{ fontSize: "18px", fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 20" }}
                      >
                        {tx.category.icon}
                      </span>
                    ) : (
                      <span className="text-sm leading-none select-none">
                        {tx.type === "INCOME" ? "↑" : tx.type === "EXPENSE" ? "↓" : "⇄"}
                      </span>
                    )}
                  </div>


                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate pr-8">
                      {tx.note || tx.category?.name || tx.type}
                    </p>
                    <p className="text-xs text-subtle">
                      {tx.account?.name} · {formatDate(tx.date)}
                    </p>
                  </div>

                  {/* Amount */}
                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold tabular-nums ${
                        tx.type === "INCOME"
                          ? "text-income"
                          : tx.type === "EXPENSE"
                          ? "text-expense"
                          : "text-muted"
                      }`}
                    >
                      {tx.type === "INCOME" ? "+" : tx.type === "EXPENSE" ? "−" : ""}
                      {formatCurrency(Number(tx.amount))}
                    </p>
                    {/* Hover Edit Icon */}
                    <div className="absolute top-1/2 -translate-y-1/2 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="p-1.5 rounded-lg bg-surface text-muted hover:text-primary shadow-sm border border-surface-border">
                        <span className="material-symbols-rounded" style={{ fontSize: "16px" }}>edit</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
        </div>
      </div>

      {editingTransaction && (
        <EditTransactionModal
          transaction={editingTransaction}
          onClose={() => setEditingTransaction(null)}
        />
      )}
    </>
  );
}
