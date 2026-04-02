import { withMigratedCooler } from "@/lib/coolerPick";
import type {
  BuildSelection,
  ResellerExtraExpense,
  ResellerProjectRow,
  ResellerTotals,
} from "@/lib/types";

export function parseBuildJson(json: string): BuildSelection | null {
  try {
    const o = JSON.parse(json) as unknown;
    const migrated = withMigratedCooler(o);
    if (migrated) return migrated;
    const b = o as BuildSelection;
    if (!b?.cpu?.id || !b?.gpu?.id) return null;
    return b;
  } catch {
    return null;
  }
}

export function parseCustomCostsJson(json: string): Record<string, number> {
  try {
    const o = JSON.parse(json) as Record<string, unknown>;
    if (!o || typeof o !== "object") return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === "number" && Number.isFinite(v)) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function parseExtraExpensesJson(json: string): ResellerExtraExpense[] {
  try {
    const arr = JSON.parse(json) as unknown;
    if (!Array.isArray(arr)) return [];
    return arr
      .filter(
        (x): x is ResellerExtraExpense =>
          x &&
          typeof x === "object" &&
          typeof (x as ResellerExtraExpense).id === "string" &&
          typeof (x as ResellerExtraExpense).label === "string" &&
          typeof (x as ResellerExtraExpense).amount === "number",
      )
      .map((e) => ({
        id: e.id,
        label: e.label.slice(0, 80),
        amount: Math.max(0, e.amount),
      }));
  } catch {
    return [];
  }
}

const MAX_PROJECT_IMAGES = 24;
const MAX_IMAGE_URL_LEN = 2048;

export function parseImagesJson(json: string): string[] {
  try {
    const arr = JSON.parse(json) as unknown;
    if (!Array.isArray(arr)) return [];
    const out: string[] = [];
    for (const x of arr) {
      if (typeof x !== "string") continue;
      const u = x.trim().slice(0, MAX_IMAGE_URL_LEN);
      if (!u.startsWith("https://")) continue;
      out.push(u);
      if (out.length >= MAX_PROJECT_IMAGES) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function toResellerProjectRow(p: {
  id: string;
  name: string;
  buildJson: string;
  customCostsJson: string;
  extraExpensesJson: string;
  imagesJson: string;
  salePrice: number | null;
  soldAt: Date | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}): ResellerProjectRow | null {
  const build = parseBuildJson(p.buildJson);
  if (!build) return null;
  const customCosts = parseCustomCostsJson(p.customCostsJson);
  const extraExpenses = parseExtraExpensesJson(p.extraExpensesJson);
  const images = parseImagesJson(typeof p.imagesJson === "string" ? p.imagesJson : "[]");
  const totals = computeResellerTotals(build, customCosts, extraExpenses, p.salePrice);
  return {
    id: p.id,
    name: p.name,
    build,
    customCosts,
    extraExpenses,
    images,
    salePrice: p.salePrice,
    soldAt: p.soldAt?.toISOString() ?? null,
    notes: p.notes,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    totals,
  };
}

export function computeResellerTotals(
  build: BuildSelection,
  customCosts: Record<string, number>,
  extras: ResellerExtraExpense[],
  salePrice: number | null,
): ResellerTotals {
  const slots = Object.values(build);
  let partsCost = 0;
  let catalogTotal = 0;
  for (const part of slots) {
    catalogTotal += part.price ?? 0;
    const c = customCosts[part.id];
    partsCost += typeof c === "number" && Number.isFinite(c) ? c : part.price ?? 0;
  }
  const extrasTotal = extras.reduce((s, e) => s + e.amount, 0);
  const invested = partsCost + extrasTotal;
  const profit = salePrice != null ? salePrice - invested : null;
  const marginPercent =
    salePrice != null && salePrice > 0 && profit != null ? (profit / salePrice) * 100 : null;
  return { catalogTotal, partsCost, extrasTotal, invested, salePrice, profit, marginPercent };
}
