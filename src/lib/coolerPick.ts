import { sampleCatalog } from "@/lib/data/catalog";
import type { BuildSelection, CasePart, CpuCoolerPart, CpuPart } from "@/lib/types";

export function coolerFitsCase(cooler: CpuCoolerPart, c: CasePart): boolean {
  if (cooler.coolerType === "air") {
    return cooler.heightMm > 0 && cooler.heightMm <= c.maxCpuCoolerHeightMm;
  }
  return cooler.radiatorMm > 0 && cooler.radiatorMm <= c.maxAioRadiatorMm;
}

export function coolerFitsCpu(cooler: CpuCoolerPart, cpu: CpuPart): boolean {
  if (!cooler.sockets.includes(cpu.socket)) return false;
  const floor = Math.max(55, Math.floor(cpu.tdpWatts * 0.8));
  return cooler.tdpRatingWatts >= floor;
}

export function pickCheapestCooler(
  coolers: CpuCoolerPart[],
  cpu: CpuPart,
  casePart: CasePart,
): CpuCoolerPart | null {
  const ok = coolers.filter((x) => coolerFitsCpu(x, cpu) && coolerFitsCase(x, casePart));
  if (ok.length === 0) return null;
  return ok.reduce((a, b) => (a.price <= b.price ? a : b));
}

/** Attach a compatible cooler when loading legacy builds that predate the cooler slot. */
export function withMigratedCooler(build: unknown): BuildSelection | null {
  const b = build as Partial<BuildSelection>;
  const cpu = b.cpu;
  const casePart = b.case;
  if (!cpu || !b.gpu || !b.motherboard || !b.ram || !b.storage || !b.psu || !casePart) {
    return null;
  }
  if (b.cooler && typeof b.cooler === "object" && "type" in b.cooler && b.cooler.type === "cooler") {
    return b as BuildSelection;
  }
  const coolers = sampleCatalog.filter((p) => p.type === "cooler") as CpuCoolerPart[];
  let picked = pickCheapestCooler(coolers, cpu, casePart);
  if (!picked) {
    const cpuOk = coolers.filter((x) => coolerFitsCpu(x, cpu));
    picked =
      cpuOk.length > 0
        ? cpuOk.reduce((a, x) => (a.price <= x.price ? a : x))
        : coolers[0] ?? null;
  }
  if (!picked) return null;
  return { ...(b as BuildSelection), cooler: picked };
}
