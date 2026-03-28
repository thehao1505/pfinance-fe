"use client";

import { useQuery } from "@apollo/client/react";
import { GET_CREDIT_CARD_STATEMENT } from "@/lib/graphql-operations";
import { useState } from "react";
import PayCreditCardModal from "@/components/credit-cards/PayCreditCardModal";

function formatVND(amount: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function getPeriod() {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

interface CreditCardStatementProps {
  card: {
    id: string;
    name: string;
    balance: number;
    creditLimit?: number;
    billingDate?: number;
    dueDate?: number;
  };
}

interface StatementData {
  outstandingBalance: number;
  totalSpent: number;
  totalPaid: number;
  minimumPayment: number;
  statementDate: string;
  dueDate: string;
}

export default function CreditCardStatement({ card }: CreditCardStatementProps) {
  const [showPayModal, setShowPayModal] = useState(false);
  const { month, year } = getPeriod();

  const { data, loading, error } = useQuery<{ creditCardStatement: StatementData }>(
    GET_CREDIT_CARD_STATEMENT,
    {
      variables: { accountId: card.id, month, year },
      fetchPolicy: "cache-and-network"
    }
  );

  const statement = data?.creditCardStatement;
  
  const usedPercent = card.creditLimit
      ? Math.min(100, (Number(card.balance) / Number(card.creditLimit)) * -100)
      : 0;
  
  const availablePercent = Math.max(0, 100 - usedPercent);

  return (
    <div className="rounded-[var(--radius-card)] bg-surface border border-surface-border overflow-hidden">
      {/* Card Header */}
      <div className="p-5 border-b border-surface-border bg-gradient-to-br from-surface to-expense-muted/10">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center border border-surface-border shadow-sm">
              <span className="material-symbols-rounded text-expense" style={{fontVariationSettings: "'FILL' 1"}}>credit_card</span>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{card.name}</h3>
              <p className="text-xs text-subtle mt-0.5">
                Current Debt: <span className="text-expense font-medium">{formatVND(-1 *Number(card.balance))}</span>
              </p>
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        {card.creditLimit && (
          <div className="mt-5 space-y-1.5 ">
            <div className="flex justify-between text-xs font-medium text-subtle">
               <span>Used {usedPercent.toFixed(0)}%</span>
               <span>Limit {formatVND(Number(card.creditLimit))}</span>
            </div>
            <div className="h-2 bg-surface-hover rounded-full overflow-hidden">
               <div
                  className={`h-full rounded-full transition-all ${usedPercent > 80 ? "bg-expense" : "bg-primary"}`}
                  style={{ width: `${availablePercent}%` }}
               />
            </div>
          </div>
        )}
      </div>

      {/* Monthly Statement Info */}
      <div className="p-5 space-y-4">
        <h4 className="text-sm font-semibold">Statement · {month}/{year}</h4>
        
        {loading ? (
          <div className="space-y-3">
            <div className="h-4 bg-surface-hover rounded animate-pulse" />
            <div className="h-4 w-3/4 bg-surface-hover rounded animate-pulse" />
          </div>
        ) : error ? (
           <p className="text-sm text-expense">Could not load statement data</p>
        ) : statement ? (
           <div className="grid grid-cols-2 gap-4 text-sm">
             <div className="space-y-1">
               <p className="text-xs text-muted">Statement Balance</p>
               <p className="font-medium">{formatVND(statement.outstandingBalance)}</p>
             </div>
             <div className="space-y-1">
               <p className="text-xs text-muted">Minimum Payment</p>
               <p className="font-medium text-primary">{formatVND(statement.minimumPayment)}</p>
             </div>
             <div className="space-y-1">
                <p className="text-xs text-muted">Statement Date</p>
                <p className="font-medium">{formatDate(statement.statementDate)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted">Due Date</p>
                <p className="font-medium text-expense">{formatDate(statement.dueDate)}</p>
              </div>
           </div>
        ) : (
          <p className="text-sm text-subtle">No statement data available.</p>
        )}
      </div>

      {/* Action footer */}
      <div className="p-4 border-t border-surface-border bg-surface-hover/30">
        <button
          onClick={() => setShowPayModal(true)}
          className="w-full py-2 text-sm font-medium rounded-[var(--radius-btn)] border border-surface-border bg-surface hover:bg-surface-hover shadow-sm transition-colors"
        >
          Pay Credit Card
        </button>
      </div>

      {showPayModal && (
        <PayCreditCardModal
          card={card}
          suggestedAmount={statement?.outstandingBalance || Number(card.balance)}
          onClose={() => setShowPayModal(false)}
        />
      )}
    </div>
  );
}
