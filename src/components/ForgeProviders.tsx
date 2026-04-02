"use client";

import { SessionProvider } from "next-auth/react";
import type { Session } from "next-auth";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";

/**
 * Pass `session` from `await auth()` in the root layout so the client does not
 * immediately refetch `/api/auth/session` during hydration — avoids RSC + Turbopack
 * races that surface as `Cannot read properties of null (reading 'enqueueModel')`.
 */
export function ForgeProviders({
  children,
  session,
}: {
  children: ReactNode;
  session: Session | null;
}) {
  return (
    <SessionProvider session={session} refetchOnWindowFocus={false}>
      <ThemeProvider>{children}</ThemeProvider>
    </SessionProvider>
  );
}
