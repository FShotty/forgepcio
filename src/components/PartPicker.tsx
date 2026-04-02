"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Part, PartType } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Filter definitions per part type                                  */
/* ------------------------------------------------------------------ */

interface FilterDef {
  key: string;
  label: string;
  options: string[];
  match: (part: Part, value: string) => boolean;
}

function coolerFilters(): FilterDef[] {
  return [
    {
      key: "kind",
      label: "Type",
      options: ["Air", "AIO"],
      match: (p, v) =>
        "coolerType" in p &&
        (v === "Air" ? (p as { coolerType: string }).coolerType === "air" : (p as { coolerType: string }).coolerType === "aio"),
    },
    {
      key: "socket",
      label: "Socket",
      options: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1151"],
      match: (p, v) => "sockets" in p && (p as { sockets: string[] }).sockets.includes(v),
    },
  ];
}

function cpuFilters(): FilterDef[] {
  return [
    {
      key: "brand",
      label: "Brand",
      options: ["AMD", "Intel"],
      match: (p, v) => p.brand === v,
    },
    {
      key: "socket",
      label: "Socket",
      options: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1151"],
      match: (p, v) => "socket" in p && (p as { socket: string }).socket === v,
    },
  ];
}

function gpuFilters(): FilterDef[] {
  return [
    {
      key: "brand",
      label: "Brand",
      options: ["NVIDIA", "AMD", "Intel"],
      match: (p, v) => p.brand === v,
    },
    {
      key: "vram",
      label: "VRAM",
      options: ["4 GB", "6 GB", "8 GB", "12 GB", "16 GB", "20 GB", "24 GB", "32 GB"],
      match: (p, v) => "vramGb" in p && (p as { vramGb: number }).vramGb === parseInt(v),
    },
  ];
}

function mbFilters(): FilterDef[] {
  return [
    {
      key: "socket",
      label: "Socket",
      options: ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1151"],
      match: (p, v) => "socket" in p && (p as { socket: string }).socket === v,
    },
    {
      key: "ff",
      label: "Form",
      options: ["ATX", "mATX", "miniITX"],
      match: (p, v) => "formFactor" in p && (p as { formFactor: string }).formFactor === v,
    },
    {
      key: "ram",
      label: "DDR",
      options: ["DDR4", "DDR5"],
      match: (p, v) => "ramType" in p && (p as { ramType: string }).ramType === v,
    },
  ];
}

function ramFilters(): FilterDef[] {
  return [
    {
      key: "type",
      label: "Type",
      options: ["DDR4", "DDR5"],
      match: (p, v) => "ramType" in p && (p as { ramType: string }).ramType === v,
    },
    {
      key: "cap",
      label: "Capacity",
      options: ["8 GB", "16 GB", "32 GB", "64 GB", "96 GB", "128 GB"],
      match: (p, v) => "capacityGb" in p && (p as { capacityGb: number }).capacityGb === parseInt(v),
    },
  ];
}

function storageFilters(): FilterDef[] {
  return [
    {
      key: "iface",
      label: "Interface",
      options: ["NVMe", "SATA"],
      match: (p, v) => "interface" in p && (p as { interface: string }).interface === v,
    },
    {
      key: "cap",
      label: "Capacity",
      options: ["250 GB", "500 GB", "1 TB", "2 TB", "4 TB"],
      match: (p, v) => {
        if (!("capacityGb" in p)) return false;
        const gb = (p as { capacityGb: number }).capacityGb;
        if (v === "1 TB") return gb >= 960 && gb <= 1024;
        if (v === "2 TB") return gb >= 1800 && gb <= 2048;
        if (v === "4 TB") return gb >= 3500 && gb <= 4096;
        return gb === parseInt(v);
      },
    },
  ];
}

function psuFilters(): FilterDef[] {
  return [
    {
      key: "watt",
      label: "Wattage",
      options: ["450W", "500W", "550W", "600W", "650W", "750W", "850W", "1000W", "1200W"],
      match: (p, v) => "wattage" in p && (p as { wattage: number }).wattage === parseInt(v),
    },
    {
      key: "rating",
      label: "Rating",
      options: ["Bronze", "Gold"],
      match: (p, v) => "rating" in p && (p as { rating: string }).rating === v,
    },
  ];
}

function caseFilters(): FilterDef[] {
  return [
    {
      key: "ff",
      label: "Supports",
      options: ["ATX", "mATX", "miniITX"],
      match: (p, v) =>
        "supportedFormFactors" in p &&
        (p as { supportedFormFactors: string[] }).supportedFormFactors.includes(v),
    },
  ];
}

function getFiltersForType(type: PartType): FilterDef[] {
  switch (type) {
    case "cooler":      return coolerFilters();
    case "cpu":         return cpuFilters();
    case "gpu":         return gpuFilters();
    case "motherboard": return mbFilters();
    case "ram":         return ramFilters();
    case "storage":     return storageFilters();
    case "psu":         return psuFilters();
    case "case":        return caseFilters();
    default:            return [];
  }
}

/* ------------------------------------------------------------------ */
/*  Spec summary line for each part                                   */
/* ------------------------------------------------------------------ */

