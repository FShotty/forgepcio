import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";

const voteSchema = z.object({
  postId: z.string().min(1),
  value: z.union([z.literal(1), z.literal(-1)]),
});

function getIp(hdrs: Headers): string {
  return (
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(request: Request) {
  let parsed: z.infer<typeof voteSchema>;
  try {
    parsed = voteSchema.parse(await request.json());
  } catch {
    return Response.json({ error: "Invalid vote payload." }, { status: 400 });
  }

  const post = await db.communityPost.findUnique({ where: { id: parsed.postId } });
  if (!post) {
    return Response.json({ error: "Post not found." }, { status: 404 });
  }

  const session = await auth();
  const hdrs = await headers();
  const voterKey = session?.user?.id ? `u:${session.user.id}` : `i:${getIp(hdrs)}`;

  const existing = await db.threadVote.findUnique({
    where: { postId_voterKey: { postId: parsed.postId, voterKey } },
  });

  if (existing && existing.value === parsed.value) {
    await db.threadVote.delete({ where: { id: existing.id } });
  } else {
    await db.threadVote.upsert({
      where: { postId_voterKey: { postId: parsed.postId, voterKey } },
      update: { value: parsed.value },
      create: { postId: parsed.postId, value: parsed.value, voterKey },
    });
  }

  const ups = await db.threadVote.count({ where: { postId: parsed.postId, value: 1 } });
  const downs = await db.threadVote.count({ where: { postId: parsed.postId, value: -1 } });

  return Response.json({ data: { upvotes: ups, downvotes: downs, score: ups - downs } });
}
