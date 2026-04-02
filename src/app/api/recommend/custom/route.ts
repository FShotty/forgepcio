import { z } from "zod";
import { pickCheapestCooler } from "@/lib/coolerPick";
import { sampleCatalog } from "@/lib/data/catalog";
import { autoFixCompatibleBuild } from "@/lib/manualBuildFix";
import { recommendFromManualSelection } from "@/lib/recommender";
import { applyPartPriceOverridesToRecommendation } from "@/lib/partPriceOverrides";
import { applyLivePricesToRecommendation } from "@/lib/pricing";
import type {
  BuildSelection,
  CasePart,
  CpuCoolerPart,
  CpuPart,
  GpuPart,
  MotherboardPart,
  Part,
  PsuPart,
  RamPart,
  StoragePart,
} from "@/lib/types";

const schema = z.object({
  /** Optional for fully manual builds — defaults to catalog sum for notes only. */
  budget: z.number().int().min(300).max(10000).optional(),
  usage: z.enum(["gaming", "school", "creator", "balanced"]),
  wantsWifi: z.boolean(),
  selections: z.object({
    cpu: z.string().min(1),
    gpu: z.string().min(1),
    motherboard: z.string().min(1),
    ram: z.string().min(1),
    storage: z.string().min(1),
    psu: z.string().min(1),
    case: z.string().min(1),
    cooler: z.string().min(1).optional(),
  }),
  /** Per-part-id USD overrides (used, sale price, etc.) */
  priceOverrides: z.record(z.string(), z.number().min(0).max(100_000)).optional(),
});

function getPartById<T>(id: string, type: string): T | null {
  const found = sampleCatalog.find((part) => part.id === id && part.type === type);
  return (found as T | undefined) ?? null;
}

export async function POST(request: Request) {
  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await request.json());
  } catch {
    return Response.json({ error: "Invalid manual recommendation payload." }, { status: 400 });
  }

  try {
    const cpu = getPartById<CpuPart>(body.selections.cpu, "cpu") as CpuPart;
    const gpu = getPartById<GpuPart>(body.selections.gpu, "gpu") as GpuPart;
    const motherboard = getPartById<MotherboardPart>(
      body.selections.motherboard,
      "motherboard",
    ) as MotherboardPart;
    const ram = getPartById<RamPart>(body.selections.ram, "ram") as RamPart;
    const storage = getPartById<StoragePart>(body.selections.storage, "storage") as StoragePart;
    const psu = getPartById<PsuPart>(body.selections.psu, "psu") as PsuPart;
    const casePart = getPartById<CasePart>(body.selections.case, "case") as CasePart;

    const allCoolers = sampleCatalog.filter((p) => p.type === "cooler") as CpuCoolerPart[];
    let cooler: CpuCoolerPart | null = body.selections.cooler
      ? getPartById<CpuCoolerPart>(body.selections.cooler, "cooler")
      : null;
    if (!cooler) {
      cooler = pickCheapestCooler(allCoolers, cpu, casePart);
    }
    if (!cooler) {
      return Response.json(
        { error: "No compatible CPU cooler for this CPU and case." },
        { status: 400 },
      );
    }

    const build: BuildSelection = {
      cpu,
      gpu,
      motherboard,
      ram,
      storage,
      psu,
      case: casePart,
      cooler,
    };

    if (Object.values(build).some((part) => !part)) {
      return Response.json({ error: "One or more selected parts are invalid." }, { status: 400 });
    }

    const { build: fixed, notes: fixNotes } = autoFixCompatibleBuild(build, body.wantsWifi);

    const catalogSum = (Object.values(fixed) as Part[]).reduce((s, part) => s + part.price, 0);
    const budgetForNotes = body.budget ?? Math.max(300, catalogSum);

    const recommendation = recommendFromManualSelection(fixed, {
      budget: budgetForNotes,
      usage: body.usage,
      wantsWifi: body.wantsWifi,
      intentNotes: fixNotes.length > 0 ? fixNotes : undefined,
    });
    const enriched = await applyLivePricesToRecommendation(recommendation);
    const withOverrides = applyPartPriceOverridesToRecommendation(enriched, body.priceOverrides);

    return Response.json({
      data: withOverrides,
      meta: {
        mode: "manual",
        adjustments: fixNotes,
        selections: {
          cpu: fixed.cpu.id,
          gpu: fixed.gpu.id,
          motherboard: fixed.motherboard.id,
          ram: fixed.ram.id,
          storage: fixed.storage.id,
          psu: fixed.psu.id,
          case: fixed.case.id,
          cooler: fixed.cooler.id,
        },
      },
    });
  } catch (err) {
    console.error("[api/recommend/custom]", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Manual recommendation failed." },
      { status: 500 },
    );
  }
}
