import type { CasePart } from "@/lib/types";
import { buildStoreOffers } from "@/lib/storeLinks";

function tower(
  id: string,
  brand: string,
  name: string,
  price: number,
  ffs: Array<"ATX" | "mATX" | "miniITX">,
  maxGpu: number,
  cooler?: { maxCpuCoolerHeightMm?: number; maxAioRadiatorMm?: number },
): CasePart {
  return {
    id,
    type: "case",
    brand,
    name,
    price,
    supportedFormFactors: ffs,
    maxGpuLengthMm: maxGpu,
    maxCpuCoolerHeightMm: cooler?.maxCpuCoolerHeightMm ?? 170,
    maxAioRadiatorMm: cooler?.maxAioRadiatorMm ?? 360,
    offers: buildStoreOffers(price, name),
  };
}

export const allCases: CasePart[] = [
  // ── ATX Full / Mid Tower ────────────────────────────────
  tower("case-nzxt-h5-flow",        "NZXT",          "NZXT H5 Flow (ATX Mid Tower)",                      95,  ["ATX","mATX","miniITX"], 365),
  tower("case-nzxt-h5-elite",       "NZXT",          "NZXT H5 Elite (ATX Mid Tower, Glass)",             120,  ["ATX","mATX","miniITX"], 365),
  tower("case-nzxt-h7-flow",        "NZXT",          "NZXT H7 Flow (ATX Mid Tower)",                    135,  ["ATX","mATX","miniITX"], 400),
  tower("case-nzxt-h9-flow",        "NZXT",          "NZXT H9 Flow (ATX Full Tower)",                   175,  ["ATX","mATX","miniITX"], 435),
  tower("case-corsair-4000d-af",    "Corsair",       "Corsair 4000D Airflow (ATX Mid Tower)",            105,  ["ATX","mATX","miniITX"], 360),
  tower("case-corsair-5000d-af",    "Corsair",       "Corsair 5000D Airflow (ATX Mid Tower)",            155,  ["ATX","mATX","miniITX"], 420),
  tower("case-corsair-3500x",       "Corsair",       "Corsair 3500X (ATX Mid Tower, Mesh)",              100,  ["ATX","mATX","miniITX"], 370),
  tower("case-fractal-north",       "Fractal Design","Fractal Design North (ATX Mid Tower)",             135,  ["ATX","mATX","miniITX"], 355),
  tower("case-fractal-meshify2c",   "Fractal Design","Fractal Design Meshify 2 Compact (ATX)",          120,  ["ATX","mATX","miniITX"], 360),
  tower("case-fractal-pop-air",     "Fractal Design","Fractal Design Pop Air (ATX Mid Tower)",            90,  ["ATX","mATX","miniITX"], 405),
  tower("case-fractal-torrent",     "Fractal Design","Fractal Design Torrent (ATX Full Tower)",          185,  ["ATX","mATX","miniITX"], 461),
  tower("case-lianli-lancool-216",  "Lian Li",       "Lian Li Lancool 216 (ATX Mid Tower)",              100,  ["ATX","mATX","miniITX"], 392),
  tower("case-lianli-lancool-iii",  "Lian Li",       "Lian Li Lancool III Mesh (ATX Full Tower)",        145,  ["ATX","mATX","miniITX"], 420),
  tower("case-lianli-o11d-evo",     "Lian Li",       "Lian Li O11 Dynamic EVO (ATX Dual Chamber)",       165,  ["ATX","mATX","miniITX"], 422),
  tower("case-phanteks-g360a",      "Phanteks",      "Phanteks Eclipse G360A (ATX Mid Tower)",             90,  ["ATX","mATX","miniITX"], 380),
  tower("case-phanteks-p400a",      "Phanteks",      "Phanteks Eclipse P400A Digital (ATX Mid Tower)",    100,  ["ATX","mATX","miniITX"], 420),
  tower("case-phanteks-p500a",      "Phanteks",      "Phanteks Eclipse P500A (ATX Mid Tower)",            130,  ["ATX","mATX","miniITX"], 435),
  tower("case-cm-td500-mesh",       "Cooler Master", "Cooler Master MasterBox TD500 Mesh V2 (ATX)",       95,  ["ATX","mATX","miniITX"], 410),
  tower("case-cm-h500-mesh",        "Cooler Master", "Cooler Master HAF 500 (ATX Mid Tower)",             110,  ["ATX","mATX","miniITX"], 410),
  tower("case-bequiet-500dx",       "be quiet!",     "be quiet! Pure Base 500DX (ATX Mid Tower)",         110,  ["ATX","mATX","miniITX"], 369),
  tower("case-bequiet-802",         "be quiet!",     "be quiet! Dark Base 802 (ATX Full Tower)",          185,  ["ATX","mATX","miniITX"], 432),

  // ── mATX ────────────────────────────────────────────────
  tower("case-fractal-meshify2m",   "Fractal Design","Fractal Design Meshify 2 Mini (mATX)",             110,  ["mATX","miniITX"], 341, { maxCpuCoolerHeightMm: 167, maxAioRadiatorMm: 360 }),
  tower("case-corsair-2500x",       "Corsair",       "Corsair 2500X (mATX Dual Chamber)",                120,  ["mATX","miniITX"], 400, { maxCpuCoolerHeightMm: 170, maxAioRadiatorMm: 360 }),
  tower("case-thermaltake-s100",    "Thermaltake",   "Thermaltake S100 TG (mATX Mini Tower)",              65,  ["mATX","miniITX"], 330, { maxCpuCoolerHeightMm: 165, maxAioRadiatorMm: 240 }),
  tower("case-cm-q300l-v2",         "Cooler Master", "Cooler Master MasterBox Q300L V2 (mATX)",            55,  ["mATX","miniITX"], 360, { maxCpuCoolerHeightMm: 159, maxAioRadiatorMm: 240 }),
  tower("case-lianli-lancool-205m", "Lian Li",       "Lian Li Lancool 205M (mATX Mini Tower)",             70,  ["mATX","miniITX"], 350, { maxCpuCoolerHeightMm: 170, maxAioRadiatorMm: 280 }),

  // ── mini-ITX / SFF ──────────────────────────────────────
  tower("case-cm-nr200p",           "Cooler Master", "Cooler Master NR200P (mini-ITX SFF)",                90,  ["miniITX"], 330, { maxCpuCoolerHeightMm: 155, maxAioRadiatorMm: 280 }),
  tower("case-cm-nr200p-max",       "Cooler Master", "Cooler Master NR200P MAX (mini-ITX, AIO+PSU)",      185,  ["miniITX"], 330, { maxCpuCoolerHeightMm: 155, maxAioRadiatorMm: 280 }),
  tower("case-nzxt-h1-v2",          "NZXT",          "NZXT H1 V2 (mini-ITX, AIO+PSU incl.)",              220,  ["miniITX"], 324, { maxCpuCoolerHeightMm: 95, maxAioRadiatorMm: 140 }),
  tower("case-lianli-a4-h2o",       "Lian Li",       "Lian Li A4-H2O (mini-ITX, 11L SFF)",                145,  ["miniITX"], 322, { maxCpuCoolerHeightMm: 55, maxAioRadiatorMm: 240 }),
  tower("case-ssupd-meshroom",      "SSUPD",         "SSUPD Meshroom S (mini-ITX SFF)",                   130,  ["miniITX"], 320, { maxCpuCoolerHeightMm: 73, maxAioRadiatorMm: 280 }),
  tower("case-fractal-terra",       "Fractal Design","Fractal Design Terra (mini-ITX, 10L SFF)",          165,  ["miniITX"], 322, { maxCpuCoolerHeightMm: 48, maxAioRadiatorMm: 120 }),
];
