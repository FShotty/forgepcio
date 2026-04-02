import { z } from "zod";
import { db } from "@/lib/db";
import { containsProfanity } from "@/lib/profanityFilter";

const createSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(1).max(4000),
  authorName: z.string().trim().max(40).optional(),
  buildJson: z.string().optional(),
  images: z.array(z.string()).min(1).max(5),
});

export async function GET() {
  try {
    const builds = await db.completedBuild.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        ratings: { select: { score: true } },
      },
    });

    const data = builds.map((b) => {
      const scores = b.ratings.map((r) => r.score);
      const avg = scores.length > 0 ? scores.reduce((a, c) => a + c, 0) / scores.length : 0;
      return {
        id: b.id,
        title: b.title,
        description: b.description,
        authorName: b.authorName,
        buildJson: b.buildJson,
        images: JSON.parse(b.imagesJson) as string[],
        avgRating: Math.round(avg * 10) / 10,
        ratingCount: scores.length,
        createdAt: b.createdAt.toISOString(),
      };
    });

    return Response.json({ data });
  } catch (err) {
    console.error("[api/community/builds]", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let parsed: z.infer<typeof createSchema>;
  try {
    const raw = (await request.json()) as unknown;
    parsed = createSchema.parse(raw);
  } catch {
    return Response.json({ error: "Invalid payload." }, { status: 400 });
  }

  const { title, description, authorName, buildJson, images } = parsed;

  if (containsProfanity(title) || containsProfanity(description) || (authorName && containsProfanity(authorName))) {
    return Response.json({ error: "Your post contains inappropriate language. Please revise it." }, { status: 400 });
  }

  const build = await db.completedBuild.create({
    data: {
      title,
      description,
      authorName: authorName?.trim() || "Anonymous",
      buildJson: buildJson ?? null,
      imagesJson: JSON.stringify(images),
    },
  });

  return Response.json(
    {
      data: {
        ...build,
        images,
        createdAt: build.createdAt.toISOString(),
      },
    },
    { status: 201 },
  );
}
