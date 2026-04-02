import { getCheapestOfferPrice } from "@/lib/offers";
import type { BuildRecommendation, BuildSelection, Part } from "@/lib/types";

/** Apply user-entered prices: set `part.price` and clear offers so totals use the override. */
export function applyPartPriceOverridesToRecommendation(
  rec: BuildRecommendation,
  overrides: Record<string, number> | undefined,
): BuildRecommendation {
  if (!overrides || Object.keys(overrides).length === 0) return rec;
  const build = { ...rec.build } as BuildSelection;
  const offersByPartId = { ...rec.offersByPartId };
  for (const key of Object.keys(build) as (keyof BuildSelection)[]) {
    const part = build[key];
    const raw = overrides[part.id];
    if (raw == null || !Number.isFinite(raw) || raw < 0) continue;
    const rounded = Math.round(raw);
    (build as unknown as Record<string, Part>)[key] = { ...part, price: rounded } as Part;
    offersByPartId[part.id] = [];
  }
  const totalPrice = (Object.values(build) as Part[]).reduce(
    (sum, part) => sum + getCheapestOfferPrice(part),
    0,
  );
  return { ...rec, build, offersByPartId, totalPrice };
}
