import Link from "next/link";

function WrenchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  );
}

export default function WelcomePage() {
  return (
    <div className="forge-page">
      <main className="forge-safe-bottom mx-auto flex w-full max-w-3xl flex-col items-center px-5 py-16 sm:max-w-4xl sm:px-6 sm:py-20 lg:max-w-5xl">
        <div className="flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- static app icon */}
          <img
            src="/brand/logo-light.png"
            alt=""
            width={64}
            height={64}
            className="block h-16 w-16 rounded-xl shadow-sm ring-1 ring-[var(--forge-border)] dark:hidden"
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- static app icon */}
          <img
            src="/brand/logo-dark.png"
            alt=""
            width={64}
            height={64}
            className="hidden h-16 w-16 rounded-xl shadow-sm ring-1 ring-[var(--forge-border)] dark:block"
          />

          <span className="mt-6 inline-flex items-center rounded-full border border-[var(--forge-accent)]/20 bg-[var(--forge-accent-soft)] px-3.5 py-1 text-xs font-medium text-[var(--forge-accent)]">
            PC planning, simplified
          </span>

          <h1 className="mt-5 text-balance text-3xl font-bold tracking-tight text-[var(--forge-text)] sm:text-4xl lg:text-5xl">
            Build the right rig, first try
          </h1>

          <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-[var(--forge-text-muted)] sm:text-lg">
            Describe the PC you want in plain language and get a full parts list
            with estimated pricing, store links, and compatibility checks.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="forge-pill">Budget-aware picks</span>
            <span className="forge-pill">Voice or type</span>
            <span className="forge-pill">Community builds</span>
          </div>

          <div className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/builder"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--forge-accent)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] dark:text-[#0f172a] sm:w-auto sm:py-3"
            >
              <WrenchIcon className="h-4 w-4" />
              Get started
            </Link>
            <Link
              href="/community"
              className="inline-flex w-full items-center justify-center rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface)] px-6 py-3.5 text-sm font-medium text-[var(--forge-text-muted)] transition hover:border-[var(--forge-accent)] hover:text-[var(--forge-text)] sm:w-auto sm:py-3"
            >
              Browse community
            </Link>
          </div>
        </div>

        <div className="mt-12 w-full sm:mt-16">
          <p className="forge-eyebrow mb-4 text-center">Inside the builder</p>
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--forge-border)] bg-[var(--forge-surface-soft)] shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element -- static screenshot */}
            <img
              src="/welcome/builder-light.png"
              alt="Forge PCs builder interface in light mode"
              className="absolute inset-0 h-full w-full object-cover object-top dark:hidden"
            />
            {/* eslint-disable-next-line @next/next/no-img-element -- static screenshot */}
            <img
              src="/welcome/builder-dark.png"
              alt="Forge PCs builder interface in dark mode"
              className="absolute inset-0 hidden h-full w-full object-cover object-top dark:block"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
