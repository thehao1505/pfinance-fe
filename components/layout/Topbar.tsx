"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import ProfileModal from "./ProfileModal";

export default function Topbar() {
  const { user } = useAuth();
  const [showProfile, setShowProfile] = useState(false);

  return (
    <>
      <header className="h-16 border-b border-surface-border bg-surface/60 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-20 shadow-sm">
        {/* Page title — will be set via context or props later */}
        <div />

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Notification bell (placeholder) */}
          <button
            className="p-2 rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
            id="topbar-notifications-btn"
          >
            <svg className="w-5 h-5 transition-transform group-hover:scale-110" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
            </svg>
          </button>

          {/* User avatar */}
          <button
            onClick={() => setShowProfile(true)}
            id="topbar-profile-btn"
            className="group relative flex items-center gap-2 p-1 pl-3 pr-1 rounded-full bg-surface-hover hover:bg-surface-hover/80 border border-surface-border transition-all hover:shadow-md"
          >
            <span className="text-xs font-semibold text-muted pr-1">{user?.name}</span>
            <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center border border-primary/20 shadow-inner group-hover:border-primary/40 transition-colors">
              <span className="text-[10px] font-bold text-primary">
                {user?.name?.charAt(0).toUpperCase() ?? "U"}
              </span>
            </div>
          </button>
        </div>
      </header>

      {showProfile && user && (
        <ProfileModal
          user={user as any}
          onClose={() => setShowProfile(false)}
        />
      )}
    </>
  );
}
