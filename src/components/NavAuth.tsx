"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export function NavAuth() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <span className="text-xs text-[var(--forge-text-muted)]">…</span>;
  }

  if (!session?.user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/account"
          className="hidden rounded-md px-3 py-2 text-sm font-medium text-[var(--forge-text-muted)] transition hover:text-[var(--forge-text)] sm:inline-block"
          title="Guest mode — optional account"
        >
          Guest
        </Link>
        <Link
          href="/sign-in"
          className="rounded-md px-3 py-2.5 text-sm font-medium text-[var(--forge-text-muted)] transition hover:text-[var(--forge-text)] sm:py-2"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="rounded-md bg-[var(--forge-accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 dark:text-[#0f172a] sm:py-2"
        >
          Join
        </Link>
      </div>
    );
  }

  const tag = session.user.forgeTag
    ? `@${session.user.forgeTag}`
    : session.user.email?.split("@")[0] ?? "You";

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/account"
        className="max-w-[180px] truncate rounded-md px-3 py-2.5 text-sm font-medium text-[var(--forge-text-muted)] transition hover:text-[var(--forge-text)] sm:py-2"
        title={session.user.email ?? ""}
      >
        {tag}
      </Link>
      <button
        type="button"
        onClick={() => void signOut({ callbackUrl: "/" })}
        className="rounded-md px-3 py-2.5 text-sm font-medium text-[var(--forge-text-muted)] transition hover:text-[var(--forge-text)] sm:py-2"
      >
        Sign out
      </button>
    </div>
  );
}
