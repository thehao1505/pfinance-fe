import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 px-6">
      {/* Logo / Brand */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-2">
          <svg
            className="w-7 h-7 text-primary"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 18.75a60.07 60.07 0 0 1 15.797-2.101c.727-.198 1.453-.406 2.203-.62M2.25 18.75V7.5m0 11.25a60.07 60.07 0 0 0 15.797-2.101m0 0V5.625m0 11.024c.75-.214 1.476-.428 2.203-.62m0 0V4.5m0 11.505a60.092 60.092 0 0 0-15.797 2.101M6.75 12l3-3 2.25 2.25L15 8.25"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">PFinance</h1>
        <p className="text-muted text-sm max-w-xs mx-auto">
          Minimal personal finance tracking. Income, expenses, and everything in between.
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Link
          href="/login"
          className="px-5 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] bg-primary text-white hover:bg-primary-hover transition-colors"
        >
          Sign In
        </Link>
        <Link
          href="/register"
          className="px-5 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] border border-surface-border text-muted hover:text-foreground hover:border-subtle transition-colors"
        >
          Create Account
        </Link>
      </div>
    </main>
  );
}
