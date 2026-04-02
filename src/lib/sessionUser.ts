import { auth } from "@/auth";

export type SessionUser = {
  id: string;
  email: string;
  forgeTag: string;
  name: string | null;
};

/** Signed-in user, or null. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  const id = session?.user?.id;
  const email = session?.user?.email;
  if (!id || !email) return null;
  return {
    id,
    email,
    forgeTag: session.user.forgeTag ?? "",
    name: session.user.name ?? null,
  };
}

export async function requireSessionUser(): Promise<SessionUser | Response> {
  const u = await getSessionUser();
  if (!u) {
    return Response.json({ error: "Sign in required." }, { status: 401 });
  }
  return u;
}
