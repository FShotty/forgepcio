import type { CpuCoolerPart, CpuSocket } from "@/lib/types";
import { buildStoreOffers } from "@/lib/storeLinks";

const ALL: CpuSocket[] = ["AM4", "AM5", "LGA1700", "LGA1200", "LGA1151"];
const AMD_INTEL_MODERN: CpuSocket[] = ["AM4", "AM5", "LGA1700"];

function air(
  id: string,
  brand: string,
  name: string,
  price: number,
  sockets: CpuSocket[],
  tdpRatingWatts: number,
  heightMm: number,
): CpuCoolerPart {
  return {
    id,
    type: "cooler",
    brand,
    name,
    price,
    coolerType: "air",
    sockets,
    tdpRatingWatts,
    heightMm,
    radiatorMm: 0,
    offers: buildStoreOffers(price, name),
  };
}

function aio(
  id: string,
  brand: string,
  name: string,
  price: number,
  sockets: CpuSocket[],
  tdpRatingWatts: number,
  radiatorMm: 120 | 240 | 280 | 360,
): CpuCoolerPart {
  return {
    id,
    type: "cooler",
    brand,
    name,
    price,
    coolerType: "aio",
    sockets,
    tdpRatingWatts,
    heightMm: 0,
    radiatorMm,
    offers: buildStoreOffers(price, name),
  };
}

