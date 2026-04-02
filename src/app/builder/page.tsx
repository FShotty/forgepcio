"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CustomPartSlots } from "@/components/CustomPartSlots";
import { PcBuilderBar } from "@/components/PcBuilderBar";
import { VoiceTextarea } from "@/components/VoiceTextarea";
import { parseBudgetHeuristic, parseUsageHeuristic, parseWifiHeuristic } from "@/lib/buildIntent";
import { resolveBuildSelectionFromCatalog } from "@/lib/resolveBuildSelection";
import { getCheapestOfferPrice } from "@/lib/offers";
import { serializeBuildSelectionToJson } from "@/lib/serializeBuild";
import { FpsEstimates } from "@/components/FpsEstimates";
import { BottleneckCalc } from "@/components/BottleneckCalc";
import type {
  BuildRecommendation,
  BuildSelection,
  CpuPart,
  GpuPart,
  Part,
  PartType,
  ResellerProjectRow,
  SavedBuildRecord,
  UsageProfile,
} from "@/lib/types";

const usageOptions: UsageProfile[] = ["gaming", "school", "creator", "balanced"];

const FETCH_TIMEOUT_MS = 25_000;

/** Read response as text then JSON.parse so empty or HTML error bodies don't throw `Unexpected end of JSON input`. */
async function readResponseJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text.trim()) {
    throw new Error(`Empty response from server (${response.status}).`);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`Server did not return valid JSON (${response.status}).`);
  }
}

