import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/sessionUser";
import {
  parseBuildJson,
  parseImagesJson,
  toResellerProjectRow,
} from "@/lib/resellerProject";
import type { ResellerProjectRow } from "@/lib/types";

function normalizeCustomCosts(input: unknown): Record<string, number> {
  if (!input || typeof input !== "object") return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    const n = typeof v === "number" ? v : Number(v);
    if (!Number.isFinite(n) || n < 0) continue;
    out[k] = Math.round(n);
  }
  return out;
}

const createSchema = z.object({
  name: z.string().trim().min(1).max(120),
  buildJson: z.string().min(10),
  customCostsJson: z.record(z.string(), z.unknown()).optional(),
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
});

export async function GET() {
  const user = await getSessionUser();

  try {
    const rows = await db.resellerProject.findMany({
      where: user ? { userId: user.id } : { userId: null },
      orderBy: { updatedAt: "desc" },
    });
    const data: ResellerProjectRow[] = [];
    for (const r of rows) {
      const row = toResellerProjectRow(r);
      if (row) data.push(row);
    }
    return Response.json({ data });
  } catch (e) {
    console.error("[builder-mode/projects GET]", e);
    return Response.json({ error: "Could not load projects." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();

  let rawJson: unknown;
  try {
    rawJson = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createSchema.safeParse(rawJson);
  if (!parsed.success) {
    console.error("[builder-mode/projects POST] validation", parsed.error.flatten());
    return Response.json(
      {
        error: "Invalid payload.",
        details: process.env.NODE_ENV === "development" ? parsed.error.flatten() : undefined,
      },
      { status: 400 },
    );
  }
  const body = parsed.data;

  const build = parseBuildJson(body.buildJson);
  if (!build) {
    return Response.json({ error: "Invalid buildJson." }, { status: 400 });
  }

  const customCosts = normalizeCustomCosts(body.customCostsJson);
  const extraExpenses = body.extraExpensesJson ?? [];
  const imagesJson = JSON.stringify(parseImagesJson(JSON.stringify(body.images ?? [])));

  try {
    const created = await db.resellerProject.create({
      data: {
        userId: user?.id ?? null,
        name: body.name,
        buildJson: body.buildJson,
        customCostsJson: JSON.stringify(customCosts),
        extraExpensesJson: JSON.stringify(extraExpenses),
        imagesJson,
      },
    });
    const row = toResellerProjectRow(created);
    if (!row) {
      return Response.json({ error: "Could not read created project." }, { status: 500 });
    }
    return Response.json({ data: row }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[builder-mode/projects POST]", e);
    return Response.json(
      {
        error: "Could not create project.",
        hint:
          process.env.NODE_ENV === "development"
            ? msg
            : "If you just pulled changes, run: npx prisma db push",
      },
      { status: 500 },
    );
  }
}
