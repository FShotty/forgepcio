"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PartThumb } from "@/components/PartThumb";
import { ImageUpload } from "@/components/ImageUpload";
import { VoteButtons } from "@/components/VoteButtons";
import { withMigratedCooler } from "@/lib/coolerPick";
import type { BuildSelection, CommunityPostRow, Part } from "@/lib/types";

function depthFor(post: CommunityPostRow, byId: Map<string, CommunityPostRow>): number {
  if (!post.parentId) return 0;
  const parent = byId.get(post.parentId);
  if (!parent) return 0;
  return 1 + depthFor(parent, byId);
}

export default function ThreadPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const id = typeof params.id === "string" ? params.id : "";
  const [posts, setPosts] = useState<CommunityPostRow[]>([]);
  const [replyBody, setReplyBody] = useState("");
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyImages, setReplyImages] = useState<string[]>([]);
  const [parentId, setParentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!id) return;
    const res = await fetch(`/api/community/${id}`);
    if (!res.ok) {
      setError("Thread not found.");
      return;
    }
    const json = (await res.json()) as { data: { posts: CommunityPostRow[] } };
    setPosts(json.data?.posts ?? []);
    setError("");
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (posts[0]?.id) {
      setParentId((current) => current ?? posts[0].id);
    }
  }, [posts]);

  const byId = useMemo(() => new Map(posts.map((p) => [p.id, p])), [posts]);

  async function submitReply(e: React.FormEvent) {
    e.preventDefault();
    if (!parentId) {
      setError("Pick a post to reply to.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentId,
          body: replyBody,
          authorName: replyAuthor || undefined,
          images: replyImages.length > 0 ? replyImages : undefined,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Reply failed.");
      setReplyBody("");
      setReplyImages([]);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  const root = posts[0];

  return (
    <div className="forge-page">
      <main className="forge-safe-bottom mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-8 sm:gap-6 sm:px-5 sm:py-10 md:px-10">
        <button
          type="button"
          onClick={() => router.push("/community")}
          className="w-fit text-sm font-medium text-[var(--forge-accent)] hover:underline"
        >
          ← All threads
        </button>

        {!root ? (
          <p className="text-[var(--forge-text-muted)]">{error || "Loading…"}</p>
        ) : (
          <>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[var(--forge-text)]">
                {root.title ?? "Thread"}
              </h1>
              <p className="mt-1 text-xs text-[var(--forge-text-muted)]">
                {root.authorName} · {new Date(root.createdAt).toLocaleString()}
              </p>
            </div>

            <ul className="space-y-3">
              {posts.map((post) => {
                const depth = depthFor(post, byId);
                let build: BuildSelection | null = null;
                if (post.buildJson) {
                  try {
                    build = withMigratedCooler(JSON.parse(post.buildJson) as unknown) ?? null;
                  } catch {
                    build = null;
                  }
                }
                return (
                  <li
                    key={post.id}
                    style={{ marginLeft: Math.min(depth, 4) * 10 }}
                    className="forge-card flex flex-col overflow-hidden sm:flex-row sm:items-stretch"
                  >
                    <div className="flex flex-row items-center justify-center border-b border-[var(--forge-border)] bg-[var(--forge-surface-soft)] px-3 py-2 sm:flex-col sm:border-b-0 sm:border-r sm:px-2 sm:py-3">
                      <VoteButtons postId={post.id} upvotes={post.upvotes} downvotes={post.downvotes} />
                    </div>
                    <div className="flex-1 p-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--forge-text)]">
                        {post.body}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setParentId(post.id);
                          setError("");
                        }}
                        className="forge-touch-target min-h-10 shrink-0 self-start rounded-lg px-2 text-sm font-medium text-[var(--forge-accent)] hover:underline sm:min-h-0 sm:self-auto sm:px-0 sm:text-xs"
                      >
                        Reply
                      </button>
                    </div>
                    <p className="mt-2 text-xs text-[var(--forge-text-muted)]">
                      {post.authorName} · {new Date(post.createdAt).toLocaleString()}
                    </p>
                    {post.images?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {post.images.map((url) => (
                          <img
                            key={url}
                            src={url}
                            alt=""
                            className="h-32 w-auto rounded-lg border border-[var(--forge-border)] object-cover cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => window.open(url, "_blank")}
                          />
                        ))}
                      </div>
                    )}
                    {build ? (
                      <div className="mt-3 rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface-soft)] p-3">
                        <p className="mb-2 text-xs font-medium text-[var(--forge-text-muted)]">
                          Parts in this build
                        </p>
                        <ul className="grid gap-2 sm:grid-cols-2">
                          {Object.entries(build).map(([slot, part]) => (
                            <li key={slot} className="flex items-center gap-2 text-xs text-[var(--forge-text)]">
                              <PartThumb part={part as Part} size={36} />
                              <span>
                                <span className="text-[var(--forge-text-muted)]">{slot}: </span>
                                {part.name}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>

            <form onSubmit={submitReply} className="forge-card space-y-3 p-4 sm:p-5">
              <h2 className="text-sm font-semibold text-[var(--forge-text)]">Reply</h2>
              {sessionStatus !== "loading" && session?.user ? (
                <p className="text-xs text-[var(--forge-text-muted)]">
                  Posting as{" "}
                  <span className="font-mono text-[var(--forge-text)]">@{session.user.forgeTag}</span>
                  {replyAuthor.trim() ? ` (${replyAuthor.trim()})` : ""}. Replying to:{" "}
                  <span className="text-[var(--forge-accent)]">
                    {parentId
                      ? (() => {
                          const b = byId.get(parentId)?.body ?? "";
                          return b.length > 48 ? `${b.slice(0, 48)}…` : b;
                        })()
                      : "Choose a post"}
                  </span>
                </p>
              ) : (
                <p className="text-xs text-[var(--forge-text-muted)]">
                  Guest replies show as Guest unless you add a name. Replying to:{" "}
                  <span className="text-[var(--forge-accent)]">
                    {parentId
                      ? (() => {
                          const b = byId.get(parentId)?.body ?? "";
                          return b.length > 48 ? `${b.slice(0, 48)}…` : b;
                        })()
                      : "Choose a post"}
                  </span>
                </p>
              )}
              <textarea
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                rows={3}
                placeholder="Write your reply…"
                className="forge-input min-h-[80px]"
                required
              />
              <ImageUpload images={replyImages} onChange={setReplyImages} max={5} />
              <input
                placeholder={session?.user ? "Override display name (optional)" : "Display name (optional)"}
                value={replyAuthor}
                onChange={(e) => setReplyAuthor(e.target.value)}
                className="forge-input"
              />
              <button
                type="submit"
                disabled={loading || !parentId}
                className="forge-btn-primary forge-touch-target"
              >
                {loading ? "Posting…" : "Post reply"}
              </button>
              {error ? <p className="text-sm text-red-500 dark:text-red-400">{error}</p> : null}
            </form>

            <p className="text-center text-xs text-[var(--forge-text-muted)]">
              <Link href="/builder" className="font-medium text-[var(--forge-accent)] hover:underline">
                Open builder
              </Link>
            </p>
          </>
        )}
      </main>
    </div>
  );
}
