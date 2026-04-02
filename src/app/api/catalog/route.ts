import { sampleCatalog } from "@/lib/data/catalog";

/** Catalog is static in code; no DB round-trip so the builder always loads even if SQLite is busy or misconfigured. */
export async function GET() {
  return Response.json({
    data: sampleCatalog,
    meta: {
      name: "Forge PCs Catalog",
      partCount: sampleCatalog.length,
    },
  });
}
