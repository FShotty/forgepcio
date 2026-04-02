import { sampleCatalog } from "@/lib/data/catalog";
import { coolerFitsCase, coolerFitsCpu, pickCheapestCooler } from "@/lib/coolerPick";
import { getCompatibilityIssues } from "@/lib/compatibility";
import { getCheapestOfferPrice, getOffersForPart } from "@/lib/offers";
import type {
  BuildRecommendation,
  BuildSelection,
  CasePart,
  CpuCoolerPart,
  CpuPart,
  GpuPart,
  MotherboardPart,
  RamPart,
  StoragePart,
  PsuPart,
  UsageProfile,
} from "@/lib/types";

export interface RecommendInput {
  budget: number;
  usage: UsageProfile;
  wantsWifi: boolean;
  gpuIds?: string[];
  intentNotes?: string[];
}

function p(part: { price: number }): number {
  return getCheapestOfferPrice(part as Parameters<typeof getCheapestOfferPrice>[0]);
}

function sumBuild(build: BuildSelection): number {
  return Object.values(build).reduce((sum, item) => sum + p(item), 0);
}

/* ------------------------------------------------------------------ */
/*  Performance scoring — higher = better build for the usage          */
/*  Uses price as a proxy for within-generation perf, but weights      */
/*  CPU+GPU heavily so the algorithm prioritises core components.      */
/* ------------------------------------------------------------------ */

/**
 * Estimate a CPU's real-world gaming/productivity tier (0–100) from its specs.
 * Price alone is misleading: a $55 Athlon is not half a $110 i5 — it's ~15%.
 */
function cpuTier(cpu: CpuPart): number {
  const tdp = cpu.tdpWatts;
  const pr = p(cpu);
  if (pr < 70)  return 10;  // Athlon / Celeron class
  if (pr < 100) return 25;  // Ryzen 3 / i3 budget
  if (pr < 160) return 50;  // Ryzen 5 5600 / i5-12400 class
  if (pr < 230) return 65;  // Ryzen 5 5600X / i5-13600K class
  if (pr < 320) return 78;  // Ryzen 7 / i7 class
  if (pr < 450) return 88;  // Ryzen 7 X3D / i7-14700K class
  return 95 + Math.min(tdp / 50, 5);  // Ryzen 9 / i9
}

function gpuTier(gpu: GpuPart): number {
  const pr = p(gpu);
  if (pr < 150) return 10;
  if (pr < 220) return 25;
  if (pr < 300) return 45;
  if (pr < 420) return 58;
  if (pr < 550) return 70;
  if (pr < 750) return 82;
  if (pr < 1000) return 90;
  return 95 + Math.min(gpu.vramGb / 8, 5);
}

/**
 * 0–100: newer architectures / platforms score higher so high budgets don't pick
 * discounted last-gen flagships (e.g. RTX 3090 Ti) over current-gen that ages better.
 */
function gpuGenerationScore(gpu: GpuPart): number {
  const n = gpu.name.toLowerCase();
  if (/rtx\s+50[0-9]{2}/.test(n)) return 100;
  if (/rtx\s+40[0-9]{2}/.test(n)) return 88;
  if (/rtx\s+30[0-9]{2}/.test(n)) return 52;
  if (/rtx\s+20[0-9]{2}/.test(n)) return 36;
  if (/rx\s+90[0-9]{2}/.test(n)) return 96;
  if (/rx\s+79[0-9]{2}/.test(n)) return 82;
  if (/rx\s+78[0-9]{2}/.test(n)) return 79;
  if (/rx\s+77[0-9]{2}/.test(n)) return 77;
  if (/rx\s+76[0-9]{2}/.test(n)) return 74;
  if (/rx\s+[0-9]{4}/.test(n)) return 48;
  if (/arc\s+a/.test(n)) return 68;
  return 56;
}

function cpuGenerationScore(cpu: CpuPart): number {
  const id = cpu.id;
  if (/cpu-ryzen-[579]-9[6-9]/.test(id) || id.includes("9950")) return 99;
  if (cpu.socket === "AM5") return 86;
  if (/cpu-i[579]-14/.test(id)) return 81;
  if (/cpu-i[35]-14/.test(id)) return 78;
  if (/cpu-i[579]-13/.test(id)) return 73;
  if (/cpu-i[35]-13/.test(id)) return 70;
  if (/cpu-i[579]-12/.test(id)) return 65;
  if (/cpu-i3-12/.test(id) || /cpu-i5-124/.test(id)) return 62;
  if (cpu.socket === "LGA1700") return 60;
  if (cpu.socket === "AM4") {
    if (/5500|5600|5700|5800|5900|5950|3950|3900/.test(id) && !/3100|3300/.test(id)) return 56;
    return 46;
  }
  if (cpu.socket === "LGA1200") return 42;
  if (cpu.socket === "LGA1151") return 28;
  return 52;
}

