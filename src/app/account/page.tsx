"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function AccountPage() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="forge-page">
        <main className="forge-safe-bottom mx-auto max-w-lg px-4 py-10 text-[var(--forge-text-muted)]">
          Loading…
        </main>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="forge-page">
        <main className="forge-safe-bottom mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-10 sm:px-5 md:py-14">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--forge-text)]">Guest mode</h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--forge-text-muted)]">
              You can use the PC builder, Builder mode, community threads, and saved builds without signing in. Guest
              saves and reseller projects live in a shared pool (not private). Sign in anytime for your own{" "}
              <span className="font-mono text-[var(--forge-text)]">@forge tag</span> and private lists.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/sign-in" className="forge-btn-primary inline-flex items-center justify-center px-4 py-2">
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface)] px-4 py-2 text-sm font-medium text-[var(--forge-text)] transition hover:bg-[var(--forge-surface-soft)]"
            >
              Create account
            </Link>
            <Link
              href="/builder"
              className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-[var(--forge-text-muted)] transition hover:bg-[var(--forge-surface-soft)] hover:text-[var(--forge-text)]"
            >
              PC Builder
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const { email, name, forgeTag } = session.user;

  return (
    <div className="forge-page">
      <main className="forge-safe-bottom mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-10 sm:px-5 md:py-14">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--forge-text)]">Your account</h1>
          <p className="mt-2 text-sm text-[var(--forge-text-muted)]">
            Signed in as <span className="font-mono text-[var(--forge-text)]">@{forgeTag}</span>
          </p>
        </div>

        <div className="forge-card space-y-4 p-6">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-[var(--forge-text-muted)]">
                Forge tag
              </dt>
              <dd className="mt-1 font-mono text-[var(--forge-text)]">@{forgeTag}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-[var(--forge-text-muted)]">
                Display name
              </dt>
              <dd className="mt-1 text-[var(--forge-text)]">{name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-[var(--forge-text-muted)]">Email</dt>
              <dd className="mt-1 text-[var(--forge-text)]">{email ?? "—"}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/builder-mode" className="forge-btn-primary inline-flex items-center justify-center px-4 py-2">
            Builder mode
          </Link>
          <Link
            href="/community"
            className="inline-flex items-center justify-center rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface)] px-4 py-2 text-sm font-medium text-[var(--forge-text)] transition hover:bg-[var(--forge-surface-soft)]"
          >
            Community
          </Link>
          <button
            type="button"
            onClick={() => void signOut({ callbackUrl: "/" })}
            className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-[var(--forge-text-muted)] transition hover:bg-[var(--forge-surface-soft)] hover:text-[var(--forge-text)]"
          >
            Sign out
          </button>
        </div>
      </main>
    </div>
  );
}