export const allCoolers: CpuCoolerPart[] = [
  // ── Value / stock-class air ─────────────────────────────
  air("cooler-amd-wraith-prism", "AMD", "AMD Wraith Prism (RGB, boxed)", 28, ["AM4", "AM5"], 105, 95),
  air("cooler-amd-wraith-spire", "AMD", "AMD Wraith Spire (boxed)", 15, ["AM4", "AM5"], 95, 69),
  air("cooler-amd-wraith-stealth", "AMD", "AMD Wraith Stealth (boxed)", 12, ["AM4", "AM5"], 65, 54),
  air("cooler-intel-stock-lga1700", "Intel", "Intel LGA1700 stock cooler (boxed)", 12, ["LGA1700"], 65, 47),
  air("cooler-cm-hyper212-black", "Cooler Master", "Cooler Master Hyper 212 Black Edition", 42, ALL, 180, 154),
  air("cooler-cm-hyper212-spectrum", "Cooler Master", "Cooler Master Hyper 212 Spectrum V3", 48, ALL, 190, 152),
  air("cooler-deepcool-ak400", "DeepCool", "DeepCool AK400", 38, ALL, 220, 155),
  air("cooler-deepcool-ak500", "DeepCool", "DeepCool AK500", 52, ALL, 240, 158),
  air("cooler-deepcool-ag400", "DeepCool", "DeepCool AG400 ARGB", 35, ALL, 200, 150),
  air("cooler-idcooling-se214xt", "ID-COOLING", "ID-COOLING SE-214-XT ARGB", 32, ALL, 180, 148),
  air("cooler-jonsbo-cr1400evo", "Jonsbo", "Jonsbo CR-1400 EVO ARGB", 28, ALL, 135, 126),
  air("cooler-arctic-freezer36", "Arctic", "Arctic Freezer 36 (dual fan)", 46, AMD_INTEL_MODERN, 230, 159),
  air("cooler-thermalright-assassin120se", "Thermalright", "Thermalright Peerless Assassin 120 SE", 42, ALL, 265, 157),
  air("cooler-thermalright-phantom120", "Thermalright", "Thermalright Phantom Spirit 120 EVO", 48, ALL, 280, 157),
  aio("cooler-thermalright-frozen360", "Thermalright", "Thermalright Frozen Magic 360 Scenic V2", 115, AMD_INTEL_MODERN, 300, 360),
  air("cooler-bq-purerock2", "be quiet!", "be quiet! Pure Rock 2", 44, ALL, 190, 155),
  air("cooler-bq-purerock3", "be quiet!", "be quiet! Pure Rock 3", 52, ALL, 220, 156),
  air("cooler-bq-shadowrock3", "be quiet!", "be quiet! Shadow Rock 3", 58, ALL, 190, 163),
  air("cooler-bq-darkrock4", "be quiet!", "be quiet! Dark Rock 4", 78, ALL, 200, 159),
  air("cooler-bq-darkrockpro5", "be quiet!", "be quiet! Dark Rock Pro 5", 105, ALL, 270, 168),
  air("cooler-noctua-nh-l9a", "Noctua", "Noctua NH-L9a-AM5 / AM4 chromax.black", 58, ["AM4", "AM5"], 65, 37),
  air("cooler-noctua-nh-l9i", "Noctua", "Noctua NH-L9i-17xx chromax.black", 58, ["LGA1700", "LGA1200"], 65, 37),
  air("cooler-noctua-nh-u9s", "Noctua", "Noctua NH-U9S chromax.black", 78, ALL, 200, 125),
  air("cooler-noctua-nh-u12a", "Noctua", "Noctua NH-U12A chromax.black", 138, ALL, 230, 158),
  air("cooler-noctua-nh-d12l", "Noctua", "Noctua NH-D12L", 98, ALL, 210, 145),
  air("cooler-noctua-nh-d15", "Noctua", "Noctua NH-D15 chromax.black", 128, ALL, 280, 165),
  air("cooler-noctua-nh-d15g2", "Noctua", "Noctua NH-D15 G2", 148, AMD_INTEL_MODERN, 300, 168),
  air("cooler-scythe-fuma3", "Scythe", "Scythe Fuma 3 Rev.B", 68, ALL, 250, 154),
  air("cooler-scythe-mugen5", "Scythe", "Scythe Mugen 5 Black Edition", 62, ALL, 220, 155),
  air("cooler-deepcool-ak620", "DeepCool", "DeepCool AK620 Digital", 78, ALL, 260, 160),
  air("cooler-deepcool-assassin4", "DeepCool", "DeepCool Assassin IV", 118, AMD_INTEL_MODERN, 280, 164),
  air("cooler-deepcool-assassin4s", "DeepCool", "DeepCool Assassin IV Sage", 98, AMD_INTEL_MODERN, 250, 164),
  air("cooler-cm-ma620m", "Cooler Master", "Cooler Master MasterAir MA620M", 95, ALL, 250, 165),

  // ── 120mm AIO (SFF / compact) ────────────────────────────
  aio("cooler-cm-ml120l", "Cooler Master", "Cooler Master MasterLiquid ML120L V2 RGB", 72, ALL, 200, 120),
  aio("cooler-arctic-lf3-120", "Arctic", "Arctic Liquid Freezer III 120", 88, AMD_INTEL_MODERN, 220, 120),
  aio("cooler-nzxt-kraken120", "NZXT", "NZXT Kraken 120", 98, AMD_INTEL_MODERN, 200, 120),

  // ── 240mm AIO ───────────────────────────────────────────
  aio("cooler-cm-ml240l", "Cooler Master", "Cooler Master MasterLiquid 240L Core ARGB", 88, ALL, 250, 240),
  aio("cooler-cm-pl240-flux", "Cooler Master", "Cooler Master PL240 Flux", 118, ALL, 280, 240),
  aio("cooler-corsair-h100i-rgb", "Corsair", "Corsair iCUE H100i RGB ELITE", 128, ALL, 280, 240),
  aio("cooler-corsair-h100i-lcd", "Corsair", "Corsair iCUE H100i ELITE LCD XT", 168, ALL, 300, 240),
  aio("cooler-nzxt-kraken240", "NZXT", "NZXT Kraken 240 RGB", 138, AMD_INTEL_MODERN, 280, 240),
  aio("cooler-nzxt-kraken-core240", "NZXT", "NZXT Kraken Core 240", 118, AMD_INTEL_MODERN, 260, 240),
  aio("cooler-arctic-lf3-240", "Arctic", "Arctic Liquid Freezer III 240", 108, AMD_INTEL_MODERN, 300, 240),
  aio("cooler-arctic-lf2-240", "Arctic", "Arctic Liquid Freezer II 240", 98, ALL, 280, 240),
  aio("cooler-lianli-galahad240", "Lian Li", "Lian Li Galahad II Trinity 240", 148, AMD_INTEL_MODERN, 290, 240),
  aio("cooler-ek-nucleus240", "EKWB", "EK Nucleus CR240 Dark", 158, AMD_INTEL_MODERN, 300, 240),
  aio("cooler-msi-mag240r", "MSI", "MSI MAG CoreLiquid 240R V2", 98, ALL, 250, 240),
  aio("cooler-asus-ryuo240", "ASUS", "ASUS ROG Ryuo III 240 ARGB", 178, AMD_INTEL_MODERN, 290, 240),
  aio("cooler-tt-th240v2", "Thermaltake", "Thermaltake TH240 V2 Ultra ARGB", 108, ALL, 260, 240),
  aio("cooler-deepcool-lt720-240", "DeepCool", "DeepCool LT520 / MYSTIQUE 240", 128, AMD_INTEL_MODERN, 280, 240),

  // ── 280mm AIO ───────────────────────────────────────────
  aio("cooler-corsair-h115i", "Corsair", "Corsair iCUE H115i RGB ELITE", 148, ALL, 300, 280),
  aio("cooler-nzxt-kraken280", "NZXT", "NZXT Kraken 280 RGB", 158, AMD_INTEL_MODERN, 300, 280),
  aio("cooler-arctic-lf3-280", "Arctic", "Arctic Liquid Freezer III 280", 128, AMD_INTEL_MODERN, 320, 280),
  aio("cooler-fractal-celsius28", "Fractal Design", "Fractal Design Celsius+ S28 Prisma", 168, ALL, 300, 280),
  aio("cooler-lianli-hydroshift280", "Lian Li", "Lian Li HydroShift 280 LCD", 198, AMD_INTEL_MODERN, 310, 280),

  // ── 360mm AIO ───────────────────────────────────────────
  aio("cooler-cm-ml360l", "Cooler Master", "Cooler Master MasterLiquid 360L Core ARGB", 108, ALL, 320, 360),
  aio("cooler-cm-pl360-flux", "Cooler Master", "Cooler Master PL360 Flux", 148, ALL, 350, 360),
  aio("cooler-corsair-h150i-rgb", "Corsair", "Corsair iCUE H150i RGB ELITE", 168, ALL, 350, 360),
  aio("cooler-corsair-h150i-lcd", "Corsair", "Corsair iCUE H150i ELITE LCD XT", 228, ALL, 380, 360),
  aio("cooler-nzxt-kraken360", "NZXT", "NZXT Kraken 360 RGB", 198, AMD_INTEL_MODERN, 350, 360),
  aio("cooler-nzxt-kraken-elite360", "NZXT", "NZXT Kraken Elite 360 RGB", 268, AMD_INTEL_MODERN, 380, 360),
  aio("cooler-nzxt-kraken-core360", "NZXT", "NZXT Kraken Core 360", 158, AMD_INTEL_MODERN, 320, 360),
  aio("cooler-arctic-lf3-360", "Arctic", "Arctic Liquid Freezer III 360", 148, AMD_INTEL_MODERN, 380, 360),
  aio("cooler-arctic-lf2-360", "Arctic", "Arctic Liquid Freezer II 360", 128, ALL, 350, 360),
  aio("cooler-lianli-galahad360", "Lian Li", "Lian Li Galahad II Trinity 360", 188, AMD_INTEL_MODERN, 360, 360),
  aio("cooler-lianli-hydroshift360", "Lian Li", "Lian Li HydroShift 360 LCD", 248, AMD_INTEL_MODERN, 380, 360),
  aio("cooler-ek-nucleus360", "EKWB", "EK Nucleus CR360 Lux D-RGB", 228, AMD_INTEL_MODERN, 400, 360),
  aio("cooler-msi-mag360r", "MSI", "MSI MAG CoreLiquid 360R V2", 128, ALL, 320, 360),
  aio("cooler-msi-mpg360", "MSI", "MSI MPG CORELIQUID D360", 218, AMD_INTEL_MODERN, 380, 360),
  aio("cooler-asus-ryujin360", "ASUS", "ASUS ROG Ryujin III 360 ARGB", 298, AMD_INTEL_MODERN, 400, 360),
  aio("cooler-asus-ryuo360", "ASUS", "ASUS ROG Ryuo III 360 ARGB", 228, AMD_INTEL_MODERN, 360, 360),
  aio("cooler-deepcool-lt720", "DeepCool", "DeepCool LT720 / MYSTIQUE 360", 158, AMD_INTEL_MODERN, 350, 360),
  aio("cooler-deepcool-lt820", "DeepCool", "DeepCool MYSTIQUE 360 (Gen2)", 188, AMD_INTEL_MODERN, 380, 360),
  aio("cooler-tt-th360v2", "Thermaltake", "Thermaltake TH360 V2 Ultra ARGB", 138, ALL, 330, 360),
  aio("cooler-bq-pureloop3-360", "be quiet!", "be quiet! Pure Loop 3 360 FX", 148, ALL, 340, 360),
  aio("cooler-fractal-celsius36", "Fractal Design", "Fractal Design Celsius+ S36 Prisma", 188, ALL, 360, 360),
  aio("cooler-phanteks-glacier360", "Phanteks", "Phanteks Glacier One 360D30", 178, AMD_INTEL_MODERN, 360, 360),
];
