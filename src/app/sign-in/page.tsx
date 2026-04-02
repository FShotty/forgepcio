"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { Suspense, useEffect, useState } from "react";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";
  const registered = searchParams.get("registered") === "1";
  const emailFromQuery = searchParams.get("email");

  const [email, setEmail] = useState("");

  useEffect(() => {
    if (emailFromQuery) setEmail(emailFromQuery);
  }, [emailFromQuery]);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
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
        setError("Invalid email or password.");
        return;
      }
      const safe =
        callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/";
      // Avoid `router.refresh()` here: combined with `push`/`replace` it can race React Flight
      // (Turbopack) and throw `enqueueModel` on null. A soft navigation picks up the new session cookie.
      router.replace(safe);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="forge-card relative z-[1] space-y-4 p-6 sm:p-8">
      <h1 className="text-xl font-semibold tracking-tight text-[var(--forge-text)]">Sign in</h1>
      <p className="text-sm text-[var(--forge-text-muted)]">
        Use your email and password. New here?{" "}
        <Link href="/register" className="font-medium text-[var(--forge-accent)] hover:underline">
          Create a forge account
        </Link>
        .
      </p>
      {registered && (
        <p className="rounded-lg border border-[var(--forge-accent)]/30 bg-[var(--forge-accent-soft)] px-3 py-2 text-sm text-[var(--forge-text)]">
          Account created — sign in below.
        </p>
      )}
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
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="forge-input"
          required
        />
      </label>
      {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
      <button type="submit" disabled={loading} className="forge-btn-primary w-full">
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export default function SignInPage() {
  return (
    <div className="forge-page">
      <main className="forge-safe-bottom relative mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10 sm:px-5 md:py-14">
        <Suspense
          fallback={
            <div className="forge-card relative z-[1] p-8 text-sm text-[var(--forge-text-muted)]">Loading…</div>
          }
        >
          <SignInForm />
        </Suspense>
        <p className="text-center text-sm text-[var(--forge-text-muted)]">
          <Link href="/" className="text-[var(--forge-accent)] hover:underline">
            ← Back home
          </Link>
        </p>
      </main>
    </div>
  );
}
