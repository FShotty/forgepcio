import { db } from "@/lib/db";
import type { CommunityPostRow } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const root = await db.communityPost.findFirst({
    where: { id, parentId: null },
  });
  if (!root) {
    return Response.json({ error: "Thread not found." }, { status: 404 });
  }

  const posts = await db.communityPost.findMany({
    where: { threadRootId: root.id },
    orderBy: { createdAt: "asc" },
    include: {
      votes: { select: { value: true } },
      user: { select: { forgeTag: true } },
    },
  });

  const data: CommunityPostRow[] = posts.map((p) => ({
    id: p.id,
    parentId: p.parentId,
    threadRootId: p.threadRootId,
    title: p.title,
    body: p.body,
    authorName: p.user?.forgeTag ? `@${p.user.forgeTag}` : p.authorName,
    buildJson: p.buildJson,
    images: p.imagesJson ? (JSON.parse(p.imagesJson) as string[]) : [],
    upvotes: p.votes.filter((v) => v.value === 1).length,
    downvotes: p.votes.filter((v) => v.value === -1).length,
    createdAt: p.createdAt.toISOString(),
  }));

  return Response.json({
    data: { root: data[0], posts: data },
    meta: { count: data.length },
  });
}
