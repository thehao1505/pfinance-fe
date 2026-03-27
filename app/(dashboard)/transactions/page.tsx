"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_TRANSACTIONS, GET_ACCOUNTS, GET_CATEGORIES } from "@/lib/graphql-operations";
import QuickAddTransaction from "@/components/dashboard/QuickAddTransaction";

interface Transaction {
  id: string; amount: number; type: string; date: string; note?: string;
  account?: { id: string; name: string };
  category?: { id: string; name: string; icon?: string };
}
interface Account { id: string; name: string; }
interface Category { id: string; name: string; type: string; }

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(amount);
}

export default function TransactionsPage() {
  const [showAdd, setShowAdd] = useState(false);
  
  // Filters
  const [filterAccount, setFilterAccount] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("");

  const { data: txData, loading: txLoading } = useQuery<{ transactions: Transaction[] }>(GET_TRANSACTIONS, {
    // We fetch a larger batch for the full page, or we could implement actual pagination later
    variables: { skip: 0, take: 50 },
  });
  
  const { data: accData } = useQuery<{ accounts: Account[] }>(GET_ACCOUNTS);
  const { data: catData } = useQuery<{ categories: Category[] }>(GET_CATEGORIES);

  const transactions = txData?.transactions ?? [];
  const accounts = accData?.accounts ?? [];
  const categories = catData?.categories ?? [];

  // Apply quick client-side filtering for now
  const filteredTransactions = transactions.filter((tx) => {
    if (filterAccount && tx.account?.id !== filterAccount) return false;
    if (filterCategory && tx.category?.id !== filterCategory) return false;
    if (filterType && tx.type !== filterType) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
          <p className="text-muted text-sm mt-0.5">Your complete financial history</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Transaction
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap gap-3 p-3 rounded-[var(--radius-card)] bg-surface border border-surface-border">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 text-sm rounded bg-background border border-surface-border text-foreground hover:border-subtle outline-none transition-colors"
        >
          <option value="">All Types</option>
          <option value="EXPENSE">Expenses</option>
          <option value="INCOME">Income</option>
        </select>

        <select
          value={filterAccount}
          onChange={(e) => setFilterAccount(e.target.value)}
          className="px-3 py-2 text-sm rounded bg-background border border-surface-border text-foreground hover:border-subtle outline-none transition-colors"
        >
          <option value="">All Accounts</option>
          {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 text-sm rounded bg-background border border-surface-border text-foreground hover:border-subtle outline-none transition-colors"
        >
          <option value="">All Categories</option>
          {categories.filter(c => filterType ? c.type === filterType : true).map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        
        {(filterType || filterAccount || filterCategory) && (
          <button 
            onClick={() => { setFilterType(""); setFilterAccount(""); setFilterCategory(""); }}
            className="px-3 py-2 text-sm text-muted hover:text-foreground transition-colors"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Transactions Table */}
      <div className="rounded-[var(--radius-card)] bg-surface border border-surface-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted uppercase bg-surface-hover/50 border-b border-surface-border">
              <tr>
                <th className="px-6 py-4 font-medium">Category / Note</th>
                <th className="px-6 py-4 font-medium">Account</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {txLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4"><div className="h-4 w-32 bg-surface-hover rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-24 bg-surface-hover rounded animate-pulse" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-28 bg-surface-hover rounded animate-pulse" /></td>
                    <td className="px-6 py-4 flex justify-end"><div className="h-4 w-20 bg-surface-hover rounded animate-pulse" /></td>
                  </tr>
                ))
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted">
                    {transactions.length === 0 ? "No transactions found. Add your first one!" : "No transactions match your filters."}
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface-hover/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          tx.type === "INCOME" ? "bg-income-muted text-income" : "bg-expense-muted text-expense"
                        }`}>
                          {tx.category?.icon ? (
                            <span className="material-symbols-rounded select-none" style={{ fontSize: "18px", fontVariationSettings: "'FILL' 1" }}>
                              {tx.category.icon}
                            </span>
                          ) : (
                            <span className="text-sm leading-none select-none">{tx.type === "INCOME" ? "↑" : "↓"}</span>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{tx.category?.name || tx.type}</p>
                          {tx.note && <p className="text-xs text-subtle mt-0.5">{tx.note}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted">{tx.account?.name}</td>
                    <td className="px-6 py-4 text-muted">{formatDate(tx.date)}</td>
                    <td className={`px-6 py-4 text-right font-medium tabular-nums ${
                      tx.type === "INCOME" ? "text-income" : "text-expense"
                    }`}>
                      {tx.type === "INCOME" ? "+" : "−"}{formatCurrency(Number(tx.amount))}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && <QuickAddTransaction onClose={() => setShowAdd(false)} />}
    </div>
  );
}
