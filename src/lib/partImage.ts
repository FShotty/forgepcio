import type { Part, PartType } from "@/lib/types";

export function partTypeImagePath(type: PartType): string {
  return `/parts/${type}.svg`;
}

/** Type icon (`/parts/{type}.svg`), or optional `part.imageUrl` when set on the part. */
export function getPartImageSrc(part: Part): string {
  return part.imageUrl ?? partTypeImagePath(part.type);
}
