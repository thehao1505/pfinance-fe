"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_CATEGORIES } from "@/lib/graphql-operations";
import CreateCategoryModal from "@/components/categories/CreateCategoryModal";
import EditCategoryModal from "@/components/categories/EditCategoryModal";

interface Category {
  id: string;
  name: string;
  type: string;
  icon?: string;
}

export default function CategoriesPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [activeTab, setActiveTab] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const { data, loading } = useQuery<{ categories: Category[] }>(GET_CATEGORIES);

  const all = data?.categories ?? [];
  const filtered = all.filter((c) => c.type === activeTab);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Categories</h1>
          <p className="text-muted text-sm mt-0.5">Organise your transactions by category</p>
        </div>
        <button id="create-category-btn" onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover transition-colors shadow-sm">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Category
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg bg-surface border border-surface-border w-fit">
        {(["EXPENSE", "INCOME"] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              activeTab === tab
                ? tab === "EXPENSE"
                  ? "bg-expense-muted text-expense shadow-sm"
                  : "bg-income-muted text-income shadow-sm"
                : "text-muted hover:text-foreground"
            }`}>
            {tab === "EXPENSE" ? "Expense" : "Income"}
            <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded-full ${
              activeTab === tab ? "opacity-70" : "opacity-40"
            } bg-current bg-opacity-10`}>
              {all.filter((c) => c.type === tab).length}
            </span>
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-[90px] rounded-[var(--radius-card)] bg-surface border border-surface-border animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[var(--radius-card)] bg-surface border border-surface-border py-14 flex flex-col items-center gap-3">
          <span className="material-symbols-rounded text-subtle" style={{ fontSize: "36px" }}>category</span>
          <p className="text-sm text-muted">No {activeTab.toLowerCase()} categories yet</p>
          <button onClick={() => setShowCreate(true)}
            className="text-sm text-primary hover:text-primary-hover transition-colors">
            Create one →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {filtered.map((cat) => (
            <div key={cat.id}
              onClick={() => setEditingCategory(cat)}
              className={`group relative rounded-[var(--radius-card)] border p-4 flex flex-col items-start gap-2 hover:border-subtle transition-all cursor-pointer ${
                cat.type === "EXPENSE"
                  ? "bg-expense-muted/30 border-expense/20"
                  : "bg-income-muted/30 border-income/20"
              }`}>
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <div className="p-1 rounded bg-white/50 text-muted hover:text-primary">
                    <span className="material-symbols-rounded" style={{ fontSize: "14px" }}>edit</span>
                 </div>
              </div>

              <span
                className={`material-symbols-rounded ${cat.type === "EXPENSE" ? "text-expense" : "text-income"}`}
                style={{ fontSize: "22px", fontVariationSettings: "'FILL' 1" }}>
                {cat.icon ?? "category"}
              </span>
              <span className="text-sm font-medium truncate w-full pr-4">{cat.name}</span>
            </div>
          ))}
        </div>
      )}

      {showCreate && <CreateCategoryModal onClose={() => setShowCreate(false)} />}
      {editingCategory && (
        <EditCategoryModal
          category={editingCategory}
          onClose={() => setEditingCategory(null)}
        />
      )}
    </div>
  );
}
