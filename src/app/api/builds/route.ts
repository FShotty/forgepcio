import { z } from "zod";
import { withMigratedCooler } from "@/lib/coolerPick";
import { db } from "@/lib/db";
import { recommendBuild } from "@/lib/recommender";
import { getSessionUser } from "@/lib/sessionUser";
import { toSavedRecord } from "@/lib/savedBuild";
import type { BuildSelection } from "@/lib/types";

const createBuildSchema = z.object({
  name: z.string().trim().min(2).max(60),
  /** 0 when saving a custom build without a budget; ≥300 only used when server generates from preferences */
  budget: z.number().int().min(0).max(10000),
  usage: z.enum(["gaming", "school", "creator", "balanced"]),
  wantsWifi: z.boolean(),
  /** When saving from the builder, include the current build so the record matches the screen. */
  buildJson: z.string().optional(),
  totalPrice: z.number().int().min(0).optional(),
  notesJson: z.string().optional(),
});

export async function GET(request: Request) {
  const user = await getSessionUser();

  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 10), 50);
  const take = Number.isFinite(limit) && limit > 0 ? limit : 10;

  try {
    const builds = await db.savedBuild.findMany({
      where: user ? { userId: user.id } : { userId: null },
      orderBy: { createdAt: "desc" },
      take,
    });

    return Response.json({
      data: builds.map(toSavedRecord),
      meta: { count: builds.length },
    });
  } catch (err) {
    console.error("[api/builds GET]", err);
    return Response.json({
      data: [],
      meta: { count: 0, error: "saved_builds_unavailable" },
    });
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();

  let parsedBody: z.infer<typeof createBuildSchema>;
  try {
    const body = (await request.json()) as unknown;
    parsedBody = createBuildSchema.parse(body);
  } catch {
    return Response.json({ error: "Invalid payload for saved build creation." }, { status: 400 });
  }

  let build: BuildSelection;
  let totalPrice: number;
  let notes: string[];

  if (parsedBody.buildJson) {
    try {
      const parsed = JSON.parse(parsedBody.buildJson) as unknown;
      if (
        !parsed ||
        typeof parsed !== "object" ||
        !("cpu" in parsed) ||
        !("gpu" in parsed) ||
        !("motherboard" in parsed) ||
        !("ram" in parsed) ||
        !("storage" in parsed) ||
        !("psu" in parsed) ||
        !("case" in parsed)
      ) {
        throw new Error("invalid build");
      }
      const migrated = withMigratedCooler(parsed);
      if (!migrated) {
        throw new Error("invalid build");
      }
      build = migrated;
      if (!build.cpu?.id || !build.gpu?.id || build.cooler?.type !== "cooler") {
        throw new Error("invalid build");
      }
      totalPrice =
        parsedBody.totalPrice ??
        Object.values(build).reduce((sum, p) => sum + (p?.price ?? 0), 0);
      notes = parsedBody.notesJson ? (JSON.parse(parsedBody.notesJson) as string[]) : [];
    } catch {
      return Response.json({ error: "Invalid buildJson in payload." }, { status: 400 });
    }
  } else {
    if (parsedBody.budget < 300) {
      return Response.json({ error: "Budget must be at least $300 when generating a saved build." }, { status: 400 });
    }
    const recommendation = recommendBuild({
      budget: parsedBody.budget,
      usage: parsedBody.usage,
      wantsWifi: parsedBody.wantsWifi,
    });
    build = recommendation.build;
    totalPrice = recommendation.totalPrice;
    notes = recommendation.notes;
  }

  const saved = await db.savedBuild.create({
    data: {
      userId: user?.id ?? null,
      name: parsedBody.name,
      budget: parsedBody.budget,
      usage: parsedBody.usage,
      wantsWifi: parsedBody.wantsWifi,
      totalPrice,
      buildJson: JSON.stringify(build),
      notesJson: JSON.stringify(notes),
    },
  });

  return Response.json(
    {
      data: toSavedRecord(saved),
      meta: { message: "Build saved successfully." },
    },
    { status: 201 },
  );
}
