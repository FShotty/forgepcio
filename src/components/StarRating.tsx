"use client";

import { useState } from "react";

interface Props {
  buildId: string;
  avgRating: number;
  ratingCount: number;
}

function Star({ filled, half, hovered, onMouseEnter, onMouseLeave, onClick }: {
  filled: boolean;
  half: boolean;
  hovered: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClick: () => void;
}) {
  const color = hovered
    ? "text-yellow-300"
    : filled
      ? "text-yellow-400"
      : half
        ? "text-yellow-400"
        : "text-[var(--forge-border)]";

  return (
    <button
      type="button"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      className={`${color} transition-colors p-0.5`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        {half && !hovered ? (
          <>
            <defs>
              <linearGradient id={`half-${Math.random()}`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="50%" stopColor="currentColor" />
                <stop offset="50%" stopColor="var(--forge-border)" />
              </linearGradient>
            </defs>
            <path
              d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l6.91-1.01L12 2z"
              fill="currentColor"
            />
          </>
        ) : (
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l6.91-1.01L12 2z" />
        )}
      </svg>
    </button>
  );
}

export function StarRating({ buildId, avgRating, ratingCount }: Props) {
  const [hover, setHover] = useState(0);
  const [current, setCurrent] = useState(avgRating);
  const [count, setCount] = useState(ratingCount);
  const [submitting, setSubmitting] = useState(false);

  async function rate(score: number) {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/community/builds/${buildId}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score }),
      });
      const json = (await res.json()) as { data?: { avgRating: number; ratingCount: number } };
      if (json.data) {
        setCurrent(json.data.avgRating);
        setCount(json.data.ratingCount);
      }
    } catch {
      // silent
    } finally {
      setSubmitting(false);
    }
  }

  const display = hover || current;

  return (
    <div className="flex items-center gap-2">
      <div className="flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            filled={i <= Math.floor(display)}
            half={!hover && i === Math.ceil(display) && display % 1 >= 0.3}
            hovered={hover >= i}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => {}}
            onClick={() => rate(i)}
          />
        ))}
      </div>
      <span className="text-xs text-[var(--forge-text-muted)]">
        {current > 0 ? current.toFixed(1) : "—"} ({count})
      </span>
    </div>
  );
}
