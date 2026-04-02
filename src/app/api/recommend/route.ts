import { parseBuildIntent, parseBudgetHeuristic } from "@/lib/buildIntent";
import { sampleCatalog } from "@/lib/data/catalog";
import { recommendBuild } from "@/lib/recommender";
import { applyLivePricesToRecommendation } from "@/lib/pricing";
import type { UsageProfile } from "@/lib/types";

interface RecommendPayload {
  budget?: number;
  usage?: UsageProfile;
  wantsWifi?: boolean;
  transcript?: string;
  description?: string;
  gpuIds?: string[];
}

function toUsageProfile(value: string | undefined): UsageProfile {
  if (value === "gaming" || value === "school" || value === "creator" || value === "balanced") {
    return value;
  }
  return "balanced";
}

export async function POST(request: Request) {
  try {
    let payload: RecommendPayload = {};

    try {
      payload = (await request.json()) as RecommendPayload;
    } catch {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const text = (payload.transcript ?? payload.description ?? "").trim();
    const formBudget = Number(payload.budget);
    const formUsage = toUsageProfile(payload.usage);
    const formWifi = Boolean(payload.wantsWifi);

    let budget: number;
    let usage: UsageProfile;
    let wantsWifi: boolean;
    let gpuIds: string[] | undefined;
    let intentNotes: string[] = [];

    if (text.length > 0) {
      const parsed = await parseBuildIntent(text, sampleCatalog);
      const budgetFromSpeech = parseBudgetHeuristic(text);
      budget =
        budgetFromSpeech != null
          ? budgetFromSpeech
          : Number.isFinite(formBudget) && formBudget >= 300 && formBudget <= 10000
            ? formBudget
            : parsed.budget;
      usage = parsed.usage;
      wantsWifi = parsed.wantsWifi;
      gpuIds = parsed.gpuIds.length > 0 ? parsed.gpuIds : undefined;
      intentNotes = parsed.parserNotes;
    } else {
      if (!Number.isFinite(formBudget) || formBudget < 300 || formBudget > 10000) {
        return Response.json({ error: "Budget must be a number between 300 and 10000." }, { status: 400 });
      }
      budget = formBudget;
      usage = formUsage;
      wantsWifi = formWifi;
      if (Array.isArray(payload.gpuIds) && payload.gpuIds.length > 0) {
        gpuIds = payload.gpuIds.filter((x): x is string => typeof x === "string");
      }
    }

    const recommendation = recommendBuild({
      budget,
      usage,
      wantsWifi,
      gpuIds,
      intentNotes,
    });
    const enriched = await applyLivePricesToRecommendation(recommendation);

    return Response.json({
      data: enriched,
      meta: {
        generatedAt: new Date().toISOString(),
        parsedFromText: text.length > 0,
        applied: { budget, usage, wantsWifi, gpuIds: gpuIds ?? [] },
      },
    });
  } catch (err) {
    console.error("[api/recommend]", err);
    return Response.json(
      {
        error: err instanceof Error ? err.message : "Recommendation failed.",
      },
      { status: 500 },
    );
  }
}
