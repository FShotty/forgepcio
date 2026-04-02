"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forgeTag, setForgeTag] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        credentials: "same-origin",
        body: JSON.stringify({
          email: email.trim(),
          password,
          forgeTag: forgeTag.trim().toLowerCase(),
          name: name.trim(),
        }),
      });
      const text = await res.text();
      let json: { ok?: boolean; error?: string } = {};
      try {
        json = text ? (JSON.parse(text) as { ok?: boolean; error?: string }) : {};
      } catch {
        setError(
          text.trim().slice(0, 180) ||
            "The server returned a non-JSON response (often a crash or HTML error page). If you just cloned the repo, run: npx prisma db push",
        );
        return;
      }
      if (!res.ok || json.ok !== true || json.error) {
        setError(json.error ?? `Registration failed (${res.status}).`);
        return;
      }

      await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });
      let session = await getSession();
      if (!session?.user) {
        await new Promise((r) => setTimeout(r, 200));
        session = await getSession();
      }
      if (!session?.user) {
        router.push(
          `/sign-in?registered=1&email=${encodeURIComponent(email.trim().toLowerCase())}`,
        );
        return;
      }
      router.replace("/");
    } catch {
      setError("Network error — check that the dev server is running and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="forge-page">
      <main className="forge-safe-bottom relative mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10 sm:px-5 md:py-14">
        <form onSubmit={onSubmit} className="forge-card relative z-[1] space-y-4 p-6 sm:p-8">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--forge-text)]">Join the forge</h1>
          <p className="text-sm text-[var(--forge-text-muted)]">
            Pick a unique <strong className="font-medium text-[var(--forge-text)]">@forge tag</strong> — your
            public handle on threads and in the app. Already have an account?{" "}
            <Link href="/sign-in" className="font-medium text-[var(--forge-accent)] hover:underline">
              Sign in
            </Link>
            .
          </p>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--forge-text-muted)]">Forge tag</span>
            <div className="flex items-center gap-0 overflow-hidden rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface)] focus-within:ring-2 focus-within:ring-[var(--forge-focus)]">
              <span className="shrink-0 border-r border-[var(--forge-border)] bg-[var(--forge-surface-soft)] px-3 py-2.5 text-sm text-[var(--forge-text-muted)]">
                @
              </span>
              <input
                type="text"
                autoComplete="username"
                placeholder="your_handle"
                value={forgeTag}
                onChange={(e) => setForgeTag(e.target.value.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 24))}
                className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2.5 text-sm text-[var(--forge-text)] outline-none"
                required
                minLength={3}
                maxLength={24}
                pattern="[a-zA-Z0-9_]{3,24}"
              />
            </div>
            <span className="text-[11px] text-[var(--forge-text-muted)]">
              3–24 chars: letters, numbers, underscores. Lowercased on save.
            </span>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--forge-text-muted)]">Display name</span>
            <input
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="forge-input"
              required
              maxLength={60}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--forge-text-muted)]">Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="forge-input"
              required
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--forge-text-muted)]">Password</span>
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="forge-input"
              required
              minLength={8}
              maxLength={128}
            />
            <span className="text-[11px] text-[var(--forge-text-muted)]">At least 8 characters.</span>
          </label>
          {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
          <button type="submit" disabled={loading} className="forge-btn-primary w-full">
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>
        <p className="text-center text-sm text-[var(--forge-text-muted)]">
          <Link href="/" className="text-[var(--forge-accent)] hover:underline">
            ← Back home
          </Link>
        </p>
      </main>
    </div>
  );
}
