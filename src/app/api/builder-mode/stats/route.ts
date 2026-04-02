import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/sessionUser";
import {
  computeResellerTotals,
  parseBuildJson,
  parseCustomCostsJson,
  parseExtraExpensesJson,
} from "@/lib/resellerProject";
import type { ResellerSalePoint, ResellerStats } from "@/lib/types";

function toDayKey(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

export async function GET() {
  const user = await getSessionUser();

  try {
    const projects = await db.resellerProject.findMany({
      where: user ? { userId: user.id } : { userId: null },
    });
    let totalRevenue = 0;
    let totalProfit = 0;
    let marginSum = 0;
    let marginCount = 0;
    let soldCount = 0;
    let totalInvestedOpen = 0;

    const monthMap = new Map<string, { profit: number; revenue: number; cost: number }>();
    const dayMap = new Map<string, { profit: number; revenue: number; cost: number }>();

    for (const p of projects) {
      const build = parseBuildJson(p.buildJson);
      if (!build) continue;
      const customCosts = parseCustomCostsJson(p.customCostsJson);
      const extras = parseExtraExpensesJson(p.extraExpensesJson);
      const t = computeResellerTotals(build, customCosts, extras, p.salePrice);

      if (p.salePrice != null && t.profit != null) {
        soldCount++;
        totalRevenue += p.salePrice;
        totalProfit += t.profit;
        if (t.marginPercent != null) {
          marginSum += t.marginPercent;
          marginCount++;
        }
        const d = p.soldAt ?? p.updatedAt;

        const monthKey = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
        const mCur = monthMap.get(monthKey) ?? { profit: 0, revenue: 0, cost: 0 };
        mCur.profit += t.profit;
        mCur.revenue += p.salePrice;
        mCur.cost += t.invested;
        monthMap.set(monthKey, mCur);

        const dayKey = toDayKey(d);
        const dCur = dayMap.get(dayKey) ?? { profit: 0, revenue: 0, cost: 0 };
        dCur.profit += t.profit;
        dCur.revenue += p.salePrice;
        dCur.cost += t.invested;
        dayMap.set(dayKey, dCur);
      } else {
        totalInvestedOpen += t.invested;
      }
    }

    const profitByMonth = [...monthMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, v]) => {
        const [y, m] = monthKey.split("-");
        const monthLabel = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        });
        return { monthKey, monthLabel, ...v };
      });

    const dailySales: ResellerSalePoint[] = [...dayMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({ date, ...v }));

    const stats: ResellerStats = {
      projectCount: projects.length,
      soldCount,
      totalInvestedOpen,
      totalRevenue,
      totalProfit,
      avgMarginPercent: marginCount > 0 ? marginSum / marginCount : null,
      profitByMonth,
      dailySales,
    };

    return Response.json({ data: stats });
  } catch (e) {
    console.error("[builder-mode/stats GET]", e);
    return Response.json({ error: "Could not load stats." }, { status: 500 });
  }
}