/** Stronger at higher budgets: nudges picks toward current-gen CPU/GPU. */
function longevityWeight(budget: number): number {
  if (budget < 500) return 0;
  return Math.min(1.4, Math.pow(Math.max(0, budget - 400) / 2100, 0.88));
}

function longevityBonus(generationScore: number, budget: number): number {
  const w = longevityWeight(budget);
  if (w <= 0) return 0;
  const midpoint = 70;
  return w * (generationScore - midpoint) * 0.44;
}

function performanceScore(build: BuildSelection, usage: UsageProfile, budget: number): number {
  const ct = cpuTier(build.cpu) + longevityBonus(cpuGenerationScore(build.cpu), budget);
  const gt = gpuTier(build.gpu) + longevityBonus(gpuGenerationScore(build.gpu), budget);
  const ramScore = build.ram.capacityGb;

  // Bottleneck penalty: if the CPU tier is much lower than the GPU tier,
  // real FPS won't benefit from the stronger GPU.
  const gap = gt - ct;
  const bottleneckPenalty = gap > 15 ? (gap - 15) * 8 : 0;

  switch (usage) {
    case "gaming":
      return gt * 5.0 + ct * 3.0 + ramScore * 0.2 - bottleneckPenalty;
    case "creator":
      return ct * 4.0 + gt * 2.0 + ramScore * 1.2 + build.storage.capacityGb * 0.005;
    case "school":
      return ct * 4.0 + ramScore * 0.6 + (build.cpu.integratedGraphics ? 40 : 0);
    default:
      return gt * 3.5 + ct * 3.0 + ramScore * 0.4 - bottleneckPenalty * 0.5;
  }
}

/* ------------------------------------------------------------------ */
/*  Minimum-spec selectors: pick the cheapest part that meets the      */
/*  minimum requirements for the usage profile. Leftover budget goes   */
/*  towards CPU + GPU, not oversized storage or premium cases.         */
/* ------------------------------------------------------------------ */

function minRamGb(usage: UsageProfile): number {
  if (usage === "creator") return 32;
  return 16;
}

function minStorageGb(usage: UsageProfile): number {
  if (usage === "gaming") return 1000;
  return 500;
}

function pickCheapestRam(
  allRams: RamPart[],
  mb: MotherboardPart,
  usage: UsageProfile,
): RamPart | null {
  const minGb = minRamGb(usage);
  let best: RamPart | null = null;
  for (const r of allRams) {
    if (r.ramType !== mb.ramType) continue;
    if (r.capacityGb < minGb) continue;
    if (!best || p(r) < p(best)) best = r;
  }
  if (best) return best;
  for (const r of allRams) {
    if (r.ramType !== mb.ramType) continue;
    if (!best || p(r) < p(best)) best = r;
  }
  return best;
}

function pickCheapestStorage(allStorages: StoragePart[], usage: UsageProfile): StoragePart | null {
  const minGb = minStorageGb(usage);
  let best: StoragePart | null = null;
  for (const s of allStorages) {
    if (s.capacityGb < minGb) continue;
    if (!best || p(s) < p(best)) best = s;
  }
  if (best) return best;
  for (const s of allStorages) {
    if (!best || p(s) < p(best)) best = s;
  }
  return best;
}

function pickCheapestPsu(allPsus: PsuPart[], minWatts: number): PsuPart | null {
  let best: PsuPart | null = null;
  for (const ps of allPsus) {
    if (ps.wattage < minWatts) continue;
    if (!best || p(ps) < p(best)) best = ps;
  }
  return best ?? (allPsus.length ? allPsus.reduce((a, b) => (p(a) < p(b) ? a : b)) : null);
}

function pickCheapestCase(
  allCases: CasePart[],
  mb: MotherboardPart,
  gpuLen: number,
): CasePart | null {
  let best: CasePart | null = null;
  for (const c of allCases) {
    if (!c.supportedFormFactors.includes(mb.formFactor)) continue;
    if (gpuLen > c.maxGpuLengthMm) continue;
    if (!best || p(c) < p(best)) best = c;
  }
  return best;
}

