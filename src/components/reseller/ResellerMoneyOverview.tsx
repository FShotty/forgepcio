"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { ResellerSalePoint, ResellerStats } from "@/lib/types";

type Range = "1w" | "1m" | "3m" | "6m" | "1y" | "all";

const RANGES: { key: Range; label: string }[] = [
  { key: "1w", label: "1W" },
  { key: "1m", label: "1M" },
  { key: "3m", label: "3M" },
  { key: "6m", label: "6M" },
  { key: "1y", label: "1Y" },
  { key: "all", label: "All" },
];

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

/* ── date helpers ─────────────────────────────────────────────── */

function utc(y: number, m: number, d = 1): Date {
  return new Date(Date.UTC(y, m, d));
}

function today(): Date {
  const n = new Date();
  return utc(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate());
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setUTCDate(r.getUTCDate() + n);
  return r;
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function monthKey(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function isoWeekStart(d: Date): Date {
  const copy = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = (copy.getUTCDay() + 6) % 7; // 0=Mon
  copy.setUTCDate(copy.getUTCDate() - dow);
  return copy;
}

/* ── bucket types ─────────────────────────────────────────────── */

interface Bucket {
  key: string;
  label: string;
  profit: number;
  revenue: number;
  cost: number;
}

/* ── sales lookup (date string → aggregated values) ───────────── */

function indexSales(sales: ResellerSalePoint[]): Map<string, ResellerSalePoint> {
  const m = new Map<string, ResellerSalePoint>();
  for (const s of sales) {
    const cur = m.get(s.date);
    if (cur) {
      cur.profit += s.profit;
      cur.revenue += s.revenue;
      cur.cost += s.cost;
    } else {
      m.set(s.date, { ...s });
    }
  }
  return m;
}

/* ── bucket builders (always produce all slots) ───────────────── */

const wdFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });
const mdFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const mFmt = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const myFmt = new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });

function makeDayBuckets(sales: ResellerSalePoint[], days: number): Bucket[] {
  const t = today();
  const start = addDays(t, -(days - 1));
  const idx = indexSales(sales);

  const buckets: Bucket[] = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(start, i);
    const k = dayKey(d);
    const s = idx.get(k);
    buckets.push({
      key: k,
      label: days <= 7 ? wdFmt.format(d) : mdFmt.format(d),
      profit: s?.profit ?? 0,
      revenue: s?.revenue ?? 0,
      cost: s?.cost ?? 0,
    });
  }
  return buckets;
}

function makeWeekBuckets(sales: ResellerSalePoint[], weeks: number): Bucket[] {
  const t = today();
  const thisWeekStart = isoWeekStart(t);
  const start = addDays(thisWeekStart, -(weeks - 1) * 7);

  const idx = indexSales(sales);

  const buckets: Bucket[] = [];
  for (let w = 0; w < weeks; w++) {
    const wStart = addDays(start, w * 7);
    const wEnd = addDays(wStart, 6);
    const k = dayKey(wStart);

    let profit = 0,
      revenue = 0,
      cost = 0;
    for (let d = new Date(wStart); d <= wEnd; d = addDays(d, 1)) {
      const s = idx.get(dayKey(d));
      if (s) {
        profit += s.profit;
        revenue += s.revenue;
        cost += s.cost;
      }
    }
    buckets.push({
      key: k,
      label: mdFmt.format(wStart),
      profit,
      revenue,
      cost,
    });
  }
  return buckets;
}

