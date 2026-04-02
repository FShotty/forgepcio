"use client";

import type { CpuPart, GpuPart } from "@/lib/types";

function cpuTier(cpu: CpuPart): number {
  const pr = cpu.price;
  if (pr < 70) return 10;
  if (pr < 100) return 25;
  if (pr < 160) return 50;
  if (pr < 230) return 65;
  if (pr < 320) return 78;
  if (pr < 450) return 88;
  return 95 + Math.min(cpu.tdpWatts / 50, 5);
}

function gpuTier(gpu: GpuPart): number {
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

interface Props {
  cpu: CpuPart;
  gpu: GpuPart;
}

export function BottleneckCalc({ cpu, gpu }: Props) {
  const ct = cpuTier(cpu);
  const gt = gpuTier(gpu);
  const total = ct + gt;
  const cpuPct = total > 0 ? Math.round((ct / total) * 100) : 50;
  const gpuPct = 100 - cpuPct;

  const gap = Math.abs(ct - gt);
  const bottleneck = ct < gt ? "cpu" : ct > gt ? "gpu" : null;

  let severity: "balanced" | "mild" | "moderate" | "severe";
  if (gap <= 10) severity = "balanced";
  else if (gap <= 25) severity = "mild";
  else if (gap <= 40) severity = "moderate";
  else severity = "severe";

  const severityColor = {
    balanced: "text-emerald-500",
    mild: "text-yellow-500",
    moderate: "text-orange-500",
    severe: "text-red-500",
  }[severity];

  const severityLabel = {
    balanced: "Well Balanced",
    mild: "Mild Bottleneck",
    moderate: "Moderate Bottleneck",
    severe: "Severe Bottleneck",
  }[severity];

  const hint =
    severity === "balanced"
      ? "CPU and GPU are well matched — no significant bottleneck."
      : bottleneck === "cpu"
        ? "The CPU is weaker relative to the GPU. Consider upgrading the CPU for better performance."
        : "The GPU is weaker relative to the CPU. Consider upgrading the GPU to take full advantage of the CPU.";

  return (
    <div className="rounded-lg border border-[var(--forge-border)] overflow-hidden">
      <div className="px-3 py-2.5 border-b border-[var(--forge-border)] bg-[var(--forge-surface-soft)] flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--forge-text-muted)]">
          Bottleneck Calculator
        </h3>
        <span className={`text-xs font-bold ${severityColor}`}>{severityLabel}</span>
      </div>

      <div className="p-4 space-y-4">
        {/* Balance bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-medium">
            <span className="text-blue-400">CPU {cpuPct}%</span>
            <span className="text-green-400">GPU {gpuPct}%</span>
          </div>
          <div className="h-3 w-full rounded-full overflow-hidden flex bg-[var(--forge-border)]">
            <div
              className="h-full bg-blue-500 transition-all duration-500"
              style={{ width: `${cpuPct}%` }}
            />
            <div
              className="h-full bg-green-500 transition-all duration-500"
              style={{ width: `${gpuPct}%` }}
            />
          </div>
        </div>

        {/* Part names */}
        <div className="grid grid-cols-2 gap-3">
          <div className={`rounded-lg border p-2.5 ${bottleneck === "cpu" && severity !== "balanced" ? "border-orange-500/50 bg-orange-500/5" : "border-[var(--forge-border)]"}`}>
            <p className="text-[10px] uppercase tracking-wide text-[var(--forge-text-muted)] mb-1">CPU</p>
            <p className="text-xs font-medium text-[var(--forge-text)] leading-tight truncate">{cpu.name}</p>
            <p className="text-[10px] text-[var(--forge-text-muted)] mt-0.5">Tier {ct}/100</p>
          </div>
          <div className={`rounded-lg border p-2.5 ${bottleneck === "gpu" && severity !== "balanced" ? "border-orange-500/50 bg-orange-500/5" : "border-[var(--forge-border)]"}`}>
            <p className="text-[10px] uppercase tracking-wide text-[var(--forge-text-muted)] mb-1">GPU</p>
            <p className="text-xs font-medium text-[var(--forge-text)] leading-tight truncate">{gpu.name}</p>
            <p className="text-[10px] text-[var(--forge-text-muted)] mt-0.5">Tier {gt}/100</p>
          </div>
        </div>

        {/* Recommendation */}
        <p className="text-[11px] text-[var(--forge-text-muted)] leading-relaxed">{hint}</p>
      </div>
    </div>
  );
}
