import type { BuildSelection, Part, PartType } from "@/lib/types";

const SLOTS: PartType[] = ["cpu", "cooler", "gpu", "motherboard", "ram", "storage", "psu", "case"];

/** Resolves slot part IDs from the catalog into a full build, or null if any slot is missing or invalid. */
export function resolveBuildSelectionFromCatalog(
  catalog: Part[],
  selections: Record<string, string>,
): BuildSelection | null {
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const out: Partial<Record<PartType, Part>> = {};
  for (const slot of SLOTS) {
    const id = selections[slot];
    if (!id) return null;
    const p = byId.get(id);
    if (!p || p.type !== slot) return null;
    out[slot] = p;
  }
  return out as BuildSelection;
}
