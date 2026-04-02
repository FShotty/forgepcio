"use client";

import Link from "next/link";
import { estimatePeakLoadWatts, getCompatibilityIssues } from "@/lib/compatibility";
import type { BuildSelection, SavedBuildRecord } from "@/lib/types";

interface PcBuilderBarProps {
  currentBuild: BuildSelection | null;
  builds: SavedBuildRecord[];
  selectedSavedId: string;
  onSelectSavedId: (id: string) => void;
}

export function PcBuilderBar({
  currentBuild,
  builds,
  selectedSavedId,
  onSelectSavedId,
}: PcBuilderBarProps) {
  const selectedSaved = builds.find((b) => b.id === selectedSavedId) ?? null;
  const issues = currentBuild ? getCompatibilityIssues(currentBuild) : [];
  const peakW = currentBuild ? estimatePeakLoadWatts(currentBuild) : null;

  return (
    <section className="rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface-soft)] px-4 py-3 sm:px-5 sm:py-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-base font-semibold tracking-tight text-[var(--forge-text)]">
            PC Builder
          </h1>

          <span className="hidden h-4 w-px bg-[var(--forge-border)] sm:block" />

          {peakW !== null ? (
            <>
              <span className="inline-flex items-center gap-1.5 font-mono text-sm text-[var(--forge-text)] sm:text-xs">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="shrink-0 text-[var(--forge-accent)]"
                  aria-hidden
                >
                  <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
                </svg>
                <span className="tabular-nums font-semibold">~{peakW}W</span>
              </span>

              {issues.length === 0 ? (
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-500 sm:text-xs">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="shrink-0"
                    aria-hidden
                  >
                    <path d="M9 12.5l2.5 2.5L16 9" />
                    <circle cx="12" cy="12" r="9" strokeWidth="2" />
                  </svg>
                  Compatible
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-500 sm:text-xs">
                  <span aria-hidden>⚠</span>
                  {issues.length} issue{issues.length === 1 ? "" : "s"}
                </span>
              )}
            </>
          ) : (
            <span className="text-sm text-[var(--forge-text-muted)] sm:text-xs">Select parts to see stats</span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
          <select
            value={selectedSavedId}
            onChange={(e) => onSelectSavedId(e.target.value)}
            className="forge-input h-11 w-full min-w-0 py-2 text-base sm:h-9 sm:max-w-[320px] sm:min-w-[200px] sm:w-auto sm:text-sm"
          >
            <option value="">Saved builds</option>
            {builds.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} · ${b.totalPrice}
              </option>
            ))}
          </select>
          {selectedSaved && (
            <Link
              href={`/builds/${selectedSaved.id}`}
              className="inline-flex min-h-11 items-center justify-center text-sm font-medium text-[var(--forge-accent)] hover:underline sm:min-h-0 sm:justify-start sm:text-xs"
            >
              Open →
            </Link>
          )}
        </div>
      </div>

      {issues.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-amber-500/80 sm:mt-1.5">
          {issues.map((msg) => (
            <li key={msg} className="before:mr-1 before:content-['•']">
              {msg}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
