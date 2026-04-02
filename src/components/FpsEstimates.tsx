"use client";

import { useState } from "react";
import type { GpuPart } from "@/lib/types";

type Resolution = "1080p" | "1440p";

interface GameFps {
  name: string;
  cover: string;
  fallbackGradient: string;
  fps: Record<Resolution, (tier: number) => number>;
}

function gpuTierFromPrice(gpu: GpuPart): number {
  const pr = gpu.price;
  if (pr < 150) return 10;
  if (pr < 220) return 25;
  if (pr < 300) return 45;
  if (pr < 420) return 58;
  if (pr < 550) return 70;
  if (pr < 750) return 82;
  if (pr < 1000) return 90;
  return 95 + Math.min(gpu.vramGb / 8, 5);
}

function lerp(tier: number, low: number, high: number): number {
  const t = Math.max(0, Math.min(tier / 100, 1));
  return Math.round(low + t * (high - low));
}

const igdb = (id: string) =>
  `https://images.igdb.com/igdb/image/upload/t_cover_big_2x/${id}.jpg`;

const steamLib = (appId: number) =>
  `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900_2x.jpg`;

const GAMES: GameFps[] = [
  {
    name: "Fortnite",
    cover: igdb("co2ekt"),
    fallbackGradient: "from-blue-600 to-indigo-900",
    fps: {
      "1080p": (t) => lerp(t, 35, 300),
      "1440p": (t) => lerp(t, 22, 210),
    },
  },
  {
    name: "Minecraft",
    cover: igdb("co49x5"),
    fallbackGradient: "from-green-700 to-emerald-900",
    fps: {
      "1080p": (t) => lerp(t, 60, 500),
      "1440p": (t) => lerp(t, 40, 380),
    },
  },
  {
    name: "Overwatch 2",
    cover: steamLib(2357570),
    fallbackGradient: "from-orange-500 to-red-700",
    fps: {
      "1080p": (t) => lerp(t, 40, 340),
      "1440p": (t) => lerp(t, 28, 240),
    },
  },
  {
    name: "Warzone",
    cover: steamLib(1962663),
    fallbackGradient: "from-stone-600 to-stone-900",
    fps: {
      "1080p": (t) => lerp(t, 30, 240),
      "1440p": (t) => lerp(t, 20, 165),
    },
  },
  {
    name: "GTA V",
    cover: igdb("co2lbd"),
    fallbackGradient: "from-lime-600 to-green-900",
    fps: {
      "1080p": (t) => lerp(t, 40, 280),
      "1440p": (t) => lerp(t, 28, 195),
    },
  },
  {
    name: "Cyberpunk 2077",
    cover: steamLib(1091500),
    fallbackGradient: "from-yellow-500 to-red-800",
    fps: {
      "1080p": (t) => lerp(t, 18, 180),
      "1440p": (t) => lerp(t, 12, 120),
    },
  },
];

function fpsColor(fps: number): string {
  if (fps >= 144) return "text-emerald-400";
  if (fps >= 60) return "text-yellow-400";
  return "text-red-400";
}

function fpsBarWidth(fps: number): number {
  return Math.min((fps / 240) * 100, 100);
}

function fpsBarColor(fps: number): string {
  if (fps >= 144) return "bg-emerald-500";
  if (fps >= 60) return "bg-yellow-500";
  return "bg-red-500";
}

function GameCover({ game }: { game: GameFps }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`absolute inset-0 bg-gradient-to-br ${game.fallbackGradient} flex items-center justify-center`}
      >
        <span className="text-xs font-bold text-white/80 text-center px-2 leading-tight">
          {game.name}
        </span>
      </div>
    );
  }

  return (
    <img
      src={game.cover}
      alt={game.name}
      className="absolute inset-0 h-full w-full object-cover"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

const RESOLUTIONS: Resolution[] = ["1080p", "1440p"];

export function FpsEstimates({ gpu }: { gpu: GpuPart }) {
  const tier = gpuTierFromPrice(gpu);
  const [res, setRes] = useState<Resolution>("1080p");

  return (
    <div className="rounded-lg border border-[var(--forge-border)] overflow-hidden">
      <div className="px-3 py-2.5 border-b border-[var(--forge-border)] bg-[var(--forge-surface-soft)] flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--forge-text-muted)]">
            Estimated FPS
          </h3>
          <p className="mt-0.5 text-[10px] text-[var(--forge-text-muted)]">
            Based on {gpu.name} — estimates vary by settings &amp; scene
          </p>
        </div>
        <div className="flex rounded-lg overflow-hidden border border-[var(--forge-border)] shrink-0">
          {RESOLUTIONS.map((r) => (
            <button
              key={r}
              onClick={() => setRes(r)}
              className={`px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                res === r
                  ? "bg-[var(--forge-accent)] text-white"
                  : "bg-[var(--forge-surface)] text-[var(--forge-text-muted)] hover:bg-[var(--forge-surface-soft)]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-px bg-[var(--forge-border)]">
        {GAMES.map((game) => {
          const fps = game.fps[res](tier);
          return (
            <div
              key={game.name}
              className="relative bg-[var(--forge-surface)] flex flex-col"
            >
              {/* Portrait cover */}
              <div className="relative w-full aspect-[3/4] overflow-hidden">
                <GameCover game={game} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-1.5 left-1.5 right-1.5">
                  <p className="text-[10px] sm:text-[11px] font-semibold text-white leading-tight drop-shadow-md truncate">
                    {game.name}
                  </p>
                </div>
              </div>

              {/* FPS readout */}
              <div className="px-1.5 py-2 flex flex-col items-center gap-1">
                <span className={`text-xl font-bold tabular-nums leading-none ${fpsColor(fps)}`}>
                  {fps}
                </span>
                <span className="text-[9px] text-[var(--forge-text-muted)] uppercase tracking-wide">FPS</span>
                <div className="h-1 w-full rounded-full bg-[var(--forge-border)] overflow-hidden mt-0.5">
                  <div
                    className={`h-full rounded-full transition-all ${fpsBarColor(fps)}`}
                    style={{ width: `${fpsBarWidth(fps)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[var(--forge-border)] bg-[var(--forge-surface-soft)] px-3 py-1.5 flex items-center justify-center gap-4 text-[10px] text-[var(--forge-text-muted)]">
        <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-emerald-500" /> 144+</span>
        <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-yellow-500" /> 60–143</span>
        <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-red-500" /> &lt;60</span>
      </div>
    </div>
  );
}
