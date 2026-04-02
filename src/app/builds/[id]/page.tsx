"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PartThumb } from "@/components/PartThumb";
import type { Part, SavedBuildRecord } from "@/lib/types";

function storeLinks(partName: string) {
  const q = encodeURIComponent(partName);
  return [
    { store: "Amazon", url: `https://www.amazon.com/s?k=${q}` },
    { store: "Newegg", url: `https://www.newegg.com/p/pl?d=${q}` },
    { store: "Best Buy", url: `https://www.bestbuy.com/site/searchpage.jsp?st=${q}` },
  ];
}

export default function SavedBuildPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? params.id : "";
  const [record, setRecord] = useState<SavedBuildRecord | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    async function load() {
      setError("");
      const res = await fetch(`/api/builds/${id}`);
      if (!res.ok) {
        if (!cancelled) setError(res.status === 404 ? "Saved build not found." : "Could not load build.");
        return;
      }
      const json = (await res.json()) as { data: SavedBuildRecord };
      if (!cancelled) setRecord(json.data);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="forge-page">
      <main className="forge-safe-bottom mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-5 sm:py-8 md:px-10 md:py-10">
        <button
          type="button"
          onClick={() => router.push("/builder")}
          className="w-fit text-sm font-medium text-[var(--forge-accent)] hover:underline"
        >
          ← Back to builder
        </button>

        {!record && !error ? (
          <p className="text-[var(--forge-text-muted)]">Loading…</p>
        ) : error ? (
          <p className="text-red-500 dark:text-red-400">{error}</p>
        ) : record ? (
          <>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[var(--forge-text)]">{record.name}</h1>
              <p className="mt-1 text-sm text-[var(--forge-text-muted)]">
                ${record.totalPrice} · Budget ${record.budget} · {record.usage} · Wi‑Fi preferred:{" "}
                {record.wantsWifi ? "yes" : "no"}
              </p>
              <p className="mt-1 text-xs text-[var(--forge-text-muted)]">
                Saved {new Date(record.createdAt).toLocaleString()}
              </p>
            </div>

            <section className="forge-card p-5">
              <h2 className="text-sm font-semibold text-[var(--forge-text)]">Parts</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {Object.entries(record.build).map(([slot, part]) => (
                  <li
                    key={slot}
                    className="flex gap-3 rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface-soft)] p-3"
                  >
                    <PartThumb part={part as Part} size={44} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--forge-text-muted)]">
                        {slot}
                      </p>
                      <p className="text-sm font-medium text-[var(--forge-text)]">{part.name}</p>
                      <p className="text-xs text-[var(--forge-text-muted)]">${part.price} MSRP</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {storeLinks(part.name).map((link) => (
                          <a
                            key={link.store}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-md border border-[var(--forge-border)] px-2 py-0.5 text-[11px] text-[var(--forge-accent)] transition hover:bg-[var(--forge-accent-soft)]"
                          >
                            {link.store}
                          </a>
                        ))}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {record.notes.length > 0 ? (
              <section className="forge-card p-5">
                <h2 className="text-sm font-semibold text-[var(--forge-text)]">Notes</h2>
                <ul className="mt-2 space-y-1 text-sm text-[var(--forge-text-muted)]">
                  {record.notes.map((note) => (
                    <li key={note}>• {note}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center sm:gap-4">
              <Link href="/builder" className="text-center text-sm font-medium text-[var(--forge-accent)] hover:underline">
                Edit in builder
              </Link>
              <button
                type="button"
                disabled={deleting}
                onClick={async () => {
                  if (!confirm("Delete this saved build? This cannot be undone.")) return;
                  setDeleting(true);
                  try {
                    const res = await fetch(`/api/builds/${id}`, { method: "DELETE" });
                    if (res.ok) {
                      router.push("/builder");
                    } else {
                      setError("Failed to delete build.");
                      setDeleting(false);
                    }
                  } catch {
                    setError("Failed to delete build.");
                    setDeleting(false);
                  }
                }}
                className="text-sm font-medium text-red-500 hover:underline disabled:opacity-50 dark:text-red-400"
              >
                {deleting ? "Deleting…" : "Delete build"}
              </button>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
