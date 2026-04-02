import { z } from "zod";
import { db } from "@/lib/db";
import { headers } from "next/headers";

const rateSchema = z.object({
  score: z.number().int().min(1).max(5),
});

function getIp(hdrs: Headers): string {
  return (
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  let parsed: z.infer<typeof rateSchema>;
  try {
    parsed = rateSchema.parse(await request.json());
  } catch {
    return Response.json({ error: "Score must be 1–5." }, { status: 400 });
  }

  const build = await db.completedBuild.findUnique({ where: { id } });
  if (!build) {
    return Response.json({ error: "Build not found." }, { status: 404 });
  }

  const hdrs = await headers();
  const voterIp = getIp(hdrs);

  await db.buildRating.upsert({
    where: { buildId_voterIp: { buildId: id, voterIp } },
    update: { score: parsed.score },
    create: { buildId: id, score: parsed.score, voterIp },
  });

  const agg = await db.buildRating.aggregate({
    where: { buildId: id },
    _avg: { score: true },
    _count: { score: true },
  });

  return Response.json({
    data: {
      avgRating: Math.round((agg._avg.score ?? 0) * 10) / 10,
      ratingCount: agg._count.score,
    },
  });
}
