"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ImageUpload } from "@/components/ImageUpload";
import { ResellerProjectProfitViz } from "@/components/reseller/ResellerProjectProfitViz";
import { computeResellerTotals } from "@/lib/resellerProject";
import type { BuildSelection, ResellerExtraExpense, ResellerProjectRow } from "@/lib/types";

const SLOTS: (keyof BuildSelection)[] = [
  "cpu",
  "cooler",
  "gpu",
  "motherboard",
  "ram",
  "storage",
  "psu",
  "case",
];

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export default function BuilderModeProjectPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? params.id : "";

  const [row, setRow] = useState<ResellerProjectRow | null>(null);
  const [name, setName] = useState("");
  const [customCosts, setCustomCosts] = useState<Record<string, number>>({});
  const [extras, setExtras] = useState<ResellerExtraExpense[]>([]);
  const [salePrice, setSalePrice] = useState("");
  const [soldAt, setSoldAt] = useState("");
  const [notes, setNotes] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [imageDraft, setImageDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!id) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/builder-mode/projects/${id}`);
      const json = (await res.json()) as { data?: ResellerProjectRow; error?: string };
      if (!res.ok) throw new Error(json.error ?? "Not found");
      const r = json.data;
      if (!r) throw new Error("Invalid response");
      setRow(r);
      setName(r.name);
      const costs: Record<string, number> = { ...r.customCosts };
      for (const slot of SLOTS) {
        const part = r.build[slot];
        if (costs[part.id] === undefined) costs[part.id] = part.price;
      }
      setCustomCosts(costs);
      setExtras(r.extraExpenses.length ? r.extraExpenses : []);
      setSalePrice(r.salePrice != null ? String(r.salePrice) : "");
      setSoldAt(r.soldAt ? r.soldAt.slice(0, 16) : "");
      setNotes(r.notes ?? "");
      setImages(r.images ?? []);
      setImageDraft("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
      setRow(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const totals = useMemo(() => {
    if (!row) return null;
    const sp = salePrice.trim() === "" ? null : Math.round(Number(salePrice));
    const validSp = sp != null && !Number.isNaN(sp) ? sp : null;
    return computeResellerTotals(row.build, customCosts, extras, validSp);
  }, [row, customCosts, extras, salePrice]);

  async function save() {
    if (!id || !row) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const sp = salePrice.trim() === "" ? null : Math.round(Number(salePrice));
      if (sp !== null && Number.isNaN(sp)) {
        setError("Sale price must be a number.");
        setSaving(false);
        return;
      }
      let soldIso: string | null = null;
      if (soldAt.trim() !== "") {
        const d = new Date(soldAt);
        if (Number.isNaN(d.getTime())) {
          setError("Invalid sale date.");
          setSaving(false);
          return;
        }
        soldIso = d.toISOString();
      }
      const res = await fetch(`/api/builder-mode/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || row.name,
          customCostsJson: customCosts,
          extraExpensesJson: extras,
          images,
          salePrice: sp,
          soldAt: soldIso,
          notes: notes.trim() || null,
        }),
      });
      const json = (await res.json()) as { data?: ResellerProjectRow; error?: string };
      if (!res.ok) throw new Error(json.error ?? "Save failed");
      if (json.data) {
        setRow(json.data);
        setMessage("Saved.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!id || !confirm("Delete this project from your collection?")) return;
    try {
      const res = await fetch(`/api/builder-mode/projects/${id}`, { method: "DELETE" });
      if (res.ok) router.push("/builder-mode");
    } catch {
      setError("Could not delete.");
    }
  }

  function addExtra() {
    setExtras((prev) => [...prev, { id: crypto.randomUUID(), label: "", amount: 0 }]);
  }

  function updateExtra(i: number, patch: Partial<ResellerExtraExpense>) {
    setExtras((prev) => prev.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  }

  function removeExtra(i: number) {
    setExtras((prev) => prev.filter((_, j) => j !== i));
  }

  if (loading) {
    return (
      <div className="forge-page px-4 py-10">
        <p className="text-sm text-[var(--forge-text-muted)]">Loading…</p>
      </div>
    );
  }

  if (!row) {
    return (
      <div className="forge-page px-4 py-10">
        <p className="text-sm text-red-500">{error || "Project not found."}</p>
        <Link href="/builder-mode" className="mt-4 inline-block text-sm text-[var(--forge-accent)] hover:underline">
          ← Back to Builder mode
        </Link>
      </div>
    );
  }

  return (
    <div className="forge-page">
      <main className="forge-safe-bottom mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-5 md:max-w-4xl md:px-10 md:py-10">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/builder-mode" className="text-sm font-medium text-[var(--forge-accent)] hover:underline">
            ← Collection
          </Link>
        </div>

        <div>
          <label className="block">
            <span className="forge-label">Project name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="forge-input" />
          </label>
        </div>

        {totals ? <ResellerProjectProfitViz totals={totals} /> : null}

        <section className="forge-card space-y-4 p-5">
          <h2 className="text-sm font-semibold text-[var(--forge-text)]">Your cost per part</h2>
          <p className="text-xs text-[var(--forge-text-muted)]">
            Replace catalog reference prices with what you actually paid (deals, used, wholesale).
          </p>
          <ul className="space-y-3">
            {SLOTS.map((slot) => {
              const part = row.build[slot];
              return (
                <li key={slot} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                  <span className="w-28 shrink-0 text-xs font-semibold uppercase tracking-wide text-[var(--forge-text-muted)]">
                    {slot}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-[var(--forge-text)]">{part.name}</span>
                  <div className="flex items-center gap-2 sm:w-40">
                    <span className="text-xs text-[var(--forge-text-muted)]">Ref {fmt(part.price)}</span>
                  </div>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    className="forge-input sm:w-32"
                    value={customCosts[part.id] ?? part.price}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setCustomCosts((c) => ({ ...c, [part.id]: Number.isNaN(v) ? 0 : v }));
                    }}
                  />
                </li>
              );
            })}
          </ul>
        </section>

        <section className="forge-card space-y-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[var(--forge-text)]">Extra expenses</h2>
            <button type="button" onClick={addExtra} className="text-xs font-medium text-[var(--forge-accent)] hover:underline">
              + Add line
            </button>
          </div>
          <p className="text-xs text-[var(--forge-text-muted)]">Thermal paste, cables, Windows license, shipping, your time flat fee, etc.</p>
          {extras.length === 0 ? (
            <p className="text-sm text-[var(--forge-text-muted)]">None yet.</p>
          ) : (
            <ul className="space-y-2">
              {extras.map((ex, i) => (
                <li key={ex.id} className="flex flex-wrap items-end gap-2">
                  <input
                    placeholder="Label"
                    className="forge-input min-w-[140px] flex-1"
                    value={ex.label}
                    onChange={(e) => updateExtra(i, { label: e.target.value })}
                  />
                  <input
                    type="number"
                    min={0}
                    className="forge-input w-28"
                    value={ex.amount || ""}
                    onChange={(e) => updateExtra(i, { amount: Number(e.target.value) || 0 })}
                  />
                  <button
                    type="button"
                    onClick={() => removeExtra(i)}
                    className="rounded-lg px-2 py-2 text-xs text-red-500 hover:bg-red-500/10"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="forge-card space-y-4 p-5">
          <h2 className="text-sm font-semibold text-[var(--forge-text)]">Photos</h2>
          <p className="text-xs text-[var(--forge-text-muted)]">
            Upload photos of the finished build, part receipts, or listing shots. You can also paste an image URL below.
          </p>
          <ImageUpload images={images} onChange={setImages} max={24} />
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              className="forge-input min-w-0 flex-1"
              placeholder="Or paste an HTTPS image URL…"
              value={imageDraft}
              onChange={(e) => setImageDraft(e.target.value)}
            />
            <button
              type="button"
              className="forge-btn-secondary shrink-0"
              onClick={() => {
                const u = imageDraft.trim();
                if (!u.startsWith("https://")) return;
                if (images.includes(u)) return;
                if (images.length >= 24) return;
                setImages((prev) => [...prev, u]);
                setImageDraft("");
              }}
            >
              Add URL
            </button>
          </div>
        </section>

        <section className="forge-card space-y-4 p-5">
          <h2 className="text-sm font-semibold text-[var(--forge-text)]">Sale</h2>
          <label className="block">
            <span className="forge-label">Sale price (USD)</span>
            <input
              type="number"
              min={0}
              className="forge-input"
              placeholder="When sold"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="forge-label">Sale date (optional)</span>
            <input
              type="datetime-local"
              className="forge-input"
              value={soldAt}
              onChange={(e) => setSoldAt(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="forge-label">Notes</span>
            <textarea
              rows={3}
              className="forge-input min-h-[80px]"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Buyer, marketplace, SKU…"
            />
          </label>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button type="button" onClick={() => void save()} disabled={saving} className="forge-btn-primary min-h-12 rounded-lg">
            {saving ? "Saving…" : "Save project"}
          </button>
          <button type="button" onClick={remove} className="forge-btn-secondary min-h-12 rounded-lg text-red-600 dark:text-red-400">
            Delete project
          </button>
        </div>
        {message ? <p className="text-sm text-emerald-600 dark:text-emerald-400">{message}</p> : null}
        {error ? <p className="text-sm text-red-500">{error}</p> : null}
      </main>
    </div>
  );
}
