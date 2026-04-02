import { coolerFitsCase, coolerFitsCpu } from "@/lib/coolerPick";
import type { BuildSelection } from "@/lib/types";

/** Rough peak system load (CPU + GPU-heavy draw + small overhead for board/RAM/storage/fans). */
export function estimatePeakLoadWatts(build: BuildSelection): number {
  const base = build.cpu.tdpWatts + Math.round(build.gpu.recommendedPsuWatts * 0.7) + 45;
  return base + (build.cooler.coolerType === "aio" ? 5 : 0);
}

/** Minimum PSU wattage we recommend for this build (matches compatibility checks). */
export function recommendedPsuFloorWatts(build: BuildSelection): number {
  const estimatedPeakDraw = build.cpu.tdpWatts + Math.round(build.gpu.recommendedPsuWatts * 0.7);
  return Math.max(build.gpu.recommendedPsuWatts, estimatedPeakDraw + 120);
}

export function getCompatibilityIssues(build: BuildSelection): string[] {
  const issues: string[] = [];

  if (build.cpu.socket !== build.motherboard.socket) {
    issues.push("CPU socket does not match motherboard socket.");
  }

  if (build.ram.ramType !== build.motherboard.ramType) {
    issues.push("RAM generation is not supported by the motherboard.");
  }

  if (!build.case.supportedFormFactors.includes(build.motherboard.formFactor)) {
    issues.push("Motherboard form factor is not supported by the case.");
  }

  if (build.gpu.lengthMm > build.case.maxGpuLengthMm) {
    issues.push("GPU is too long for the selected case.");
  }

  if (!coolerFitsCpu(build.cooler, build.cpu)) {
    issues.push("CPU cooler does not match the CPU socket or TDP class.");
  }

  if (!coolerFitsCase(build.cooler, build.case)) {
    issues.push("CPU cooler does not fit the case (tower height or AIO radiator size).");
  }

  const recommendedPsu = recommendedPsuFloorWatts(build);

  if (build.psu.wattage < recommendedPsu) {
    issues.push("PSU wattage is too low for safe headroom.");
  }

  return issues;
}
