"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { CREATE_CATEGORY, GET_CATEGORIES } from "@/lib/graphql-operations";

const POPULAR_ICONS: { icon: string; label: string }[] = [
  { icon: "restaurant", label: "Food" },
  { icon: "directions_car", label: "Transport" },
  { icon: "shopping_bag", label: "Shopping" },
  { icon: "local_hospital", label: "Health" },
  { icon: "home", label: "Home" },
  { icon: "school", label: "Education" },
  { icon: "movie", label: "Entertainment" },
  { icon: "phone_iphone", label: "Phone" },
  { icon: "fitness_center", label: "Fitness" },
  { icon: "flight", label: "Travel" },
  { icon: "savings", label: "Savings" },
  { icon: "work", label: "Salary" },
  { icon: "attach_money", label: "Freelance" },
  { icon: "card_giftcard", label: "Gift" },
  { icon: "more_horiz", label: "Other" },
];

export default function CreateCategoryModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [type, setType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [icon, setIcon] = useState("more_horiz");
  const [error, setError] = useState("");

  const [createCategory, { loading }] = useMutation(CREATE_CATEGORY, {
    refetchQueries: [GET_CATEGORIES],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await createCategory({ variables: { input: { name, type, icon } } });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create category");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface rounded-[var(--radius-card)] border border-surface-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-sm font-semibold">New Category</h2>
          <button onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="px-3 py-2.5 rounded-[var(--radius-input)] bg-expense-muted text-expense text-sm">{error}</div>
          )}

          {/* Type toggle */}
          <div className="flex gap-2">
            {(["EXPENSE", "INCOME"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setType(t)}
                className={`flex-1 py-2 text-sm font-medium rounded-[var(--radius-btn)] border transition-colors ${
                  type === t
                    ? t === "EXPENSE"
                      ? "border-expense/40 bg-expense-muted text-expense"
                      : "border-income/40 bg-income-muted text-income"
                    : "border-surface-border text-muted hover:text-foreground"
                }`}>
                {t === "EXPENSE" ? "Expense" : "Income"}
              </button>
            ))}
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <label htmlFor="cat-name" className="text-xs font-medium text-muted">Category Name</label>
            <input id="cat-name" type="text" required value={name}
              onChange={(e) => setName(e.target.value)} placeholder="e.g. Food & Drinks"
              className="w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground placeholder:text-subtle focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-colors" />
          </div>

          {/* Icon picker */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted">Icon</label>
            <div className="grid grid-cols-5 gap-2">
              {POPULAR_ICONS.map((item) => (
                <button key={item.icon} type="button" onClick={() => setIcon(item.icon)}
                  title={item.label}
                  className={`flex flex-col items-center gap-1 py-2.5 rounded-[var(--radius-btn)] border text-xs transition-colors ${
                    icon === item.icon
                      ? "border-primary/50 bg-primary/10 text-primary"
                      : "border-surface-border text-muted hover:text-foreground hover:border-subtle"
                  }`}>
                  <span className="material-symbols-rounded" style={{ fontSize: "20px", fontVariationSettings: "'FILL' 1" }}>
                    {item.icon}
                  </span>
                  <span className="text-[10px] truncate w-full text-center">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} id="create-category-submit"
            className="w-full py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors">
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating…
              </span>
            ) : "Create Category"}
          </button>
        </form>
      </div>
    </div>
  );
}