function specLine(part: Part): string {
  switch (part.type) {
    case "cooler": {
      const c = part;
      const typeLabel = c.coolerType === "aio" ? `AIO ${c.radiatorMm}mm` : `Air ≤${c.heightMm}mm`;
      return `${c.sockets.join("/")} · ${typeLabel} · ~${c.tdpRatingWatts}W`;
    }
    case "cpu": {
      const c = part;
      return `${c.socket} · ${c.tdpWatts}W${c.integratedGraphics ? " · iGPU" : ""}`;
    }
    case "gpu": {
      const g = part;
      return `${g.vramGb}GB · ${g.lengthMm}mm · ${g.recommendedPsuWatts}W PSU`;
    }
    case "motherboard": {
      const m = part;
      return `${m.socket} · ${m.formFactor} · ${m.ramType}`;
    }
    case "ram": {
      const r = part;
      return `${r.ramType} · ${r.capacityGb}GB (${r.sticks}×${r.capacityGb / r.sticks}) · ${r.speedMhz}MHz`;
    }
    case "storage": {
      const s = part;
      const cap = s.capacityGb >= 1000 ? `${(s.capacityGb / 1000).toFixed(s.capacityGb % 1000 === 0 ? 0 : 1)}TB` : `${s.capacityGb}GB`;
      return `${s.interface} · ${cap}`;
    }
    case "psu": {
      const ps = part;
      return `${ps.wattage}W · 80+ ${ps.rating}`;
    }
    case "case": {
      const cs = part;
      return `${cs.supportedFormFactors.join("/")} · GPU ≤${cs.maxGpuLengthMm}mm`;
    }
    default:
      return "";
  }
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

interface PartPickerProps {
  slot: PartType;
  parts: Part[];
  selectedId: string;
  onSelect: (partId: string) => void;
}

export function PartPicker({ slot, parts, selectedId, onSelect }: PartPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [highlightIdx, setHighlightIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filters = useMemo(() => getFiltersForType(slot), [slot]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return parts.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) return false;
      for (const [fKey, fVal] of Object.entries(activeFilters)) {
        const def = filters.find((f) => f.key === fKey);
        if (def && !def.match(p, fVal)) return false;
      }
      return true;
    });
  }, [parts, search, activeFilters, filters]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [filtered.length, search]);

  const close = useCallback(() => {
    setOpen(false);
    setSearch("");
  }, []);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) close();
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, close]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.children[highlightIdx] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [highlightIdx, open]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIdx((i) => Math.min(i + 1, filtered.length - 1));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIdx((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === "Enter" && filtered[highlightIdx]) {
      e.preventDefault();
      onSelect(filtered[highlightIdx].id);
      close();
    }
  }

  function toggleFilter(key: string, value: string) {
    setActiveFilters((prev) => {
      if (prev[key] === value) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: value };
    });
  }

  const selectedPart = parts.find((p) => p.id === selectedId);

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        className="forge-input w-full cursor-pointer text-left text-sm"
      >
        {selectedPart ? (
          <span className="flex items-center justify-between gap-2">
            <span className="truncate">{selectedPart.name}</span>
            <span className="shrink-0 text-xs text-[var(--forge-text-muted)]">${selectedPart.price}</span>
          </span>
        ) : (
          <span className="text-[var(--forge-text-muted)]">Choose part…</span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="absolute left-0 top-full z-50 mt-1 w-full min-w-[320px] rounded-lg border border-[var(--forge-border)] bg-[var(--forge-bg)] shadow-xl"
          onKeyDown={handleKeyDown}
        >
          {/* Search */}
          <div className="border-b border-[var(--forge-border)] p-2">
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or brand…"
              className="w-full rounded-lg border border-[var(--forge-border)] bg-[var(--forge-surface-soft)] px-3 py-2 text-sm text-[var(--forge-text)] placeholder:text-[var(--forge-text-muted)] outline-none focus:border-[var(--forge-accent)]"
            />
          </div>

          {/* Filter chips */}
          {filters.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-b border-[var(--forge-border)] px-2 py-2">
              {filters.map((f) =>
                f.options.map((opt) => {
                  const active = activeFilters[f.key] === opt;
                  return (
                    <button
                      key={`${f.key}-${opt}`}
                      type="button"
                      onClick={() => toggleFilter(f.key, opt)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                        active
                          ? "border border-[var(--forge-accent)] bg-[var(--forge-accent-soft)] text-[var(--forge-accent)]"
                          : "border border-[var(--forge-border)] text-[var(--forge-text-muted)] hover:bg-[var(--forge-surface-soft)] hover:text-[var(--forge-text)]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                }),
              )}
            </div>
          )}

          {/* Results list */}
          <div ref={listRef} className="max-h-[280px] overflow-y-auto overscroll-contain p-1">
            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-[var(--forge-text-muted)]">
                No parts match your filters.
              </div>
            ) : (
              filtered.map((part, idx) => (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => {
                    onSelect(part.id);
                    close();
                  }}
                  onMouseEnter={() => setHighlightIdx(idx)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition ${
                    idx === highlightIdx
                      ? "bg-[var(--forge-accent-soft)] text-[var(--forge-text)]"
                      : part.id === selectedId
                        ? "bg-[var(--forge-surface-soft)] text-[var(--forge-text)]"
                        : "text-[var(--forge-text)] hover:bg-[var(--forge-surface-soft)]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{part.name}</p>
                    <p className="truncate text-[11px] text-[var(--forge-text-muted)]">{specLine(part)}</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--forge-accent)]">
                    ${part.price}
                  </span>
                </button>
              ))
            )}
          </div>

          {/* Count */}
          <div className="border-t border-[var(--forge-border)] px-3 py-1.5 text-[10px] text-[var(--forge-text-muted)]">
            {filtered.length} of {parts.length} parts
          </div>
        </div>
      )}
    </div>
  );
}
