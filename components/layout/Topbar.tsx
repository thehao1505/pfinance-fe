"use client";

import { useAuth } from "@/hooks/useAuth";

export default function Topbar() {
  const { user } = useAuth();

  return (
    <header className="h-16 border-b border-surface-border bg-surface/60 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-20">
      {/* Page title — will be set via context or props later */}
      <div />

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Notification bell (placeholder) */}
        <button
          className="p-2 rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
          id="topbar-notifications-btn"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
          </svg>
        </button>

        {/* User avatar */}
        <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center">
          <span className="text-xs font-semibold text-primary">
            {user?.name?.charAt(0).toUpperCase() ?? "U"}
          </span>
        </div>
      </div>
    </header>
  );
}
