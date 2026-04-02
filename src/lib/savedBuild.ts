import { withMigratedCooler } from "@/lib/coolerPick";
import type { BuildSelection, SavedBuildRecord, UsageProfile } from "@/lib/types";

export function toSavedRecord(row: {
  id: string;
  name: string;
  budget: number;
  usage: string;
  wantsWifi: boolean;
  totalPrice: number;
  buildJson: string;
  notesJson: string;
  createdAt: Date;
}): SavedBuildRecord {
  const raw = JSON.parse(row.buildJson) as unknown;
  const build = withMigratedCooler(raw) ?? (raw as BuildSelection);
  return {
    id: row.id,
    name: row.name,
    budget: row.budget,
    usage: row.usage as UsageProfile,
    wantsWifi: row.wantsWifi,
    totalPrice: row.totalPrice,
    build,
    notes: JSON.parse(row.notesJson),
    createdAt: row.createdAt.toISOString(),
  };
}
