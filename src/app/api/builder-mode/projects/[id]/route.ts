import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/sessionUser";
import { parseBuildJson, parseImagesJson, toResellerProjectRow } from "@/lib/resellerProject";
function canAccessProject(userId: string | null, user: { id: string } | null): boolean {
  if (user) return userId === user.id;
  return userId === null;
}

const patchSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  buildJson: z.string().min(10).optional(),
  customCostsJson: z.record(z.string(), z.number()).optional(),
  extraExpensesJson: z
    .array(
      z.object({
        id: z.string(),
        label: z.string().max(80),
        amount: z.number().min(0),
      }),
    )
    .optional(),
  images: z.array(z.string().max(2048)).max(24).optional(),
  salePrice: z.number().int().min(0).nullable().optional(),
  soldAt: z.union([z.string().min(1), z.null()]).optional(),
  notes: z.string().max(2000).nullable().optional(),
});

export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();

  const { id } = await ctx.params;
  try {
    const p = await db.resellerProject.findUnique({ where: { id } });
    if (!p) return Response.json({ error: "Not found." }, { status: 404 });
    if (!canAccessProject(p.userId, user)) {
      return Response.json({ error: "Not found." }, { status: 404 });
    }
    const row = toResellerProjectRow(p);
    if (!row) return Response.json({ error: "Invalid stored build." }, { status: 500 });
    return Response.json({ data: row });
  } catch (e) {
    console.error("[builder-mode/project GET]", e);
    return Response.json({ error: "Server error." }, { status: 500 });
  }
}

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();

  const { id } = await ctx.params;
  let patch: z.infer<typeof patchSchema>;
  try {
    patch = patchSchema.parse(await request.json());
  } catch {
    return Response.json({ error: "Invalid payload." }, { status: 400 });
  }

  if (patch.buildJson !== undefined) {
    const b = parseBuildJson(patch.buildJson);
    if (!b) return Response.json({ error: "Invalid buildJson." }, { status: 400 });
  }

  try {
    const existing = await db.resellerProject.findUnique({ where: { id } });
    if (!existing) return Response.json({ error: "Not found." }, { status: 404 });
    if (!canAccessProject(existing.userId, user)) {
      return Response.json({ error: "Not found." }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (patch.name !== undefined) data.name = patch.name;
    if (patch.buildJson !== undefined) data.buildJson = patch.buildJson;
    if (patch.customCostsJson !== undefined) data.customCostsJson = JSON.stringify(patch.customCostsJson);
    if (patch.extraExpensesJson !== undefined) {
      data.extraExpensesJson = JSON.stringify(patch.extraExpensesJson);
    }
    if (patch.images !== undefined) {
      data.imagesJson = JSON.stringify(parseImagesJson(JSON.stringify(patch.images)));
    }
    if (patch.salePrice !== undefined) data.salePrice = patch.salePrice;
    if (patch.soldAt !== undefined) {
      data.soldAt = patch.soldAt === null ? null : new Date(patch.soldAt);
    }
    if (patch.notes !== undefined) data.notes = patch.notes;

    const updated = await db.resellerProject.update({ where: { id }, data });
    const row = toResellerProjectRow(updated);
    if (!row) return Response.json({ error: "Invalid stored build." }, { status: 500 });
    return Response.json({ data: row });
  } catch (e) {
    console.error("[builder-mode/project PATCH]", e);
    return Response.json({ error: "Could not update." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();

  const { id } = await ctx.params;
  try {
    const existing = await db.resellerProject.findUnique({ where: { id } });
    if (!existing || !canAccessProject(existing.userId, user)) {
      return Response.json({ error: "Not found." }, { status: 404 });
    }
    await db.resellerProject.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Not found or could not delete." }, { status: 404 });
  }
}
