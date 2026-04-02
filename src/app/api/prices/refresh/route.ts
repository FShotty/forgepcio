import { refreshLivePricesForCatalog } from "@/lib/pricing";

export async function POST() {
  const result = await refreshLivePricesForCatalog();
  return Response.json({
    data: result,
    meta: {
      refreshedAt: new Date().toISOString(),
      scope: "all_stores",
    },
  });
}