function makeMonthBuckets(sales: ResellerSalePoint[], months: number): Bucket[] {
  const t = today();
  const startMonth = utc(t.getUTCFullYear(), t.getUTCMonth() - (months - 1), 1);

  const idx = indexSales(sales);

  const buckets: Bucket[] = [];
  for (let i = 0; i < months; i++) {
    const d = utc(startMonth.getUTCFullYear(), startMonth.getUTCMonth() + i, 1);
    const nextMonth = utc(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
    const mk = monthKey(d);

    let profit = 0,
      revenue = 0,
      cost = 0;
    for (const [date, s] of idx) {
      if (date >= mk && date < monthKey(nextMonth)) {
        profit += s.profit;
        revenue += s.revenue;
        cost += s.cost;
      }
    }
    buckets.push({
      key: mk,
      label: months <= 6 ? mFmt.format(d) : myFmt.format(d),
      profit,
      revenue,
      cost,
    });
  }
  return buckets;
}

function makeYearBuckets(sales: ResellerSalePoint[]): Bucket[] {
  const year = new Date().getUTCFullYear();
  const idx = indexSales(sales);

  const buckets: Bucket[] = [];
  for (let m = 0; m < 12; m++) {
    const d = utc(year, m, 1);
    const nextMonth = utc(year, m + 1, 1);
    const mk = monthKey(d);

    let profit = 0,
      revenue = 0,
      cost = 0;
    for (const [date, s] of idx) {
      if (date >= mk && date < monthKey(nextMonth)) {
        profit += s.profit;
        revenue += s.revenue;
        cost += s.cost;
      }
    }
    buckets.push({
      key: mk,
      label: mFmt.format(d),
      profit,
      revenue,
      cost,
    });
  }
  return buckets;
}

function makeAllBuckets(sales: ResellerSalePoint[]): Bucket[] {
  if (sales.length === 0) return makeMonthBuckets([], 3);

  const earliest = new Date(sales[0].date + "T00:00:00Z");
  const t = today();
  const startMonth = utc(earliest.getUTCFullYear(), earliest.getUTCMonth(), 1);
  const endMonth = utc(t.getUTCFullYear(), t.getUTCMonth(), 1);

  let months = 0;
  const cursor = new Date(startMonth);
  while (cursor <= endMonth) {
    months++;
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  const idx = indexSales(sales);

  const buckets: Bucket[] = [];
  for (let i = 0; i < months; i++) {
    const d = utc(startMonth.getUTCFullYear(), startMonth.getUTCMonth() + i, 1);
    const nextMonth = utc(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
    const mk = monthKey(d);

    let profit = 0,
      revenue = 0,
      cost = 0;
    for (const [date, s] of idx) {
      if (date >= mk && date < monthKey(nextMonth)) {
        profit += s.profit;
        revenue += s.revenue;
        cost += s.cost;
      }
    }
    buckets.push({
      key: mk,
      label: months > 6 ? myFmt.format(d) : mFmt.format(d),
      profit,
      revenue,
      cost,
    });
  }
  return buckets.length > 0 ? buckets : makeMonthBuckets([], 3);
}

function buildBuckets(sales: ResellerSalePoint[], range: Range): Bucket[] {
  switch (range) {
    case "1w":
      return makeDayBuckets(sales, 7);
    case "1m":
      return makeWeekBuckets(sales, 4);
    case "3m":
      return makeMonthBuckets(sales, 3);
    case "6m":
      return makeMonthBuckets(sales, 6);
    case "1y":
      return makeYearBuckets(sales);
    case "all":
      return makeAllBuckets(sales);
  }
}

/* ── tooltip ──────────────────────────────────────────────────── */

interface TooltipData {
  label: string;
  profit: number;
  revenue: number;
  cost: number;
  x: number;
  y: number;
}

function Tooltip({ data }: { data: TooltipData }) {
  return (
    <div
      className="pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-full rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface)] px-3 py-2 text-left shadow-lg"
      style={{ left: data.x, top: data.y - 8 }}
    >
      <p className="whitespace-nowrap text-[11px] font-semibold text-[var(--forge-text)]">{data.label}</p>
      <div className="mt-1 space-y-0.5 text-[11px] tabular-nums">
        <p>
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--forge-accent)]" />{" "}
          <span className="text-[var(--forge-text-muted)]">Profit</span>{" "}
          <span className={`font-medium ${data.profit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
            {fmt(data.profit)}
          </span>
        </p>
        <p>
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--forge-border)]" />{" "}
          <span className="text-[var(--forge-text-muted)]">Revenue</span>{" "}
          <span className="font-medium text-[var(--forge-text)]">{fmt(data.revenue)}</span>
        </p>
        {data.cost > 0 && (
          <p>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500" />{" "}
            <span className="text-[var(--forge-text-muted)]">Cost</span>{" "}
            <span className="font-medium text-[var(--forge-text)]">{fmt(data.cost)}</span>
          </p>
        )}
      </div>
    </div>
  );
}

/* ── chart ────────────────────────────────────────────────────── */

function RangeChart({ sales }: { sales: ResellerSalePoint[] }) {
  const [range, setRange] = useState<Range>("1y");
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  const buckets = useMemo(() => buildBuckets(sales, range), [sales, range]);

  const maxBar = useMemo(
    () => Math.max(...buckets.map((b) => Math.max(b.profit, b.revenue, 1)), 1),
    [buckets],
  );

  const rangeProfit = useMemo(() => buckets.reduce((s, b) => s + b.profit, 0), [buckets]);
  const rangeRevenue = useMemo(() => buckets.reduce((s, b) => s + b.revenue, 0), [buckets]);

  const handleBarHover = useCallback(
    (b: Bucket, e: React.MouseEvent<HTMLDivElement>) => {
      if (!chartRef.current) return;
      const rect = chartRef.current.getBoundingClientRect();
      setTooltip({
        label: b.label,
        profit: b.profit,
        revenue: b.revenue,
        cost: b.cost,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    },
    [],
  );

  const handleBarLeave = useCallback(() => setTooltip(null), []);

  return (
    <div className="forge-card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[var(--forge-text)]">Profit over time</h2>
          <p className="mt-1 text-xs text-[var(--forge-text-muted)]">From completed sales (by sale date)</p>
        </div>
        <div className="flex items-center gap-0.5 rounded-lg bg-[var(--forge-surface-soft)] p-0.5">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => { setRange(r.key); setTooltip(null); }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                range === r.key
                  ? "bg-[var(--forge-accent)] text-white shadow-sm"
                  : "text-[var(--forge-text-muted)] hover:text-[var(--forge-text)]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs tabular-nums text-[var(--forge-text-muted)]">
        <span>
          Period profit:{" "}
          <span className={`font-semibold ${rangeProfit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
            {fmt(rangeProfit)}
          </span>
        </span>
        <span>
          Revenue: <span className="font-semibold text-[var(--forge-text)]">{fmt(rangeRevenue)}</span>
        </span>
      </div>

      <div ref={chartRef} className="relative mt-5 flex h-44 gap-1 sm:gap-2" role="img" aria-label="Profit bar chart">
        {tooltip && <Tooltip data={tooltip} />}
        {buckets.map((b) => {
          const h = maxBar > 0 ? Math.round((Math.max(0, b.profit) / maxBar) * 100) : 0;
          const hRev = maxBar > 0 ? Math.round((b.revenue / maxBar) * 100) : 0;
          const hasData = b.profit !== 0 || b.revenue !== 0;
          return (
            <div
              key={b.key}
              className="group flex min-w-0 flex-1 flex-col items-center gap-1.5"
              onMouseMove={(e) => handleBarHover(b, e)}
              onMouseLeave={handleBarLeave}
            >
              <div className="relative flex w-full flex-1 items-end justify-center gap-px">
                <div
                  className={`w-full max-w-[16px] rounded-t-md transition-all duration-500 sm:max-w-[20px] ${
                    hasData
                      ? "bg-[var(--forge-border)] opacity-60 group-hover:opacity-90"
                      : "bg-[var(--forge-border)] opacity-20"
                  }`}
                  style={{ height: hasData ? `${Math.min(100, Math.max(2, hRev))}%` : "2%" }}
                />
                <div
                  className={`w-full max-w-[16px] rounded-t-md transition-all duration-500 sm:max-w-[20px] ${
                    hasData
                      ? "bg-[var(--forge-accent)] group-hover:brightness-110"
                      : "bg-[var(--forge-accent)] opacity-15"
                  }`}
                  style={{ height: hasData ? `${Math.min(100, Math.max(4, h))}%` : "2%" }}
                />
              </div>
              <span className="shrink-0 whitespace-nowrap text-[9px] font-medium text-[var(--forge-text-muted)] sm:text-[10px]">
                {b.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-[var(--forge-text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-sm bg-[var(--forge-accent)]" /> Profit
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-sm bg-[var(--forge-border)] opacity-70" /> Revenue
        </span>
      </div>
    </div>
  );
}

/* ── main export ──────────────────────────────────────────────── */

export function ResellerMoneyOverview({ stats }: { stats: ResellerStats | null }) {
  if (!stats) {
    return (
      <div className="forge-card p-6 text-sm text-[var(--forge-text-muted)]">Loading overview…</div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="forge-card overflow-hidden p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--forge-text-muted)]">Total profit (sold)</p>
          <p
            className={`mt-1 text-2xl font-semibold tabular-nums ${
              stats.totalProfit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"
            }`}
          >
            {fmt(stats.totalProfit)}
          </p>
        </div>
        <div className="forge-card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--forge-text-muted)]">Revenue (sold)</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--forge-text)]">{fmt(stats.totalRevenue)}</p>
        </div>
        <div className="forge-card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--forge-text-muted)]">In unsold builds</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--forge-accent)]">{fmt(stats.totalInvestedOpen)}</p>
          <p className="mt-1 text-[11px] text-[var(--forge-text-muted)]">Cash tied up in inventory</p>
        </div>
        <div className="forge-card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--forge-text-muted)]">Avg margin</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--forge-purple)]">
            {stats.avgMarginPercent != null ? `${stats.avgMarginPercent.toFixed(1)}%` : "—"}
          </p>
          <p className="mt-1 text-[11px] text-[var(--forge-text-muted)]">{stats.soldCount} sold / {stats.projectCount} total</p>
        </div>
      </div>

      <RangeChart sales={stats.dailySales} />
    </div>
  );
}
