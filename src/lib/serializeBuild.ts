import type { BuildSelection, Part } from "@/lib/types";

/**
 * Clone a build into JSON-safe plain objects (drops functions, `undefined`, and any stray fields).
 * Use before persisting or POSTing `buildJson` so the server always receives a clean payload.
 */
export function serializeBuildSelectionToJson(build: BuildSelection): string {
  const raw = JSON.parse(JSON.stringify(build)) as unknown;
  if (!raw || typeof raw !== "object") {
    throw new Error("Build could not be serialized.");
  }
  const slots = [
    "cpu",
    "cooler",
    "gpu",
    "motherboard",
    "ram",
    "storage",
    "psu",
    "case",
  ] as const;
  const o = raw as Record<string, unknown>;
  for (const key of slots) {
    const part = o[key];
    if (!part || typeof part !== "object") {
      throw new Error(`Missing or invalid part: ${key}`);
    }
    const p = part as Part;
    if (typeof p.id !== "string" || typeof p.type !== "string") {
      throw new Error(`Invalid part shape for ${key}`);
    }
  }
  return JSON.stringify(raw);
}
