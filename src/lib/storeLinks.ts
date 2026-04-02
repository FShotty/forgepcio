import type { PartOffer, StoreName } from "@/lib/types";

function withAmazonAffiliate(url: string): string {
  const tag = process.env.AMAZON_AFFILIATE_TAG;
  if (!tag) return url;
  const join = url.includes("?") ? "&" : "?";
  return `${url}${join}tag=${encodeURIComponent(tag)}`;
}

/** Store search URLs for a specific SKU-style query (not guaranteed in-stock, but matches real products). */
export function buildStoreOffers(msrp: number, searchQuery: string): PartOffer[] {
  const k = encodeURIComponent(searchQuery);
  const amazonUrl = `https://www.amazon.com/s?k=${k}`;
  return [
    {
      store: "amazon" as StoreName,
      url: amazonUrl,
      affiliateUrl: withAmazonAffiliate(amazonUrl),
      price: msrp,
    },
    {
      store: "newegg",
      url: `https://www.newegg.com/p/pl?d=${k}`,
      price: msrp,
    },
    {
      store: "bestbuy",
      url: `https://www.bestbuy.com/site/searchpage.jsp?st=${k}`,
      price: msrp,
    },
  ];
}

/** Visual placeholder; swap for real CDN URLs later. */
export function partPlaceholderImage(label: string): string {
  const t = encodeURIComponent(label.slice(0, 28));
  return `https://placehold.co/256x256/1a1f24/38bdf8/png?text=${t}`;
}
