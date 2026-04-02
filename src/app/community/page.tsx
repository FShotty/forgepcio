"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { ImageUpload } from "@/components/ImageUpload";
import { StarRating } from "@/components/StarRating";
import { VoteButtons } from "@/components/VoteButtons";
import type { CommunityThreadSummary, CompletedBuildRow } from "@/lib/types";

type Tab = "threads" | "builds";

export default function CommunityPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [tab, setTab] = useState<Tab>("threads");
  const [threads, setThreads] = useState<CommunityThreadSummary[]>([]);
  const [completedBuilds, setCompletedBuilds] = useState<CompletedBuildRow[]>([]);

  /* Thread form */
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [threadImages, setThreadImages] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  /* Completed build form */
  const [cbTitle, setCbTitle] = useState("");
  const [cbDesc, setCbDesc] = useState("");
  const [cbAuthor, setCbAuthor] = useState("");
  const [cbImages, setCbImages] = useState<string[]>([]);
  const [cbMessage, setCbMessage] = useState("");
  const [cbLoading, setCbLoading] = useState(false);

  async function loadThreads() {
    const res = await fetch("/api/community");
    const json = (await res.json()) as { data: CommunityThreadSummary[] };
    setThreads(json.data ?? []);
  }

  async function loadBuilds() {
    const res = await fetch("/api/community/builds");
    const json = (await res.json()) as { data: CompletedBuildRow[] };
    setCompletedBuilds(json.data ?? []);
  }

  useEffect(() => {
    void loadThreads();
    void loadBuilds();
  }, []);

  async function createThread(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          authorName: authorName || undefined,
          images: threadImages.length > 0 ? threadImages : undefined,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Could not create thread.");
      setTitle("");
      setBody("");
      setThreadImages([]);
      setMessage("Thread posted.");
      await loadThreads();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function createCompletedBuild(event: React.FormEvent) {
    event.preventDefault();
    if (cbImages.length === 0) {
      setCbMessage("Add at least one image of your build.");
      return;
    }
    setCbLoading(true);
    setCbMessage("");
    try {
      const res = await fetch("/api/community/builds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cbTitle,
          description: cbDesc,
          authorName: cbAuthor || undefined,
          images: cbImages,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Could not post build.");
      setCbTitle("");
      setCbDesc("");
      setCbImages([]);
      setCbMessage("Build posted!");
      await loadBuilds();
    } catch (e) {
      setCbMessage(e instanceof Error ? e.message : "Error");
    } finally {
      setCbLoading(false);
    }
  }

  return (
    <div className="forge-page">
      <main className="forge-safe-bottom mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-8 sm:gap-6 sm:px-5 sm:py-10 md:px-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--forge-text)] sm:text-3xl">Community</h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--forge-text-muted)] sm:text-base">
            Share builds, ideas, and questions.
          </p>
        </div>

        <div className="flex border-b border-[var(--forge-border)]">
          {(["threads", "builds"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-medium transition ${
                tab === t
                  ? "border-b-2 border-[var(--forge-accent)] text-[var(--forge-accent)]"
                  : "text-[var(--forge-text-muted)] hover:text-[var(--forge-text)]"
              }`}
            >
              {t === "threads" ? "Threads" : "Completed Builds"}
            </button>
          ))}
        </div>

        {/* ─── THREADS TAB ─── */}
        {tab === "threads" && (
          <>
            <form onSubmit={createThread} className="forge-card space-y-4 p-5 sm:p-6">
              <h2 className="text-base font-semibold text-[var(--forge-text)]">New thread</h2>
              {sessionStatus !== "loading" && session?.user ? (
                <p className="text-xs text-[var(--forge-text-muted)]">
                  Posting as{" "}
                  <span className="font-mono text-[var(--forge-text)]">@{session.user.forgeTag}</span>
                  {authorName.trim() ? ` (${authorName.trim()})` : ""}.{" "}
                  <Link href="/register" className="text-[var(--forge-accent)] hover:underline">
                    Another account?
                  </Link>
                </p>
              ) : (
                <p className="text-xs text-[var(--forge-text-muted)]">
                  Guest mode: threads show as <span className="font-medium text-[var(--forge-text)]">Guest</span>{" "}
                  unless you set a display name.{" "}
                  <Link href="/sign-in?callbackUrl=/community" className="text-[var(--forge-accent)] hover:underline">
                    Sign in
                  </Link>{" "}
                  for your <span className="font-mono">@forge tag</span>.
                </p>
              )}
              <input
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="forge-input"
                required
                minLength={3}
              />
              <textarea
                placeholder="Describe your build, budget, or question…"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                className="forge-input min-h-[100px]"
                required
              />
              <ImageUpload images={threadImages} onChange={setThreadImages} max={5} />
              <input
                placeholder={session?.user ? "Override display name (optional)" : "Display name (optional)"}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="forge-input"
              />
              <button type="submit" disabled={loading} className="forge-btn-primary">
                {loading ? "Posting…" : "Post thread"}
              </button>
              {message && <p className="text-sm text-[var(--forge-accent)]">{message}</p>}
            </form>

            <section>
              <h2 className="mb-3 text-base font-semibold text-[var(--forge-text)]">Threads</h2>
              <ul className="space-y-3">
                {threads.length === 0 ? (
                  <li className="text-sm text-[var(--forge-text-muted)]">No threads yet. Be the first.</li>
                ) : (
                  threads.map((t) => (
                    <li
                      key={t.id}
                      className="forge-card forge-card-interactive flex flex-col overflow-hidden sm:flex-row sm:items-stretch"
                    >
                      <div className="flex flex-row items-center justify-center border-b border-[var(--forge-border)] bg-[var(--forge-surface-soft)] px-3 py-2 sm:flex-col sm:justify-center sm:border-b-0 sm:border-r sm:py-4">
                        <VoteButtons postId={t.id} upvotes={t.upvotes} downvotes={t.downvotes} />
                      </div>
                      <Link href={`/community/${t.id}`} className="block flex-1 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-medium text-[var(--forge-text)]">{t.title}</span>
                          {t.hasBuild && (
                            <span
                              className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide"
                              style={{ background: "var(--forge-accent-soft)", color: "var(--forge-accent)" }}
                            >
                              build
                            </span>
                          )}
                        </div>
                        <p className="mt-1 line-clamp-2 text-sm text-[var(--forge-text-muted)]">{t.body}</p>
                        <p className="mt-2 text-xs text-[var(--forge-text-muted)]">
                          {t.authorName} · {t.replyCount} replies · {new Date(t.createdAt).toLocaleString()}
                        </p>
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            </section>
          </>
        )}

        {/* ─── COMPLETED BUILDS TAB ─── */}
        {tab === "builds" && (
          <>
            <form onSubmit={createCompletedBuild} className="forge-card space-y-4 p-5 sm:p-6">
              <h2 className="text-base font-semibold text-[var(--forge-text)]">Share your completed build</h2>
              <input
                placeholder="Build title (e.g. My RTX 5090 Dream Machine)"
                value={cbTitle}
                onChange={(e) => setCbTitle(e.target.value)}
                className="forge-input"
                required
                minLength={3}
              />
              <textarea
                placeholder="Tell us about your build — specs, experience, what you'd change…"
                value={cbDesc}
                onChange={(e) => setCbDesc(e.target.value)}
                rows={4}
                className="forge-input min-h-[100px]"
                required
              />
              <div>
                <p className="forge-label mb-2">Photos of your build (at least 1)</p>
                <ImageUpload images={cbImages} onChange={setCbImages} max={5} />
              </div>
              <input
                placeholder="Display name (optional)"
                value={cbAuthor}
                onChange={(e) => setCbAuthor(e.target.value)}
                className="forge-input"
              />
              <button type="submit" disabled={cbLoading} className="forge-btn-primary">
                {cbLoading ? "Posting…" : "Share build"}
              </button>
              {cbMessage && <p className="text-sm text-[var(--forge-accent)]">{cbMessage}</p>}
            </form>

            <section>
              <h2 className="mb-3 text-base font-semibold text-[var(--forge-text)]">Completed Builds</h2>
              {completedBuilds.length === 0 ? (
                <p className="text-sm text-[var(--forge-text-muted)]">No completed builds yet. Be the first to share!</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {completedBuilds.map((b) => (
                    <div key={b.id} className="forge-card forge-card-interactive overflow-hidden">
                      {/* Image gallery */}
                      {b.images.length > 0 && (
                        <div className="relative aspect-video overflow-hidden bg-black">
                          <img
                            src={b.images[0]}
                            alt={b.title}
                            className="w-full h-full object-cover"
                          />
                          {b.images.length > 1 && (
                            <span className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white">
                              +{b.images.length - 1} more
                            </span>
                          )}
                        </div>
                      )}
                      <div className="p-4 space-y-2">
                        <h3 className="font-semibold text-[var(--forge-text)] leading-tight">{b.title}</h3>
                        <p className="text-sm text-[var(--forge-text-muted)] line-clamp-3">{b.description}</p>
                        <StarRating buildId={b.id} avgRating={b.avgRating} ratingCount={b.ratingCount} />
                        <p className="text-xs text-[var(--forge-text-muted)]">
                          {b.authorName} · {new Date(b.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
