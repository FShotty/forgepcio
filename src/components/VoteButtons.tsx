"use client";

import { useState } from "react";

interface Props {
  postId: string;
  upvotes: number;
  downvotes: number;
}

export function VoteButtons({ postId, upvotes: initUp, downvotes: initDown }: Props) {
  const [up, setUp] = useState(initUp);
  const [down, setDown] = useState(initDown);
  const [voting, setVoting] = useState(false);

  async function vote(value: 1 | -1) {
    if (voting) return;
    setVoting(true);
    try {
      const res = await fetch("/api/community/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, value }),
      });
      const json = (await res.json()) as { data?: { upvotes: number; downvotes: number } };
      if (json.data) {
        setUp(json.data.upvotes);
        setDown(json.data.downvotes);
      }
    } catch {
      // silent
    } finally {
      setVoting(false);
    }
  }

  const score = up - down;

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => vote(1)}
        disabled={voting}
        className="forge-touch-target min-h-10 min-w-10 rounded-lg p-2 hover:bg-emerald-500/10 text-[var(--forge-text-muted)] hover:text-emerald-500 transition-colors sm:min-h-0 sm:min-w-0 sm:rounded sm:p-1"
        title="Upvote"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
      <span className={`text-xs font-bold tabular-nums min-w-[20px] text-center ${score > 0 ? "text-emerald-500" : score < 0 ? "text-red-400" : "text-[var(--forge-text-muted)]"}`}>
        {score}
      </span>
      <button
        type="button"
        onClick={() => vote(-1)}
        disabled={voting}
        className="forge-touch-target min-h-10 min-w-10 rounded-lg p-2 hover:bg-red-500/10 text-[var(--forge-text-muted)] hover:text-red-400 transition-colors sm:min-h-0 sm:min-w-0 sm:rounded sm:p-1"
        title="Downvote"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </button>
    </div>
  );
}