/* ------------------------------------------------------------------ */
/*  Pick cheapest compatible motherboard for a CPU                     */
/* ------------------------------------------------------------------ */

function pickCheapestMb(
  motherboards: MotherboardPart[],
  cpu: CpuPart,
  wantsWifi: boolean,
): MotherboardPart | null {
  const pool = motherboards.filter((mb) => {
    if (mb.socket !== cpu.socket) return false;
    if (wantsWifi && !mb.name.toLowerCase().includes("wifi")) return false;
    return true;
  });
  if (pool.length === 0) return null;
  return pool.reduce((a, b) => (p(a) <= p(b) ? a : b));
}

/* ------------------------------------------------------------------ */
/*  Finalise recommendation                                            */
/* ------------------------------------------------------------------ */

function finalizeRecommendation(build: BuildSelection, input: RecommendInput): BuildRecommendation {
  const budget = Math.max(300, input.budget);
  const totalPrice = sumBuild(build);
  const issues = getCompatibilityIssues(build);
  const notes: string[] = [...(input.intentNotes ?? [])];

  const lower = budget * 0.90;
  const upper = budget * 1.06;
  if (totalPrice >= lower && totalPrice <= upper) {
    notes.push(
      `Total ~$${totalPrice} targets your $${budget} budget to maximise performance.`,
    );
  } else if (totalPrice <= budget) {
    notes.push(
      `Total $${totalPrice} is under your $${budget} cap — catalog couldn't push closer without going over.`,
    );
  } else {
    notes.push(`Total $${totalPrice} is over your $${budget} budget — consider a higher cap or different usage.`);
  }

  if (input.usage === "gaming") {
    notes.push(
      "Gaming profile prioritises GPU, then CPU. At higher budgets, newer CPU/GPU generations are favoured for longevity — not just raw MSRP.",
    );
  }
  if (input.wantsWifi) {
    notes.push("Motherboard filtered for on-board Wi-Fi where available.");
  }
  if (issues.length > 0) {
    notes.push("Compatibility notes:");
  } else {
    notes.push("All core compatibility checks passed.");
  }

  return {
    build,
    totalPrice,
    notes: [...notes, ...issues],
    offersByPartId: Object.fromEntries(
      Object.values(build).map((part) => [part.id, getOffersForPart(part)]),
    ),
  };
}

/* ------------------------------------------------------------------ */
/*  Upgrade pass: spend leftover budget on better supporting parts     */
/*  Priority order depends on usage.                                   */
/* ------------------------------------------------------------------ */

