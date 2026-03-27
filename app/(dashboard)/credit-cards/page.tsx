"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_ACCOUNTS } from "@/lib/graphql-operations";
import CreditCardStatement from "@/components/credit-cards/CreditCardStatement";

interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
  creditLimit?: number;
  billingDate?: number;
  dueDate?: number;
}

export default function CreditCardsPage() {
  const { data, loading } = useQuery<{ accounts: Account[] }>(GET_ACCOUNTS);
  const creditCards = data?.accounts?.filter((a) => a.type === "CREDIT_CARD") ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Credit Cards</h1>
          <p className="text-muted text-sm mt-0.5">Manage your credit card statements and payments</p>
        </div>
        <a
          href="/accounts"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Card (Via Accounts)
        </a>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 rounded-[var(--radius-card)] bg-surface border border-surface-border animate-pulse" />
          ))}
        </div>
      ) : creditCards.length === 0 ? (
        <div className="rounded-[var(--radius-card)] bg-surface border border-surface-border py-16 flex flex-col items-center gap-3">
          <span className="material-symbols-rounded text-subtle" style={{ fontSize: "40px" }}>credit_card</span>
          <p className="text-sm text-muted">No credit cards yet</p>
          <a href="/accounts" className="text-sm text-primary hover:text-primary-hover transition-colors">
            Go to Accounts to create one →
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {creditCards.map((card) => (
            <CreditCardStatement key={card.id} card={card} />
          ))}
        </div>
      )}
    </div>
  );
}
