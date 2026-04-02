"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { NavAuth } from "@/components/NavAuth";
import { ThemeToggle } from "@/components/ThemeToggle";

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (pathname === href) return true;
  return pathname.startsWith(`${href}/`);
}

function NavItem({
  href,
  children,
  onClick,
  mobile,
}: {
  href: string;
  children: ReactNode;
  onClick?: () => void;
  mobile?: boolean;
}) {
  const pathname = usePathname();
  const active = isNavActive(pathname, href);

  if (mobile) {
    return (
      <Link
        href={href}
        onClick={onClick}
        className={`block rounded-md px-3 py-2.5 text-base font-medium transition ${
          active
            ? "bg-[var(--forge-accent-soft)] text-[var(--forge-accent)]"
            : "text-[var(--forge-text-muted)] active:bg-[var(--forge-surface-soft)]"
        }`}
      >
        {children}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={`rounded-md px-3 py-2 text-sm font-medium transition ${
        active
          ? "bg-[var(--forge-accent-soft)] text-[var(--forge-accent)]"
          : "text-[var(--forge-text-muted)] hover:text-[var(--forge-text)]"
      }`}
    >
      {children}
    </Link>
  );
}

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {open ? (
        <>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </>
      ) : (
        <>
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="17" x2="20" y2="17" />
        </>
      )}
    </svg>
  );
}

export function AppNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    close();
  }, [pathname, close]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <header className="forge-nav sticky top-0 z-40 border-b border-[var(--forge-border)] bg-[var(--forge-surface)]">
      {/* Desktop nav */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 md:px-10">
        <div className="flex min-w-0 items-center gap-8">
          <BrandLogo />
          <nav className="hidden items-center gap-1 text-sm font-medium sm:flex">
            <NavItem href="/builder">PC Builder</NavItem>
            <NavItem href="/builder-mode">Builder mode</NavItem>
            <NavItem href="/community">Community</NavItem>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex sm:items-center sm:gap-2">
            <NavAuth />
          </div>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-md text-[var(--forge-text-muted)] transition active:bg-[var(--forge-surface-soft)] sm:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <HamburgerIcon open={open} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-[var(--forge-border)] bg-[var(--forge-surface)] px-4 pb-4 pt-2 sm:hidden">
          <nav className="flex flex-col gap-1">
            <NavItem href="/builder" onClick={close} mobile>
              PC Builder
            </NavItem>
            <NavItem href="/builder-mode" onClick={close} mobile>
              Builder mode
            </NavItem>
            <NavItem href="/community" onClick={close} mobile>
              Community
            </NavItem>
          </nav>
          <div className="mt-3 border-t border-[var(--forge-border)] pt-3">
            <NavAuth />
          </div>
        </div>
      )}
    </header>
  );
}