function upgradeSupportingParts(
  build: BuildSelection,
  budget: number,
  usage: UsageProfile,
  wantsWifi: boolean,
  pools: {
    motherboards: MotherboardPart[];
    allRams: RamPart[];
    allStorages: StoragePart[];
    allPsus: PsuPart[];
    allCases: CasePart[];
    allCoolers: CpuCoolerPart[];
  },
): BuildSelection {
  let current = { ...build };
  const headroom = () => budget - sumBuild(current);

  function tryUpgradeRam() {
    const left = headroom();
    if (left < 5) return;
    let best: RamPart | null = null;
    for (const r of pools.allRams) {
      if (r.ramType !== current.motherboard.ramType) continue;
      const extra = p(r) - p(current.ram);
      if (extra <= 0) continue;
      if (extra > left) continue;
      if (r.capacityGb < current.ram.capacityGb) continue;
      if (!best || r.capacityGb > best.capacityGb || (r.capacityGb === best.capacityGb && r.speedMhz > best.speedMhz)) {
        best = r;
      }
    }
    if (best) current = { ...current, ram: best };
  }

  function tryUpgradeStorage() {
    const left = headroom();
    if (left < 5) return;
    let best: StoragePart | null = null;
    for (const s of pools.allStorages) {
      const extra = p(s) - p(current.storage);
      if (extra <= 0) continue;
      if (extra > left) continue;
      if (s.capacityGb < current.storage.capacityGb) continue;
      const curIsNvme = current.storage.interface === "NVMe";
      const sIsNvme = s.interface === "NVMe";
      if (curIsNvme && !sIsNvme) continue;
      if (!best || s.capacityGb > best.capacityGb || (s.capacityGb === best.capacityGb && p(s) < p(best))) {
        best = s;
      }
    }
    if (best) current = { ...current, storage: best };
  }

  function tryUpgradeMotherboard() {
    const left = headroom();
    if (left < 10) return;
    let best: MotherboardPart | null = null;
    for (const mb of pools.motherboards) {
      if (mb.socket !== current.cpu.socket) continue;
      if (mb.ramType !== current.motherboard.ramType) continue;
      if (wantsWifi && !mb.name.toLowerCase().includes("wifi")) continue;
      const extra = p(mb) - p(current.motherboard);
      if (extra <= 0) continue;
      if (extra > left) continue;
      if (!best || p(mb) > p(best)) best = mb;
    }
    if (best) current = { ...current, motherboard: best };
  }

  function tryUpgradePsu() {
    const left = headroom();
    if (left < 10) return;
    let best: PsuPart | null = null;
    for (const ps of pools.allPsus) {
      const extra = p(ps) - p(current.psu);
      if (extra <= 0) continue;
      if (extra > left) continue;
      if (ps.wattage < current.psu.wattage) continue;
      const ratingBetter = ps.rating === "Gold" && current.psu.rating === "Bronze";
      const wattageBetter = ps.wattage > current.psu.wattage;
      if (!ratingBetter && !wattageBetter) continue;
      if (!best || (ps.rating === "Gold" && best.rating !== "Gold") || p(ps) < p(best)) {
        best = ps;
      }
    }
    if (best) current = { ...current, psu: best };
  }

  function tryUpgradeCase() {
    const left = headroom();
    if (left < 10) return;
    let best: CasePart | null = null;
    for (const c of pools.allCases) {
      if (!c.supportedFormFactors.includes(current.motherboard.formFactor)) continue;
      if (current.gpu.lengthMm > c.maxGpuLengthMm) continue;
      const extra = p(c) - p(current.case);
      if (extra <= 0) continue;
      if (extra > left) continue;
      if (!best || p(c) > p(best)) best = c;
    }
    if (best) current = { ...current, case: best };
  }

  function tryUpgradeCooler() {
    const left = headroom();
    if (left < 8) return;
    let best: CpuCoolerPart | null = null;
    for (const cl of pools.allCoolers) {
      if (!coolerFitsCpu(cl, current.cpu) || !coolerFitsCase(cl, current.case)) continue;
      const extra = p(cl) - p(current.cooler);
      if (extra <= 0) continue;
      if (extra > left) continue;
      if (!best || p(cl) > p(best)) best = cl;
    }
    if (best) current = { ...current, cooler: best };
  }

  // Upgrade priority depends on usage
  switch (usage) {
    case "gaming":
      tryUpgradeRam();
      tryUpgradeStorage();
      tryUpgradeMotherboard();
      tryUpgradePsu();
      tryUpgradeCase();
      tryUpgradeCooler();
      break;
    case "creator":
      tryUpgradeRam();
      tryUpgradeStorage();
      tryUpgradePsu();
      tryUpgradeMotherboard();
      tryUpgradeCase();
      tryUpgradeCooler();
      break;
    case "school":
      tryUpgradeRam();
      tryUpgradeStorage();
      tryUpgradeMotherboard();
      tryUpgradeCase();
      tryUpgradeCooler();
      tryUpgradePsu();
      break;
    default:
      tryUpgradeRam();
      tryUpgradeStorage();
      tryUpgradeMotherboard();
      tryUpgradePsu();
      tryUpgradeCase();
      tryUpgradeCooler();
  }

  if (!coolerFitsCase(current.cooler, current.case) || !coolerFitsCpu(current.cooler, current.cpu)) {
    const c = pickCheapestCooler(pools.allCoolers, current.cpu, current.case);
    if (c) current = { ...current, cooler: c };
  }

  return current;
}

/* ------------------------------------------------------------------ */
/*  Main recommender                                                   */
/*                                                                     */
/*  Strategy: for each (CPU, GPU) pair, pick the CHEAPEST adequate     */
/*  supporting parts (MB, RAM, storage, PSU, case). This maximises     */
/*  the share of budget going to CPU + GPU. Then rank all valid builds */
/*  by performanceScore (GPU+CPU heavy).                               */
/* ------------------------------------------------------------------ */

