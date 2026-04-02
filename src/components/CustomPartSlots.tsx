"use client";

import Image from "next/image";
import type { Part, PartType } from "@/lib/types";
import { PartPicker } from "@/components/PartPicker";
import { useMemo } from "react";

const SLOTS: { key: PartType; label: string }[] = [
  { key: "cpu", label: "CPU" },
  { key: "cooler", label: "CPU cooler" },
  { key: "gpu", label: "GPU" },
  { key: "motherboard", label: "Motherboard" },
  { key: "ram", label: "RAM" },
  { key: "storage", label: "Storage" },
  { key: "psu", label: "PSU" },
  { key: "case", label: "Case" },
];

interface CustomPartSlotsProps {
  catalog: Part[];
  manualSelections: Record<string, string>;
  onChange: (slot: PartType, partId: string) => void;
  onApply: () => void;
  loading: boolean;
}

export function CustomPartSlots({
  catalog,
  manualSelections,
  onChange,
  onApply,
  loading,
}: CustomPartSlotsProps) {
  const partsByType = useMemo(() => {
    const map: Partial<Record<PartType, Part[]>> = {};
    for (const p of catalog) {
      (map[p.type] ??= []).push(p);
    }
    return map;
  }, [catalog]);

  return (
    <div className="rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface-soft)] p-4">
      <h3 className="text-xs font-medium uppercase tracking-wide text-[var(--forge-text-muted)]">
        Custom parts
      </h3>
      <p className="mt-1 text-xs text-[var(--forge-text-muted)]">
        Click a part to search &amp; filter, or use the dropdowns to browse.
      </p>
      <div className="mt-3 space-y-3">
        {SLOTS.map(({ key: slot, label }) => {
          const options = partsByType[slot] ?? [];
          return (
            <div key={slot} className="flex gap-2.5">
              <div className="relative mt-0.5 h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[var(--forge-border)] bg-[var(--forge-bg)] p-1">
                <Image
                  src={`/parts/${slot}.svg`}
                  alt=""
                  width={28}
                  height={28}
                  className="h-full w-full object-contain opacity-90"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="mb-1.5 block text-sm font-medium text-[var(--forge-text)]">{label}</span>
                <PartPicker
                  slot={slot}
                  parts={options}
                  selectedId={manualSelections[slot] ?? ""}
                  onSelect={(id) => onChange(slot, id)}
                />
              </div>
            </div>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onApply}
        disabled={loading}
        className="forge-btn-secondary mt-4 w-full"
      >
        {loading ? "Applying…" : "Apply custom parts"}
      </button>
    </div>
  );
}
