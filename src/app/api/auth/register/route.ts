import { Prisma } from "@prisma/client";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

const forgeTagRegex = /^[a-z0-9_]{3,24}$/;

const registerSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(128),
  forgeTag: z
    .string()
    .min(3)
    .max(24)
    .transform((s) => s.toLowerCase().trim()),
  name: z.string().trim().min(1).max(60),
});

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/** Next/Turbopack can bundle Prisma twice, so `instanceof PrismaClientKnownRequestError` may be false. */
function prismaErrorCode(e: unknown): string | undefined {
  if (e !== null && typeof e === "object" && "code" in e && typeof (e as { code: unknown }).code === "string") {
    return (e as { code: string }).code;
  }
  return undefined;
}

function prismaMetaTarget(e: unknown): string | undefined {
  if (e !== null && typeof e === "object" && "meta" in e) {
    const meta = (e as { meta?: { target?: unknown } }).meta;
    if (meta && Array.isArray(meta.target)) {
      return meta.target.join(", ");
    }
  }
  return undefined;
}

export async function POST(request: Request) {
  let body: z.infer<typeof registerSchema>;
  try {
    const raw = await request.json();
    body = registerSchema.parse(raw);
  } catch {
    return jsonError("Invalid registration data.", 400);
  }

  if (!forgeTagRegex.test(body.forgeTag)) {
    return jsonError(
      "Forge tag must be 3–24 characters: lowercase letters, numbers, and underscores only (your @handle).",
      400,
    );
  }

  const email = body.email.toLowerCase().trim();

  try {
    const [emailTaken, tagTaken] = await Promise.all([
      db.user.findUnique({ where: { email }, select: { id: true } }),
      db.user.findUnique({ where: { forgeTag: body.forgeTag }, select: { id: true } }),
    ]);

    if (emailTaken) {
      return jsonError("That email is already registered.", 409);
    }
    if (tagTaken) {
      return jsonError("That forge tag is taken. Try another @handle.", 409);
    }

    const password = await bcrypt.hash(body.password, 12);

    const created = await db.user.create({
      data: {
        email,
        password,
        forgeTag: body.forgeTag,
        name: body.name,
      },
      select: { id: true },
    });

    const roundTrip = await db.user.findUnique({
      where: { id: created.id },
      select: { id: true, email: true },
    });
    if (!roundTrip) {
      console.error("[register] User row missing immediately after create", created.id);
      return jsonError("Account could not be saved. Try again or check the database file path.", 500);
    }
  } catch (e) {
    console.error("[register]", e);
    const code = prismaErrorCode(e);
    if (code === "P2021") {
      return jsonError(
        "The database is missing tables (for example User). In the project folder run: npx prisma db push, or npx prisma migrate deploy",
        503,
      );
    }
    if (code === "P2002") {
      const target = prismaMetaTarget(e) ?? "";
      if (target.includes("email")) {
        return jsonError("That email is already registered.", 409);
      }
      if (target.includes("forgeTag")) {
        return jsonError("That forge tag is taken. Try another @handle.", 409);
      }
      return jsonError("That email or forge tag is already taken.", 409);
    }
    if (e instanceof Prisma.PrismaClientInitializationError) {
      return jsonError(
        "Could not connect to the database. Check DATABASE_URL in .env and that the SQLite file exists.",
        503,
      );
    }
    const msg = e instanceof Error ? e.message : "";
    if (/does not exist in the current database/i.test(msg) || /no such table/i.test(msg)) {
      return jsonError(
        "The database file is missing tables. Run: npx prisma db push (from the project root).",
        503,
      );
    }
    if (process.env.NODE_ENV === "development" && msg) {
      return jsonError(`Registration failed (dev): ${msg.slice(0, 280)}`, 500);
    }
    return jsonError("Could not create account. Check the server log for details.", 500);
  }

  return Response.json({ ok: true, meta: { message: "Account created. You can sign in now." } });
}
