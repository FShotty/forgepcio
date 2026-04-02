import { randomUUID } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { containsProfanity } from "@/lib/profanityFilter";
import { getSessionUser } from "@/lib/sessionUser";
import type { CommunityThreadSummary } from "@/lib/types";

const newThreadSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(1).max(8000),
  authorName: z.string().trim().max(40).optional(),
  buildJson: z.string().optional(),
  images: z.array(z.string()).max(5).optional(),
});

const replySchema = z.object({
  parentId: z.string().min(1),
  body: z.string().trim().min(1).max(8000),
  authorName: z.string().trim().max(40).optional(),
  images: z.array(z.string()).max(5).optional(),
});

function toIso(row: { createdAt: Date } & Record<string, unknown>) {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export async function GET() {
  try {
    const roots = await db.communityPost.findMany({
      where: { parentId: null },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { user: { select: { forgeTag: true } } },
    });

    const data: CommunityThreadSummary[] = await Promise.all(
      roots.map(async (root) => {
        const [replyCount, upvotes, downvotes] = await Promise.all([
          db.communityPost.count({
            where: { threadRootId: root.id, NOT: { id: root.id } },
          }),
          db.threadVote.count({ where: { postId: root.id, value: 1 } }),
          db.threadVote.count({ where: { postId: root.id, value: -1 } }),
        ]);
        const tag = root.user?.forgeTag;
        return {
          id: root.id,
          title: root.title ?? "Untitled",
          body: root.body.slice(0, 200) + (root.body.length > 200 ? "…" : ""),
          authorName: tag ? `@${tag}` : root.authorName,
          authorForgeTag: tag ?? null,
          replyCount,
          hasBuild: Boolean(root.buildJson),
          upvotes,
          downvotes,
          createdAt: root.createdAt.toISOString(),
        };
      }),
    );

    return Response.json({ data, meta: { count: data.length } });
  } catch (err) {
    console.error("[api/community]", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();

  const raw = (await request.json()) as unknown;

  if (
    typeof raw === "object" &&
    raw !== null &&
    "parentId" in raw &&
    typeof (raw as { parentId: unknown }).parentId === "string"
  ) {
    const replyParsed = replySchema.safeParse(raw);
    if (!replyParsed.success) {
      return Response.json({ error: "Invalid reply payload." }, { status: 400 });
    }
    const { parentId, body, authorName, images } = replyParsed.data;
    const label = authorName?.trim() || (user ? `@${user.forgeTag}` : "Guest");
    if (containsProfanity(body) || containsProfanity(label)) {
      return Response.json({ error: "Your post contains inappropriate language. Please revise it." }, { status: 400 });
    }
    const parent = await db.communityPost.findUnique({ where: { id: parentId } });
    if (!parent) {
      return Response.json({ error: "Parent post not found." }, { status: 404 });
    }
    const threadRootId = parent.parentId === null ? parent.id : parent.threadRootId;
    const reply = await db.communityPost.create({
      data: {
        userId: user?.id ?? null,
        parentId,
        threadRootId,
        body,
        authorName: label,
        imagesJson: images?.length ? JSON.stringify(images) : null,
      },
    });
    return Response.json(
      { data: toIso(reply), meta: { message: "Reply posted." } },
      { status: 201 },
    );
  }

  const threadParsed = newThreadSchema.safeParse(raw);
  if (threadParsed.success) {
    const { title, body, authorName, buildJson, images } = threadParsed.data;
    const label = authorName?.trim() || (user ? `@${user.forgeTag}` : "Guest");
    if (containsProfanity(title) || containsProfanity(body) || containsProfanity(label)) {
      return Response.json({ error: "Your post contains inappropriate language. Please revise it." }, { status: 400 });
    }
    const id = randomUUID();
    const post = await db.communityPost.create({
      data: {
        id,
        userId: user?.id ?? null,
        parentId: null,
        threadRootId: id,
        title,
        body,
        authorName: label,
        buildJson: buildJson ?? null,
        imagesJson: images?.length ? JSON.stringify(images) : null,
      },
    });
    return Response.json(
      { data: toIso(post), meta: { message: "Thread created." } },
      { status: 201 },
    );
  }

  return Response.json({ error: "Invalid thread or reply payload." }, { status: 400 });
}
