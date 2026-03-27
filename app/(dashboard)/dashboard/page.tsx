"use client";

import { useState } from "react";
import BalanceCard from "@/components/dashboard/BalanceCard";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import AccountSummary from "@/components/dashboard/AccountSummary";
import QuickAddTransaction from "@/components/dashboard/QuickAddTransaction";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardPage() {
  const { user } = useAuth();
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {user ? `Good day, ${user.name.split(" ")[0]} 👋` : "Dashboard"}
          </h1>
          <p className="text-muted text-sm mt-0.5">
            Here&apos;s your financial overview.
          </p>
        </div>

        {/* Quick Add Button */}
        <button
          id="quick-add-btn"
          onClick={() => setShowQuickAdd(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Transaction
        </button>
      </div>

      {/* Top Row: Balance + Account Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Balance card — spans 2 cols */}
        <div className="lg:col-span-2">
          <BalanceCard />
        </div>

        {/* Account summary — spans 3 cols */}
        <div className="lg:col-span-3">
          <AccountSummary />
        </div>
      </div>

      {/* Recent Transactions */}
      <RecentTransactions />

      {/* Quick Add Modal */}
      {showQuickAdd && (
        <QuickAddTransaction onClose={() => setShowQuickAdd(false)} />
      )}
    </div>
  );
}
