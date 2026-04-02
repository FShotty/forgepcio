"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="forge-page flex min-h-[50vh] flex-col items-center justify-center gap-4 px-5 py-16">
      <h1 className="text-lg font-semibold text-[var(--forge-text)]">Something went wrong</h1>
      <p className="max-w-md text-center text-sm text-[var(--forge-text-muted)]">{error.message}</p>
      <button type="button" onClick={() => reset()} className="forge-btn-primary w-auto px-6">
        Try again
      </button>
    </div>
  );
}