async function fetchWithTimeout(input: string, init?: RequestInit): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(input, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

export default function BuilderPage() {
  const router = useRouter();
  const [buildName, setBuildName] = useState<string>("");
  const [budget, setBudget] = useState<string>("");
  const [usage, setUsage] = useState<UsageProfile>("gaming");
  const [wantsWifi, setWantsWifi] = useState<boolean>(true);
  const [description, setDescription] = useState("");
  const [result, setResult] = useState<BuildRecommendation | null>(null);
  const [catalog, setCatalog] = useState<Part[]>([]);
  const [manualSelections, setManualSelections] = useState<Record<string, string>>({});
  const [savedBuilds, setSavedBuilds] = useState<SavedBuildRecord[]>([]);
  const [selectedSavedId, setSelectedSavedId] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [saveMessage, setSaveMessage] = useState<string>("");
  const [refreshMessage, setRefreshMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [shareMessage, setShareMessage] = useState<string>("");
  const [sharing, setSharing] = useState<boolean>(false);
  const [resellerMessage, setResellerMessage] = useState<string>("");
  const [resellerLoading, setResellerLoading] = useState<boolean>(false);
  /** Per-part USD overrides in the breakdown (used, deals). Sent on Apply; cleared when the server returns updated prices. */
  const [partPriceOverrides, setPartPriceOverrides] = useState<Record<string, number>>({});
  const [catalogError, setCatalogError] = useState<string>("");
  /** False until first catalog fetch finishes (success or failure) — avoids a blank “nothing loaded” state. */
  const [catalogReady, setCatalogReady] = useState<boolean>(false);

  const generateAbortRef = useRef<AbortController | null>(null);
  const applyManualAbortRef = useRef<AbortController | null>(null);

  const loadSavedBuilds = useCallback(async () => {
    try {
      const response = await fetchWithTimeout("/api/builds?limit=50");
      const payload = await readResponseJson<{
        data: SavedBuildRecord[];
      }>(response);
      setSavedBuilds(payload.data ?? []);
    } catch {
      setSavedBuilds([]);
    }
  }, []);

  useEffect(() => {
    void loadSavedBuilds();
  }, [loadSavedBuilds]);

  useEffect(() => {
    if (selectedSavedId && !savedBuilds.some((b) => b.id === selectedSavedId)) {
      setSelectedSavedId("");
    }
  }, [savedBuilds, selectedSavedId]);

  const currentBuild = useMemo(
    () => (catalog.length ? resolveBuildSelectionFromCatalog(catalog, manualSelections) : null),
    [catalog, manualSelections],
  );

  const displayTotalPrice = useMemo(() => {
    if (!result) return null;
    return (Object.values(result.build) as Part[]).reduce((sum, part) => {
      const o = partPriceOverrides[part.id];
      if (o != null && Number.isFinite(o)) return sum + Math.round(o);
      return sum + getCheapestOfferPrice(part);
    }, 0);
  }, [result, partPriceOverrides]);

  const canTrackInBuilderMode = Boolean(result?.build ?? currentBuild);

  useEffect(() => {
    async function loadCatalog() {
      try {
        const response = await fetchWithTimeout("/api/catalog");
        if (!response.ok) {
          throw new Error(`Catalog request failed (${response.status}).`);
        }
        const payload = await readResponseJson<{ data: Part[] }>(response);
        setCatalog(payload.data ?? []);
        setCatalogError("");
      } catch (err) {
        setCatalog([]);
        setCatalogError(
          err instanceof Error
            ? err.name === "TimeoutError" || err.name === "AbortError"
              ? "Loading the catalog timed out. Is the dev server running? Try refreshing."
              : err.message
            : "Could not load the parts catalog.",
        );
      } finally {
        setCatalogReady(true);
      }
    }
    void loadCatalog();
  }, []);

  useEffect(() => {
    const text = description.trim();
    if (!text) return;
    const parsedBudget = parseBudgetHeuristic(text);
    if (parsedBudget != null) setBudget(String(parsedBudget));
    const usageKeywords = /\bgaming\b|games?\b|school\b|creator\b|streaming\b|blender\b|video edit/i;
    if (usageKeywords.test(text)) setUsage(parseUsageHeuristic(text));
    if (parseWifiHeuristic(text)) setWantsWifi(true);
  }, [description]);

  // Selections start empty — dropdowns show "Choose part…" until the user picks or generates.

  async function generateBuild() {
    generateAbortRef.current?.abort();
    const ctrl = new AbortController();
    generateAbortRef.current = ctrl;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcript: description.trim(),
          budget: budget === "" ? undefined : Number(budget),
          usage,
          wantsWifi,
        }),
        signal: ctrl.signal,
      });

      const data = await readResponseJson<
        | {
            data: BuildRecommendation;
            meta?: {
              applied?: { budget: number; usage: UsageProfile; wantsWifi: boolean };
            };
          }
        | { error: string }
      >(response);
      if (!response.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "Failed to generate build.");
      }
      setResult(data.data);
      if (data.meta?.applied) {
        setBudget(String(data.meta.applied.budget));
        setUsage(data.meta.applied.usage);
        setWantsWifi(data.meta.applied.wantsWifi);
      }
      setManualSelections(
        Object.fromEntries(Object.entries(data.data.build).map(([slot, part]) => [slot, part.id])),
      );
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      setResult(null);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      if (generateAbortRef.current === ctrl) generateAbortRef.current = null;
      setLoading(false);
    }
  }

  async function applyManualSelections() {
    if (!currentBuild) {
      setError("Pick a part for every slot (including CPU cooler), then apply.");
      return;
    }
    applyManualAbortRef.current?.abort();
    const ctrl = new AbortController();
    applyManualAbortRef.current = ctrl;

    setLoading(true);
    setError("");
    try {
      const budgetNum = budget.trim() === "" ? NaN : Number(budget);
      const payload: Record<string, unknown> = {
        usage,
        wantsWifi,
        selections: manualSelections,
      };
      if (Number.isFinite(budgetNum) && budgetNum >= 300 && budgetNum <= 10000) {
        payload.budget = Math.round(budgetNum);
      }
      const po = Object.fromEntries(
        Object.entries(partPriceOverrides).filter(
          ([, v]) => typeof v === "number" && Number.isFinite(v) && v >= 0,
        ),
      );
      if (Object.keys(po).length > 0) payload.priceOverrides = po;

      const response = await fetch("/api/recommend/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      const data = await readResponseJson<
        | {
            data: BuildRecommendation;
            meta?: {
              selections?: Record<string, string>;
              adjustments?: string[];
            };
          }
        | { error: string }
      >(response);
      if (!response.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "Failed to apply manual selections.");
      }
      setResult(data.data);
      setPartPriceOverrides({});
      if (data.meta?.selections) {
        setManualSelections((prev) => ({ ...prev, ...data.meta!.selections! }));
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      if (applyManualAbortRef.current === ctrl) applyManualAbortRef.current = null;
      setLoading(false);
    }
  }

  async function refreshLivePrices() {
    setRefreshing(true);
    setRefreshMessage("");
    try {
      const response = await fetch("/api/prices/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await readResponseJson<{ data: { refreshed: number } } | { error: string }>(response);
      if (!response.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "Price refresh failed.");
      }
      setRefreshMessage(`Updated ${data.data.refreshed} price snapshots (all stores).`);
    } catch (err) {
      setRefreshMessage(err instanceof Error ? err.message : "Price refresh failed.");
    } finally {
      setRefreshing(false);
    }
  }

  function effectiveCostByPartId(build: BuildSelection): Record<string, number> {
    const out: Record<string, number> = {};
    for (const part of Object.values(build) as Part[]) {
      const o = partPriceOverrides[part.id];
      out[part.id] =
        o != null && Number.isFinite(o) ? Math.round(o) : Math.round(getCheapestOfferPrice(part));
    }
    return out;
  }

  async function trackInBuilderMode() {
    setResellerMessage("");
    const build = result?.build ?? currentBuild;
    if (!build) {
      setResellerMessage("Select all parts and apply, or generate a build first.");
      return;
    }
    setResellerLoading(true);
    try {
      const buildJson = serializeBuildSelectionToJson(build);
      const res = await fetch("/api/builder-mode/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: (buildName.trim() || "Resell build").slice(0, 120),
          buildJson,
          customCostsJson: effectiveCostByPartId(build),
        }),
      });
      const json = await readResponseJson<{
        data?: ResellerProjectRow;
        error?: string;
        hint?: string;
        details?: unknown;
      }>(res);
      if (!res.ok) {
        const parts = [json.error, json.hint].filter(Boolean) as string[];
        throw new Error(parts.length ? parts.join(" — ") : "Could not create project.");
      }
      const id = json.data?.id;
      if (id) {
        router.push(`/builder-mode/${id}`);
        return;
      }
      setResellerMessage("Project created but no id returned — open Builder mode from the nav.");
    } catch (e) {
      setResellerMessage(e instanceof Error ? e.message : "Failed.");
    } finally {
      setResellerLoading(false);
    }
  }

  async function shareToCommunity() {
    setShareMessage("");
    if (!result) {
      setShareMessage("Generate a build first.");
      return;
    }
    setSharing(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: buildName.slice(0, 120),
          body: `Shared from Forge PCs — ~$${result.totalPrice} · ${usage} · Wi‑Fi: ${wantsWifi}.`,
          authorName: "Builder",
          buildJson: JSON.stringify(result.build),
        }),
      });
      const json = await readResponseJson<{ error?: string; data?: { id: string } }>(res);
      if (!res.ok) {
        throw new Error(json.error ?? "Could not share.");
      }
      setShareMessage("Posted to community.");
      if (json.data?.id) router.push(`/community/${json.data.id}`);
    } catch (e) {
      setShareMessage(e instanceof Error ? e.message : "Share failed.");
    } finally {
      setSharing(false);
    }
  }

  async function saveCurrentBuild() {
    setSaveMessage("");
    if (!result) {
      setSaveMessage("Generate a build before saving.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/builds", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: buildName || "Untitled Build",
          budget: budget === "" ? 0 : Number(budget),
          usage,
          wantsWifi,
          buildJson: JSON.stringify(result.build),
          totalPrice: result.totalPrice,
          notesJson: JSON.stringify(result.notes),
        }),
      });
      const payload = await readResponseJson<{ data: SavedBuildRecord } | { error: string }>(response);
      if (!response.ok || "error" in payload) {
        throw new Error("error" in payload ? payload.error : "Unable to save build.");
      }

      await loadSavedBuilds();
      setSelectedSavedId(payload.data.id);
      setSaveMessage("Build saved.");
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="forge-page">
      <main className="forge-safe-bottom mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-5 sm:py-8 md:gap-8 md:px-10 md:py-10">
        {!catalogReady && !catalogError ? (
          <div className="forge-card px-4 py-3 text-sm text-[var(--forge-text-muted)]">Loading catalog…</div>
        ) : null}
        {catalogError ? (
          <div
            role="alert"
            className="rounded-lg border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-800 dark:text-red-200"
          >
            {catalogError}
          </div>
        ) : null}
        <PcBuilderBar
          currentBuild={currentBuild}
          builds={savedBuilds}
          selectedSavedId={selectedSavedId}
          onSelectSavedId={setSelectedSavedId}
        />

        <section className="grid gap-5 lg:grid-cols-5 lg:gap-6">
          <div className="forge-card space-y-5 p-5 sm:p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold tracking-tight text-[var(--forge-text)]">Preferences</h2>
            <div className="space-y-4">
              <label className="block">
                <span className="forge-label">Build name</span>
                <input
                  value={buildName}
                  onChange={(event) => setBuildName(event.target.value)}
                  placeholder="e.g. My Gaming Rig"
                  className="forge-input"
                />
              </label>

              <VoiceTextarea value={description} onChange={setDescription} disabled={loading} />

              <p className="text-xs text-[var(--forge-text-muted)]">
                Optional: spoken budget and GPU preferences override the fields when you state them clearly.
              </p>

              <label className="block">
                <span className="forge-label">Budget (USD)</span>
                <input
                  type="number"
                  min={300}
                  max={10000}
                  value={budget}
                  onChange={(event) => setBudget(event.target.value)}
                  placeholder="Optional for custom builds — used for AI generate"
                  className="forge-input"
                />
              </label>
              <p className="text-xs text-[var(--forge-text-muted)]">
                Leave budget empty when you pick every part yourself — only{" "}
                <span className="font-medium text-[var(--forge-text)]">Generate build</span> needs it.
              </p>

              <label className="block">
                <span className="forge-label">Usage</span>
                <select
                  value={usage}
                  onChange={(event) => setUsage(event.target.value as UsageProfile)}
                  className="forge-input"
                >
                  {usageOptions.map((option) => (
                    <option key={option} value={option}>
                      {option[0].toUpperCase() + option.slice(1)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex min-h-[44px] items-center gap-3 text-sm text-[var(--forge-text)]">
                <input
                  type="checkbox"
                  checked={wantsWifi}
                  onChange={(event) => setWantsWifi(event.target.checked)}
                  className="h-5 w-5 shrink-0 rounded border-[var(--forge-border)] text-[var(--forge-accent)]"
                />
                Prefer Wi‑Fi motherboards
              </label>

                <button
                type="button"
                onClick={generateBuild}
                disabled={loading}
                className="forge-btn-primary forge-touch-target"
              >
                {loading ? "Generating…" : "Generate build"}
              </button>
              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
                <button type="button" onClick={saveCurrentBuild} disabled={saving} className="forge-btn-secondary sm:flex-1">
                  {saving ? "Saving…" : "Save build"}
                </button>
                <button type="button" onClick={refreshLivePrices} disabled={refreshing} className="forge-btn-secondary sm:flex-1">
                  {refreshing ? "Refreshing…" : "Refresh prices"}
                </button>
                <button type="button" onClick={shareToCommunity} disabled={sharing} className="forge-btn-ghost sm:flex-1">
                  {sharing ? "Posting…" : "Post to community"}
                </button>
              </div>

              {error ? <p className="text-sm text-red-500 dark:text-red-400">{error}</p> : null}
              {saveMessage ? (
                <p className="text-sm text-[var(--forge-accent)]">{saveMessage}</p>
              ) : null}
              {refreshMessage ? (
                <p className="text-sm text-[var(--forge-text-muted)]">{refreshMessage}</p>
              ) : null}
              {shareMessage ? (
                <p className="text-sm text-[var(--forge-purple)]">{shareMessage}</p>
              ) : null}
            </div>
          </div>

          <div className="forge-card p-5 sm:p-6 lg:col-span-3">
            <h2 className="text-lg font-semibold tracking-tight text-[var(--forge-text)]">Custom build</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--forge-text-muted)]">
              Pick parts below, apply when ready, then open Builder mode to log real costs and profit.
            </p>

            <div className="mt-4">
              <CustomPartSlots
                catalog={catalog}
                manualSelections={manualSelections}
                onChange={(slot, partId) =>
                  setManualSelections((prev) => ({ ...prev, [slot]: partId }))
                }
                onApply={applyManualSelections}
                loading={loading}
              />
            </div>

            <div className="mt-5 rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface-soft)] p-5">
              <h3 className="text-sm font-semibold text-[var(--forge-text)]">
                Builder mode
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--forge-text-muted)]">
                Send this build to your reseller collection to track costs and profit margins.
              </p>
              <button
                type="button"
                onClick={() => void trackInBuilderMode()}
                disabled={resellerLoading || !canTrackInBuilderMode}
                className="forge-btn-secondary mt-3 w-full sm:w-auto"
              >
                {resellerLoading ? "Opening…" : "Track in Builder mode"}
              </button>
              {!canTrackInBuilderMode ? (
                <p className="mt-2 text-xs text-[var(--forge-text-muted)]">
                  Generate a build or pick every slot (including cooler) and apply, then you can track.
                </p>
              ) : null}
              {resellerMessage ? (
                <p className="mt-2 text-sm text-red-500 dark:text-red-400">{resellerMessage}</p>
              ) : null}
            </div>

            {!result ? (
              <p className="mt-4 text-sm leading-relaxed text-[var(--forge-text-muted)]">
                Pick parts above and tap <strong className="text-[var(--forge-text)]">Apply custom parts</strong> — no
                budget required. Or use the left panel to generate from a description.
              </p>
            ) : (
              <div className="mt-5 space-y-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-lg font-semibold tracking-tight text-[var(--forge-text)]">Recommendation</h3>
                  <p className="font-mono text-lg font-semibold tabular-nums text-[var(--forge-accent)]">
                    ${displayTotalPrice ?? result.totalPrice}
                    <span className="ml-1 text-xs font-normal text-[var(--forge-text-muted)]">total</span>
                  </p>
                </div>

                {Object.keys(partPriceOverrides).length > 0 && (
                  <p className="text-xs text-[var(--forge-text-muted)]">
                    Includes your price edits — tap <strong>Apply custom parts</strong> to sync.
                  </p>
                )}

                <div className="rounded-lg border border-[var(--forge-border)] overflow-hidden">
                  <div>
                    {Object.entries(result.build).map(([slot, part], idx) => {
                      const offers = result.offersByPartId[part.id];
                      const refPrice = getCheapestOfferPrice(part);
                      const draft = partPriceOverrides[part.id];
                      return (
                        <div
                          key={slot}
                          className={`flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-3 sm:py-3 ${idx % 2 === 0 ? "bg-[var(--forge-surface-soft)]" : ""}`}
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                            <span className="w-16 shrink-0 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--forge-accent)] sm:w-[70px]">
                              {slot}
                            </span>
                            <span className="min-w-0 flex-1 text-sm leading-snug text-[var(--forge-text)] sm:truncate">
                              {part.name}
                            </span>
                            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                              <span className="text-[11px] text-[var(--forge-text-muted)]">
                                Ref. <span className="tabular-nums">${refPrice}</span>
                              </span>
                              <label className="flex items-center gap-1 text-[11px] text-[var(--forge-text-muted)]">
                                <span className="shrink-0">Your $</span>
                                <input
                                  type="number"
                                  min={0}
                                  step={1}
                                  className="forge-input w-24 py-1 text-sm tabular-nums"
                                  value={draft != null && Number.isFinite(draft) ? String(Math.round(draft)) : ""}
                                  placeholder={String(refPrice)}
                                  onChange={(e) => {
                                    const raw = e.target.value.trim();
                                    if (raw === "") {
                                      setPartPriceOverrides((prev) => {
                                        const next = { ...prev };
                                        delete next[part.id];
                                        return next;
                                      });
                                      return;
                                    }
                                    const n = Number(raw);
                                    if (!Number.isFinite(n) || n < 0) return;
                                    setPartPriceOverrides((prev) => ({ ...prev, [part.id]: Math.round(n) }));
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-wrap gap-1 pl-0 sm:pl-0 sm:justify-end">
                            {(offers ?? []).map((offer) => (
                              <a
                                key={`${part.id}-${offer.store}`}
                                href={offer.affiliateUrl ?? offer.url}
                                target="_blank"
                                rel="noreferrer"
                                title={`Search on ${offer.store}`}
                                className="rounded-md border border-[var(--forge-border)] px-1.5 py-0.5 text-[10px] capitalize text-[var(--forge-accent)] transition hover:bg-[var(--forge-accent-soft)]"
                              >
                                {offer.store === "bestbuy" ? "Best Buy" : offer.store}
                              </a>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="border-t border-[var(--forge-border)] bg-[var(--forge-surface-soft)] px-4 py-2.5 text-xs text-[var(--forge-text-muted)]">
                    Reference prices are catalog estimates — use &quot;Your $&quot; for used/sale prices, then apply to update.
                  </div>
                </div>

                {/* Bottleneck Calculator */}
                <BottleneckCalc cpu={result.build.cpu as CpuPart} gpu={result.build.gpu as GpuPart} />

                {/* FPS Estimates */}
                <FpsEstimates gpu={result.build.gpu as GpuPart} />

                {/* Notes */}
                {result.notes.length > 0 && (
                  <div className="rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface-soft)] p-4">
                    <h3 className="text-xs font-medium uppercase tracking-wide text-[var(--forge-text-muted)]">
                      Notes
                    </h3>
                    <ul className="mt-2 space-y-1 text-sm leading-relaxed text-[var(--forge-text-muted)]">
                      {result.notes.map((note) => (
                        <li key={note}>• {note}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
