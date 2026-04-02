"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ResellerMoneyOverview } from "@/components/reseller/ResellerMoneyOverview";
import type { ResellerProjectRow, ResellerStats } from "@/lib/types";

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export default function BuilderModePage() {
  const [projects, setProjects] = useState<ResellerProjectRow[]>([]);
  const [stats, setStats] = useState<ResellerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [pr, st] = await Promise.all([
        fetch("/api/builder-mode/projects"),
        fetch("/api/builder-mode/stats"),
      ]);
      const pj = (await pr.json()) as { data?: ResellerProjectRow[]; error?: string };
      const sg = (await st.json()) as { data?: ResellerStats; error?: string };
      if (!pr.ok) throw new Error(pj.error ?? "Failed to load projects");
      if (!st.ok) throw new Error(sg.error ?? "Failed to load stats");
      setProjects(pj.data ?? []);
      setStats(sg.data ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
      setProjects([]);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="forge-page">
      <main className="forge-safe-bottom mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-5 md:px-10 md:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--forge-text)]">Builder mode</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--forge-text-muted)]">
              For people who assemble and resell PCs: log what you actually paid per part, add extras (thermal paste,
              shipping), record the sale, and watch profit and margins over time.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <Link href="/builder" className="forge-btn-secondary inline-flex min-h-11 items-center justify-center px-4 text-sm font-medium">
              Open PC Builder
            </Link>
            <p className="text-center text-xs text-[var(--forge-text-muted)] sm:text-right">
              On PC Builder, use <span className="font-medium text-[var(--forge-text)]">Track in Builder mode</span> under{" "}
              <span className="font-medium text-[var(--forge-text)]">Custom build</span> (next to your parts list).
            </p>
          </div>
        </div>

        {error ? (
          <div className="rounded-lg border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-200">
            {error}
          </div>
        ) : null}

        <ResellerMoneyOverview stats={loading ? null : stats} />

        <section>
          <h2 className="text-sm font-semibold text-[var(--forge-text)]">Collection</h2>
          <p className="mt-1 text-xs text-[var(--forge-text-muted)]">Every tracked build — sold or in progress.</p>
          {loading ? (
            <p className="mt-4 text-sm text-[var(--forge-text-muted)]">Loading…</p>
          ) : projects.length === 0 ? (
            <div className="forge-card mt-4 p-8 text-center text-sm text-[var(--forge-text-muted)]">
              No projects yet. From the{" "}
              <Link href="/builder" className="font-medium text-[var(--forge-accent)] hover:underline">
                PC Builder
              </Link>
              , generate a build and tap <strong className="text-[var(--forge-text)]">Track in Builder mode</strong>.
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {projects.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/builder-mode/${p.id}`}
                    className="forge-card flex flex-col gap-3 p-4 transition hover:border-[var(--forge-accent)] sm:flex-row sm:items-center sm:justify-between"
                  >
                    {p.images[0] ? (
                      <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-lg border border-[var(--forge-border)] sm:h-16 sm:w-28">
                        <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                      </div>
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[var(--forge-text)]">{p.name}</p>
                      <p className="mt-0.5 text-xs text-[var(--forge-text-muted)]">
                        Updated {new Date(p.updatedAt).toLocaleDateString()}
                        {p.salePrice != null ? (
                          <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
                            Sold
                          </span>
                        ) : (
                          <span className="ml-2 rounded-full bg-[var(--forge-accent-soft)] px-2 py-0.5 text-[var(--forge-accent)]">
                            In progress
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm tabular-nums sm:text-right">
                      <div>
                        <span className="text-[10px] uppercase tracking-wide text-[var(--forge-text-muted)]">In</span>
                        <p className="font-medium text-[var(--forge-text)]">{fmt(p.totals.invested)}</p>
                      </div>
                      {p.salePrice != null ? (
                        <>
                          <div>
                            <span className="text-[10px] uppercase tracking-wide text-[var(--forge-text-muted)]">Sale</span>
                            <p className="font-medium text-[var(--forge-text)]">{fmt(p.salePrice)}</p>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase tracking-wide text-[var(--forge-text-muted)]">Profit</span>
                            <p
                              className={`font-semibold ${
                                (p.totals.profit ?? 0) >= 0
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-red-500"
                              }`}
                            >
                              {p.totals.profit != null ? fmt(p.totals.profit) : "—"}
                            </p>
                          </div>
                        </>
                      ) : null}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