export function recommendBuild(input: RecommendInput): BuildRecommendation {
  const cpus = sampleCatalog.filter((c) => c.type === "cpu") as CpuPart[];
  let gpus = sampleCatalog.filter((c) => c.type === "gpu") as GpuPart[];
  const motherboards = sampleCatalog.filter((c) => c.type === "motherboard") as MotherboardPart[];
  const allRams = sampleCatalog.filter((c) => c.type === "ram") as RamPart[];
  const allStorages = sampleCatalog.filter((c) => c.type === "storage") as StoragePart[];
  const allPsus = sampleCatalog.filter((c) => c.type === "psu") as PsuPart[];
  const allCases = sampleCatalog.filter((c) => c.type === "case") as CasePart[];
  const allCoolers = sampleCatalog.filter((c) => c.type === "cooler") as CpuCoolerPart[];

  const extraNotes = [...(input.intentNotes ?? [])];

  if (input.gpuIds && input.gpuIds.length > 0) {
    const filtered = gpus.filter((g) => input.gpuIds!.includes(g.id));
    if (filtered.length > 0) {
      gpus = filtered;
    } else {
      extraNotes.push("Could not honour the requested GPU in the catalog; showing the best alternative.");
    }
  }

  const budget = Math.max(300, input.budget);

  type Scored = { build: BuildSelection; total: number; score: number };
  const bests: { top: Scored | null; underBudget: Scored | null } = {
    top: null,
    underBudget: null,
  };

  function consider(build: BuildSelection) {
    const issues = getCompatibilityIssues(build);
    if (issues.length > 0) return;
    const total = sumBuild(build);
    const score = performanceScore(build, input.usage, input.budget);

    if (total <= budget * 1.06) {
      const b = bests.top;
      if (!b || score > b.score) {
        bests.top = { build, total, score };
      }
    }
    if (total <= budget) {
      const b = bests.underBudget;
      if (!b || score > b.score) {
        bests.underBudget = { build, total, score };
      }
    }
  }

  for (const cpu of cpus) {
    const mb = pickCheapestMb(motherboards, cpu, input.wantsWifi);
    if (!mb) continue;

    const ram = pickCheapestRam(allRams, mb, input.usage);
    if (!ram) continue;

    const storage = pickCheapestStorage(allStorages, input.usage);
    if (!storage) continue;

    const supportCost = p(cpu) + p(mb) + p(ram) + p(storage);

    for (const gpu of gpus) {
      const minPsu = Math.max(
        gpu.recommendedPsuWatts,
        cpu.tdpWatts + Math.round(gpu.recommendedPsuWatts * 0.7) + 120,
      );
      const psu = pickCheapestPsu(allPsus, minPsu);
      if (!psu) continue;

      const casePart = pickCheapestCase(allCases, mb, gpu.lengthMm);
      if (!casePart) continue;

      const cooler = pickCheapestCooler(allCoolers, cpu, casePart);
      if (!cooler) continue;

      const total = supportCost + p(gpu) + p(psu) + p(casePart) + p(cooler);
      if (total > budget * 1.15) continue;

      consider({ cpu, gpu, motherboard: mb, ram, storage, psu, case: casePart, cooler });
    }
  }

  let best = bests.underBudget?.build ?? bests.top?.build ?? null;
  if (best) {
    best = upgradeSupportingParts(best, budget, input.usage, input.wantsWifi, {
      motherboards, allRams, allStorages, allPsus, allCases, allCoolers,
    });
    return finalizeRecommendation(best, { ...input, intentNotes: extraNotes });
  }

  const cpu = cpus[0];
  const gpu = gpus[0];
  const mb = motherboards.find((m) => m.socket === cpu.socket) ?? motherboards[0];
  const ram = allRams.find((r) => r.ramType === mb.ramType) ?? allRams[0];
  const storage = allStorages[0];
  const psu = allPsus[0];
  const casePart = allCases[0];
  const cooler =
    pickCheapestCooler(allCoolers, cpu, casePart) ?? allCoolers[0];
  const build: BuildSelection = {
    cpu,
    gpu,
    motherboard: mb,
    ram,
    storage,
    psu,
    case: casePart,
    cooler,
  };
  return finalizeRecommendation(build, { ...input, intentNotes: extraNotes });
}

export function recommendFromManualSelection(
  build: BuildSelection,
  input: RecommendInput,
): BuildRecommendation {
  return finalizeRecommendation(build, input);
}
