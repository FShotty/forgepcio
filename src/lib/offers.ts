import type { Part, PartOffer, StoreName } from "@/lib/types";

function toSearchQuery(value: string): string {
  return encodeURIComponent(value);
}

function withAmazonAffiliate(url: string): string {
  const tag = process.env.AMAZON_AFFILIATE_TAG;
  if (!tag) return url;
  const join = url.includes("?") ? "&" : "?";
  return `${url}${join}tag=${encodeURIComponent(tag)}`;
}

function buildFallbackOffers(part: Part): PartOffer[] {
  const query = toSearchQuery(part.name);
  const amazonUrl = `https://www.amazon.com/s?k=${query}`;
  return [
    {
      store: "amazon",
      url: amazonUrl,
      affiliateUrl: withAmazonAffiliate(amazonUrl),
      price: part.price,
    },
    {
      store: "newegg",
      url: `https://www.newegg.com/p/pl?d=${query}`,
      price: part.price,
    },
    {
      store: "bestbuy",
      url: `https://www.bestbuy.com/site/searchpage.jsp?st=${query}`,
      price: part.price,
    },
  ];
}

export function getOffersForPart(part: Part): PartOffer[] {
  return part.offers && part.offers.length > 0 ? part.offers : buildFallbackOffers(part);
}

/** Minimum list price across retailer offers (catalog MSRP or live snapshots). */
export function getCheapestOfferPrice(part: Part): number {
  const offers = getOffersForPart(part);
  const prices = offers
    .map((o) => o.price)
    .filter((p): p is number => typeof p === "number" && Number.isFinite(p));
  if (prices.length === 0) return part.price;
  return Math.min(...prices, part.price);
}

export function getCheapestOffer(part: Part): { store: StoreName; price: number; url: string; affiliateUrl?: string } {
  const offers = getOffersForPart(part);
  let best = offers[0];
  let bestPrice = part.price;
  for (const o of offers) {
    const p = o.price ?? part.price;
    if (p < bestPrice) {
      bestPrice = p;
      best = o;
    }
  }
  return {
    store: best.store,
    price: bestPrice,
    url: best.url,
    affiliateUrl: best.affiliateUrl,
  };
}
