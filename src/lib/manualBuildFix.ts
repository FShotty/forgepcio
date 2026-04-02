import { coolerFitsCase, coolerFitsCpu, pickCheapestCooler } from "@/lib/coolerPick";
import { sampleCatalog } from "@/lib/data/catalog";
import { getCompatibilityIssues } from "@/lib/compatibility";
import type {
  BuildSelection,
  CasePart,
  CpuCoolerPart,
  CpuPart,
  GpuPart,
  MotherboardPart,
  PsuPart,
  RamPart,
} from "@/lib/types";

function byPrice<T extends { price: number }>(parts: T[]): T[] {
  return [...parts].sort((a, b) => a.price - b.price);
}

function pickMotherboardForCpu(cpu: CpuPart, wantsWifi: boolean): MotherboardPart {
  const mbs = sampleCatalog.filter((p) => p.type === "motherboard") as MotherboardPart[];
  const forSocket = mbs.filter((mb) => mb.socket === cpu.socket);
  const withWifi = forSocket.filter((mb) => mb.name.toLowerCase().includes("wifi"));
  const pool = wantsWifi && withWifi.length > 0 ? withWifi : forSocket;
  const sorted = byPrice(pool);
  if (sorted[0]) return sorted[0];
  return forSocket[0] as MotherboardPart;
}

function pickRamForBoard(motherboard: MotherboardPart, preferredCapacityGb: number): RamPart {
  const rams = sampleCatalog.filter((p) => p.type === "ram") as RamPart[];
  const match = rams.filter((r) => r.ramType === motherboard.ramType);
  const atLeast = match.filter((r) => r.capacityGb >= preferredCapacityGb);
  const pool = atLeast.length > 0 ? atLeast : match;
  return byPrice(pool)[0] as RamPart;
}

function pickCaseForGpuAndBoard(gpu: GpuPart, motherboard: MotherboardPart): CasePart {
  const cases = sampleCatalog.filter((p) => p.type === "case") as CasePart[];
  const ok = cases.filter(
    (c) => c.supportedFormFactors.includes(motherboard.formFactor) && c.maxGpuLengthMm >= gpu.lengthMm,
  );
  if (ok.length > 0) return byPrice(ok)[0] as CasePart;
  const formOnly = cases.filter((c) => c.supportedFormFactors.includes(motherboard.formFactor));
  if (formOnly.length > 0) return byPrice(formOnly)[0] as CasePart;
  return byPrice(cases)[0] as CasePart;
}

function pickPsu(minWatts: number): PsuPart {
  const psus = sampleCatalog.filter((p) => p.type === "psu") as PsuPart[];
  const ok = psus.filter((p) => p.wattage >= minWatts);
  if (ok.length > 0) return byPrice(ok)[0] as PsuPart;
  return [...psus].sort((a, b) => b.wattage - a.wattage)[0] as PsuPart;
}

function pickCoolerFor(cpu: CpuPart, casePart: CasePart, current?: CpuCoolerPart): CpuCoolerPart {
  const coolers = sampleCatalog.filter((p) => p.type === "cooler") as CpuCoolerPart[];
  if (
    current &&
    current.type === "cooler" &&
    coolerFitsCpu(current, cpu) &&
    coolerFitsCase(current, casePart)
  ) {
    return current;
  }
  const picked = pickCheapestCooler(coolers, cpu, casePart);
  if (picked) return picked;
  const cpuOk = coolers.filter((c) => coolerFitsCpu(c, cpu));
  if (cpuOk.length > 0) return byPrice(cpuOk)[0] as CpuCoolerPart;
  return byPrice(coolers)[0] as CpuCoolerPart;
}

/**
 * Adjusts motherboard, RAM, case, and PSU so the build matches the CPU/GPU the user picked.
 * Call after manual part selection when socket or RAM mismatches are possible.
 */
export function autoFixCompatibleBuild(
  build: BuildSelection,
  wantsWifi: boolean,
): { build: BuildSelection; notes: string[] } {
  const notes: string[] = [];
  const { cpu, gpu, storage } = build;
  let { motherboard, ram, psu, case: casePart, cooler } = build;

  for (let round = 0; round < 8; round++) {
    cooler = pickCoolerFor(cpu, casePart, cooler);
    const issues = getCompatibilityIssues({
      cpu,
      gpu,
      motherboard,
      ram,
      storage,
      psu,
      case: casePart,
      cooler,
    });
    if (issues.length === 0) break;

    const before = `${motherboard.id}-${ram.id}-${casePart.id}-${psu.id}-${cooler.id}`;

    if (cpu.socket !== motherboard.socket) {
      const next = pickMotherboardForCpu(cpu, wantsWifi);
      motherboard = next;
      notes.push(`Motherboard set to ${motherboard.name} to match ${cpu.name} (${cpu.socket}).`);
    }

    if (ram.ramType !== motherboard.ramType) {
      ram = pickRamForBoard(motherboard, ram.capacityGb);
      notes.push(`RAM set to ${ram.name} for ${motherboard.ramType} compatibility.`);
    }

    if (!casePart.supportedFormFactors.includes(motherboard.formFactor) || gpu.lengthMm > casePart.maxGpuLengthMm) {
      casePart = pickCaseForGpuAndBoard(gpu, motherboard);
      notes.push(`Case set to ${casePart.name} to fit the board and GPU.`);
    }

    const nextCooler = pickCoolerFor(cpu, casePart, cooler);
    if (nextCooler.id !== cooler.id) {
      cooler = nextCooler;
      notes.push(`CPU cooler set to ${cooler.name} for socket and case fit.`);
    }

    const estimatedPeakDraw = cpu.tdpWatts + Math.round(gpu.recommendedPsuWatts * 0.7);
    const minW = Math.max(gpu.recommendedPsuWatts, estimatedPeakDraw + 120);
    if (psu.wattage < minW) {
      psu = pickPsu(minW);
      notes.push(`PSU upgraded to ${psu.wattage}W for safe headroom.`);
    }

    const after = `${motherboard.id}-${ram.id}-${casePart.id}-${psu.id}-${cooler.id}`;
    if (before === after) break;
  }

  return {
    build: { cpu, gpu, motherboard, ram, storage, psu, case: casePart, cooler },
    notes: [...new Set(notes)],
  };
}
