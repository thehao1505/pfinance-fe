"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_DEBTS } from "@/lib/graphql-operations";
import CreateDebtModal from "@/components/debts/CreateDebtModal";
import RepayDebtModal from "@/components/debts/RepayDebtModal";

interface Debt {
  id: string;
  personName: string;
  amount: number;
  paidAmount: number;
  type: string;
  status: string;
  expectedDate?: string;
  transactions?: any[];
}

function formatVND(amount: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DebtsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [activeTab, setActiveTab] = useState<"BORROW" | "LEND">("BORROW");
  const [repayItem, setRepayItem] = useState<Debt | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, loading } = useQuery<{ debts: Debt[] }>(GET_DEBTS);

  const all = data?.debts ?? [];
  const filtered = all.filter((d) => d.type === activeTab);

  const totalOwed = filtered.reduce((s, d) => s + (Number(d.amount) - Number(d.paidAmount)), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Debts</h1>
          <p className="text-muted text-sm mt-0.5">Track money you owe or are owed</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover transition-colors"
        >
          <span className="material-symbols-rounded" style={{ fontSize: "18px" }}>add</span>
          Record Debt
        </button>
      </div>

      <div className="flex gap-1 p-1 rounded-lg bg-surface border border-surface-border w-fit">
        {(["BORROW", "LEND"] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              activeTab === tab
                ? tab === "BORROW" ? "bg-income-muted text-income" : "bg-expense-muted text-expense"
                : "text-muted hover:text-foreground"
            }`}>
            {tab === "BORROW" ? "Money I Owe" : "Money Owed To Me"}
            <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${
              activeTab === tab ? "opacity-70" : "opacity-40"
            } bg-current bg-opacity-10`}>
              {all.filter((d) => d.type === tab).length}
            </span>
          </button>
        ))}
      </div>

      {!loading && filtered.length > 0 && (
         <div className="px-5 py-4 rounded-[var(--radius-card)] bg-surface border border-surface-border flex items-center justify-between">
          <span className="text-sm text-muted">Total {activeTab === "BORROW" ? "outstanding debt" : "expected receivables"}</span>
          <span className="text-lg font-semibold">{formatVND(totalOwed)}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-40 rounded-[var(--radius-card)] bg-surface border border-surface-border animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[var(--radius-card)] bg-surface border border-surface-border py-14 flex flex-col items-center gap-3">
          <span className="material-symbols-rounded text-subtle" style={{ fontSize: "36px" }}>payments</span>
          <p className="text-sm text-muted">No {activeTab === "BORROW" ? "debts" : "loans"} recorded</p>
          <button onClick={() => setShowCreate(true)} className="text-sm text-primary hover:text-primary-hover transition-colors">
            Record one now →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((debt) => {
            const isPaid = debt.status === "PAID";
            const remainder = Number(debt.amount) - Number(debt.paidAmount);
            const percent = Math.min(100, (Number(debt.paidAmount) / Number(debt.amount)) * 100);

            return (
              <div key={debt.id} className="rounded-[var(--radius-card)] bg-surface border border-surface-border p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{debt.personName}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      isPaid ? "bg-income-muted text-income" : "bg-expense-muted text-expense"
                    }`}>
                      {debt.status}
                    </span>
                  </div>
                  
                  <div className="space-y-0.5 mt-3">
                     <p className="text-xs text-muted">Original Amount</p>
                     <p className="font-semibold">{formatVND(Number(debt.amount))}</p>
                  </div>

                  {!isPaid && (
                   <div className="mt-4 space-y-1.5">
                     <div className="flex justify-between text-xs text-subtle">
                       <span>Paid: {formatVND(Number(debt.paidAmount))}</span>
                     </div>
                     <div className="h-1.5 bg-surface-hover rounded-full overflow-hidden">
                       <div className="h-full bg-primary transition-all" style={{ width: `${percent}%` }} />
                     </div>
                     <p className="text-xs text-expense pt-1">Remaining: {formatVND(remainder)}</p>
                   </div>
                  )}
                </div>

                {!isPaid && (
                  <button onClick={() => setRepayItem(debt)}
                    className="w-full mt-4 py-2 text-sm font-medium rounded-[var(--radius-btn)] border border-surface-border bg-background hover:bg-surface-hover transition-colors">
                    Log Repayment
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showCreate && <CreateDebtModal onClose={() => setShowCreate(false)} />}
      {repayItem && <RepayDebtModal debt={repayItem} onClose={() => setRepayItem(null)} />}
    </div>
  );
}
