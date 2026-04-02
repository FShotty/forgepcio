import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/sessionUser";
import { toSavedRecord } from "@/lib/savedBuild";

function canAccessSavedBuild(userId: string | null, user: { id: string } | null): boolean {
  if (user) return userId === user.id;
  return userId === null;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();

  const { id } = await params;
  if (!id) {
    return Response.json({ error: "Missing id." }, { status: 400 });
  }

  const row = await db.savedBuild.findUnique({ where: { id } });
  if (!row || !canAccessSavedBuild(row.userId, user)) {
    return Response.json({ error: "Saved build not found." }, { status: 404 });
  }

  return Response.json({ data: toSavedRecord(row) });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();

  const { id } = await params;
  if (!id) {
    return Response.json({ error: "Missing id." }, { status: 400 });
  }

  try {
    const row = await db.savedBuild.findUnique({ where: { id } });
    if (!row || !canAccessSavedBuild(row.userId, user)) {
      return Response.json({ error: "Saved build not found." }, { status: 404 });
    }
    await db.savedBuild.delete({ where: { id } });
    return Response.json({ data: { deleted: true } });
  } catch {
    return Response.json({ error: "Build not found or already deleted." }, { status: 404 });
  }
}
