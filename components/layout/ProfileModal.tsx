"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { UPDATE_PROFILE, ME_QUERY } from "@/lib/graphql-operations";

interface User {
  id: string;
  name: string;
  email: string;
}

export default function ProfileModal({
  user,
  onClose,
}: {
  user: User;
  onClose: () => void;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [error, setError] = useState("");

  const [updateProfile, { loading }] = useMutation(UPDATE_PROFILE, {
    refetchQueries: [{ query: ME_QUERY }],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await updateProfile({
        variables: {
          input: { name, email },
        },
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update profile");
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-md bg-surface rounded-[var(--radius-card)] border border-surface-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          <h2 className="text-sm font-semibold">User Profile</h2>
          <button onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-surface-hover transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex flex-col items-center gap-3 py-2">
            <div className="w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center border-2 border-primary/20 shadow-inner">
              <span className="text-2xl font-bold text-primary">
                {name.charAt(0).toUpperCase()}
              </span>
            </div>
            <p className="text-[10px] text-subtle font-mono uppercase tracking-widest">User ID: {user.id.slice(-8)}</p>
          </div>

          {error && (
            <div className="px-3 py-2.5 rounded-[var(--radius-input)] bg-expense-muted text-expense text-sm">{error}</div>
          )}

          {/* Name */}
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="text-xs font-medium text-muted">Full Name</label>
            <input id="profile-name" type="text" required value={name}
              onChange={(e) => setName(e.target.value)} placeholder="Enter your name"
              className="w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground placeholder:text-subtle focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-colors" />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label htmlFor="profile-email" className="text-xs font-medium text-muted">Email Address</label>
            <input id="profile-email" type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com"
              className="w-full px-3 py-2.5 text-sm rounded-[var(--radius-input)] bg-background border border-surface-border text-foreground placeholder:text-subtle focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-colors" />
          </div>

          <div className="pt-2">
            <button type="submit" disabled={loading} id="profile-update-submit"
              className="w-full py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-all shadow-md active:scale-[0.98]">
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Updating...
                </span>
              ) : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
