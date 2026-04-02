import { db } from "@/lib/db";
import { sampleCatalog } from "@/lib/data/catalog";
import { getOffersForPart } from "@/lib/offers";
import type { BuildRecommendation, Part, PartOffer } from "@/lib/types";

/** Reject scraped junk (e.g. first $1 match) vs our catalog MSRP. */
export function isPlausibleLivePrice(live: number, catalogPrice: number): boolean {
  if (!Number.isFinite(live) || live < 15) return false;
  if (!Number.isFinite(catalogPrice) || catalogPrice < 0) return false;
  if (live < catalogPrice * 0.35) return false;
  if (live > catalogPrice * 2.5) return false;
  return true;
}

/**
 * Pick the dollar amount in HTML closest to catalogPrice (avoids "shipping $1" or "from $0").
 */
function parsePriceFromHtml(html: string, catalogPrice: number): number | null {
  const matches = [...html.matchAll(/\$\s*(\d{1,5}(?:\.\d{1,2})?)/g)];
  const nums = matches
    .map((m) => Number(m[1]))
    .filter((n) => Number.isFinite(n) && n >= 15 && n < 100_000);
  if (nums.length === 0) return null;
  return nums.reduce((best, n) =>
    Math.abs(n - catalogPrice) < Math.abs(best - catalogPrice) ? n : best,
  );
}

async function fetchLivePrice(url: string, catalogPrice: number): Promise<number | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, {
      headers: {
        "user-agent": "Mozilla/5.0 ForgePCsPriceBot/1.0",
      },
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) return null;
    const html = await response.text();
    const parsed = parsePriceFromHtml(html, catalogPrice);
    if (parsed == null) return null;
    if (!isPlausibleLivePrice(parsed, catalogPrice)) return null;
    return Math.round(parsed);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function refreshLivePricesForCatalog(): Promise<{ refreshed: number }> {
  let refreshed = 0;
  for (const part of sampleCatalog) {
    const offers = getOffersForPart(part);
    for (const offer of offers) {
      const catalogPrice = offer.price ?? part.price;
      const livePrice = await fetchLivePrice(offer.url, catalogPrice);
      if (!livePrice) continue;

      await db.priceSnapshot.upsert({
        where: {
          partId_store: {
            partId: part.id,
            store: offer.store,
          },
        },
        update: {
          price: livePrice,
          url: offer.url,
          fetchedAt: new Date(),
        },
        create: {
          partId: part.id,
          store: offer.store,
          url: offer.url,
          price: livePrice,
        },
      });
      refreshed += 1;
    }
  }
  return { refreshed };
}

async function getSnapshotMap(partIds: string[]): Promise<Map<string, number>> {
  try {
    const rows = await db.priceSnapshot.findMany({
      where: { partId: { in: partIds } },
      orderBy: { fetchedAt: "desc" },
    });
    const map = new Map<string, number>();
    for (const row of rows) {
      const key = `${row.partId}:${row.store}`;
      if (!map.has(key)) map.set(key, row.price);
    }
    return map;
  } catch {
    // DB unavailable or schema mismatch — still return a valid recommendation using catalog prices
    return new Map();
  }
}

function injectLivePrices(offers: PartOffer[], part: Part, map: Map<string, number>): PartOffer[] {
  return offers.map((offer) => {
    const key = `${part.id}:${offer.store}`;
    const live = map.get(key);
    if (live == null) return offer;
    const catalogPrice = offer.price ?? part.price;
    if (!isPlausibleLivePrice(live, catalogPrice)) return offer;
    return { ...offer, price: Math.round(live) };
  });
}

function minOfferTotal(offers: PartOffer[], part: Part): number {
  const prices = offers
    .map((o) => o.price ?? part.price)
    .filter((p) => Number.isFinite(p));
  if (prices.length === 0) return part.price;
  return Math.min(...prices);
}

export async function applyLivePricesToRecommendation(
  recommendation: BuildRecommendation,
): Promise<BuildRecommendation> {
  const parts = Object.values(recommendation.build) as Part[];
  const map = await getSnapshotMap(parts.map((part) => part.id));

  const offersByPartId = Object.fromEntries(
    parts.map((part) => [
      part.id,
      injectLivePrices(recommendation.offersByPartId[part.id] ?? getOffersForPart(part), part, map),
    ]),
  );

  const totalPrice = parts.reduce((sum, part) => {
    const offers = offersByPartId[part.id] ?? [];
    return sum + minOfferTotal(offers, part);
  }, 0);

  return {
    ...recommendation,
    totalPrice,
    offersByPartId,
  };
}
