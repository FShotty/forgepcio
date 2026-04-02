"use client";

import Link from "next/link";

export function BrandLogo() {
  return (
    <Link
      href="/"
      className="flex h-10 shrink-0 items-center rounded-lg bg-transparent no-underline outline-none ring-offset-2 ring-offset-[var(--forge-bg)] transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--forge-accent)]"
      aria-label="Forge PCs home"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- local transparent asset */}
      <img
        src="/brand/logo-light.png"
        alt=""
        width={38}
        height={38}
        className="block h-[38px] w-[38px] rounded-xl object-cover shadow-sm ring-1 ring-[var(--forge-border)] dark:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- local transparent asset */}
      <img
        src="/brand/logo-dark.png"
        alt=""
        width={38}
        height={38}
        className="hidden h-[38px] w-[38px] rounded-xl object-cover shadow-sm ring-1 ring-[var(--forge-border)] dark:block"
      />
    </Link>
  );
}
