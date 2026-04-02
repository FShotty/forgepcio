"use client";

import { useId } from "react";
import type { ResellerTotals } from "@/lib/types";

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

/** Stacked horizontal bar: parts vs extras vs profit (if sold). */
export function ResellerProjectProfitViz({ totals }: { totals: ResellerTotals }) {
  const gradId = useId().replace(/:/g, "");
  const { partsCost, extrasTotal, invested, salePrice, profit, marginPercent } = totals;
  const max = Math.max(invested, salePrice ?? 0, 1);
  const partsW = (partsCost / max) * 100;
  const extrasW = (extrasTotal / max) * 100;
  const saleW = salePrice != null ? (salePrice / max) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="forge-card p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--forge-text-muted)]">Money flow</h3>
        <div className="mt-3 space-y-2">
          <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--forge-surface-soft)] flex">
            <div
              className="h-full bg-sky-500/80 dark:bg-sky-400/80 transition-all"
              style={{ width: `${partsW}%` }}
              title={`Parts ${fmt(partsCost)}`}
            />
            <div
              className="h-full bg-amber-500/80 dark:bg-amber-400/80 transition-all"
              style={{ width: `${extrasW}%` }}
              title={`Extras ${fmt(extrasTotal)}`}
            />
          </div>
          {salePrice != null ? (
            <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--forge-surface-soft)]">
              <div
                className="h-full rounded-full bg-emerald-500/90 dark:bg-emerald-400/90 transition-all"
                style={{ width: `${saleW}%` }}
                title={`Sold for ${fmt(salePrice)}`}
              />
            </div>
          ) : null}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--forge-text-muted)]">
          <li className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-500" /> Parts {fmt(partsCost)}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> Extras {fmt(extrasTotal)}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="font-medium text-[var(--forge-text)]">In</span> {fmt(invested)}
          </li>
          {salePrice != null ? (
            <li className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Sale {fmt(salePrice)}
            </li>
          ) : null}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <div className="relative h-28 w-28 shrink-0">
          <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
            <path
              className="text-[var(--forge-surface-soft)]"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
            />
            {marginPercent != null && salePrice != null && salePrice > 0 ? (
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke={`url(#${gradId})`}
                strokeDasharray={`${Math.min(100, Math.max(0, marginPercent))}, 100`}
                strokeLinecap="round"
                strokeWidth="3.2"
              />
            ) : null}
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--forge-accent)" />
                <stop offset="100%" stopColor="var(--forge-purple)" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-medium uppercase tracking-wide text-[var(--forge-text-muted)]">Margin</span>
            <span className="text-lg font-bold tabular-nums text-[var(--forge-text)]">
              {marginPercent != null ? `${marginPercent.toFixed(0)}%` : "—"}
            </span>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-1 text-sm">
          <p className="text-[var(--forge-text-muted)]">
            Catalog reference total: <span className="font-medium text-[var(--forge-text)]">{fmt(totals.catalogTotal)}</span>
          </p>
          {profit != null ? (
            <p
              className={`text-lg font-semibold tabular-nums ${
                profit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"
              }`}
            >
              Net {profit >= 0 ? "profit" : "loss"}: {fmt(profit)}
            </p>
          ) : (
            <p className="text-[var(--forge-text-muted)]">Enter a sale price to see profit and margin.</p>
          )}
        </div>
      </div>
    </div>
  );
}
