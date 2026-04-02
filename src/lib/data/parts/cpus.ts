import type { CpuPart, CpuSocket } from "@/lib/types";
import { buildStoreOffers } from "@/lib/storeLinks";

function cpu(
  id: string,
  brand: "AMD" | "Intel",
  name: string,
  price: number,
  socket: CpuSocket,
  tdp: number,
  igpu: boolean,
): CpuPart {
  return { id, type: "cpu", brand, name, price, socket, integratedGraphics: igpu, tdpWatts: tdp, offers: buildStoreOffers(price, name) };
}

export const allCpus: CpuPart[] = [
  // ── AMD AM4 ──────────────────────────────────────────────
  cpu("cpu-athlon-3000g",      "AMD", "AMD Athlon 3000G (2C/4T, Radeon iGPU)",          60,  "AM4", 35,  true),
  cpu("cpu-ryzen-3-3100",      "AMD", "AMD Ryzen 3 3100 (4C/8T)",                       75,  "AM4", 65,  false),
  cpu("cpu-ryzen-3-3300x",     "AMD", "AMD Ryzen 3 3300X (4C/8T)",                      90,  "AM4", 65,  false),
  cpu("cpu-ryzen-5-3600",      "AMD", "AMD Ryzen 5 3600 (6C/12T)",                     105,  "AM4", 65,  false),
  cpu("cpu-ryzen-5-3600x",     "AMD", "AMD Ryzen 5 3600X (6C/12T)",                    115,  "AM4", 95,  false),
  cpu("cpu-ryzen-7-3700x",     "AMD", "AMD Ryzen 7 3700X (8C/16T)",                    155,  "AM4", 65,  false),
  cpu("cpu-ryzen-7-3800x",     "AMD", "AMD Ryzen 7 3800X (8C/16T)",                    175,  "AM4", 105, false),
  cpu("cpu-ryzen-9-3900x",     "AMD", "AMD Ryzen 9 3900X (12C/24T)",                   250,  "AM4", 105, false),
  cpu("cpu-ryzen-9-3950x",     "AMD", "AMD Ryzen 9 3950X (16C/32T)",                   370,  "AM4", 105, false),
  cpu("cpu-ryzen-5-5500",      "AMD", "AMD Ryzen 5 5500 (6C/12T)",                      85,  "AM4", 65,  false),
  cpu("cpu-ryzen-5-5600",      "AMD", "AMD Ryzen 5 5600 (6C/12T)",                     155,  "AM4", 65,  false),
  cpu("cpu-ryzen-5-5600x",     "AMD", "AMD Ryzen 5 5600X (6C/12T)",                    175,  "AM4", 65,  false),
  cpu("cpu-ryzen-5-5600g",     "AMD", "AMD Ryzen 5 5600G (6C/12T, Radeon iGPU)",       140,  "AM4", 65,  true),
  cpu("cpu-ryzen-7-5700x",     "AMD", "AMD Ryzen 7 5700X (8C/16T)",                    200,  "AM4", 65,  false),
  cpu("cpu-ryzen-7-5700g",     "AMD", "AMD Ryzen 7 5700G (8C/16T, Radeon iGPU)",       185,  "AM4", 65,  true),
  cpu("cpu-ryzen-7-5700x3d",   "AMD", "AMD Ryzen 7 5700X3D (8C/16T, 3D V-Cache)",     225,  "AM4", 105, false),
  cpu("cpu-ryzen-7-5800x",     "AMD", "AMD Ryzen 7 5800X (8C/16T)",                    225,  "AM4", 105, false),
  cpu("cpu-ryzen-7-5800x3d",   "AMD", "AMD Ryzen 7 5800X3D (8C/16T, 3D V-Cache)",     290,  "AM4", 105, false),
  cpu("cpu-ryzen-9-5900x",     "AMD", "AMD Ryzen 9 5900X (12C/24T)",                   330,  "AM4", 105, false),
  cpu("cpu-ryzen-9-5950x",     "AMD", "AMD Ryzen 9 5950X (16C/32T)",                   430,  "AM4", 105, false),

  // ── AMD AM5 ──────────────────────────────────────────────
  cpu("cpu-ryzen-5-7600",      "AMD", "AMD Ryzen 5 7600 (6C/12T)",                     195,  "AM5", 65,  true),
  cpu("cpu-ryzen-5-7600x",     "AMD", "AMD Ryzen 5 7600X (6C/12T)",                    185,  "AM5", 105, true),
  cpu("cpu-ryzen-7-7700x",     "AMD", "AMD Ryzen 7 7700X (8C/16T)",                    270,  "AM5", 105, true),
  cpu("cpu-ryzen-7-7800x3d",   "AMD", "AMD Ryzen 7 7800X3D (8C/16T, 3D V-Cache)",     430,  "AM5", 120, true),
  cpu("cpu-ryzen-9-7900x",     "AMD", "AMD Ryzen 9 7900X (12C/24T)",                   380,  "AM5", 170, true),
  cpu("cpu-ryzen-9-7950x",     "AMD", "AMD Ryzen 9 7950X (16C/32T)",                   520,  "AM5", 170, true),
  cpu("cpu-ryzen-9-7950x3d",   "AMD", "AMD Ryzen 9 7950X3D (16C/32T, 3D V-Cache)",    690,  "AM5", 120, true),
  cpu("cpu-ryzen-5-9600x",     "AMD", "AMD Ryzen 5 9600X (6C/12T)",                    195,  "AM5", 65,  true),
  cpu("cpu-ryzen-7-9700x",     "AMD", "AMD Ryzen 7 9700X (8C/16T)",                    320,  "AM5", 65,  true),
  cpu("cpu-ryzen-7-9800x3d",   "AMD", "AMD Ryzen 7 9800X3D (8C/16T, 3D V-Cache)",     430,  "AM5", 120, true),
  cpu("cpu-ryzen-9-9900x",     "AMD", "AMD Ryzen 9 9900X (12C/24T)",                   440,  "AM5", 120, true),
  cpu("cpu-ryzen-9-9950x",     "AMD", "AMD Ryzen 9 9950X (16C/32T)",                   600,  "AM5", 170, true),

  // ── Intel LGA1200 (10th/11th gen) ───────────────────────
  cpu("cpu-i3-10100f",         "Intel", "Intel Core i3-10100F (4C/8T)",                  65,  "LGA1200", 65,  false),
  cpu("cpu-i5-10400f",         "Intel", "Intel Core i5-10400F (6C/12T)",                 95,  "LGA1200", 65,  false),
  cpu("cpu-i5-10600k",         "Intel", "Intel Core i5-10600K (6C/12T)",                130,  "LGA1200", 125, true),
  cpu("cpu-i7-10700k",         "Intel", "Intel Core i7-10700K (8C/16T)",                170,  "LGA1200", 125, true),
  cpu("cpu-i5-11400f",         "Intel", "Intel Core i5-11400F (6C/12T)",                100,  "LGA1200", 65,  false),
  cpu("cpu-i5-11600k",         "Intel", "Intel Core i5-11600K (6C/12T)",                140,  "LGA1200", 125, true),
  cpu("cpu-i7-11700k",         "Intel", "Intel Core i7-11700K (8C/16T)",                190,  "LGA1200", 125, true),

  // ── Intel LGA1700 (12th/13th/14th gen) ──────────────────
  cpu("cpu-i3-12100f",         "Intel", "Intel Core i3-12100F (4C/8T)",                  85,  "LGA1700", 58,  false),
  cpu("cpu-i3-12100",          "Intel", "Intel Core i3-12100 (4C/8T, UHD 730)",         105,  "LGA1700", 60,  true),
  cpu("cpu-i5-12400f",         "Intel", "Intel Core i5-12400F (6C/12T)",                140,  "LGA1700", 65,  false),
  cpu("cpu-i5-12600k",         "Intel", "Intel Core i5-12600K (10C/16T)",               195,  "LGA1700", 125, true),
  cpu("cpu-i7-12700k",         "Intel", "Intel Core i7-12700K (12C/20T)",               280,  "LGA1700", 125, true),
  cpu("cpu-i9-12900k",         "Intel", "Intel Core i9-12900K (16C/24T)",               370,  "LGA1700", 125, true),
  cpu("cpu-i5-13400f",         "Intel", "Intel Core i5-13400F (10C/16T)",               170,  "LGA1700", 65,  false),
  cpu("cpu-i5-13600k",         "Intel", "Intel Core i5-13600K (14C/20T)",               260,  "LGA1700", 125, true),
  cpu("cpu-i5-13600kf",        "Intel", "Intel Core i5-13600KF (14C/20T)",              240,  "LGA1700", 125, false),
  cpu("cpu-i7-13700k",         "Intel", "Intel Core i7-13700K (16C/24T)",               365,  "LGA1700", 125, true),
  cpu("cpu-i7-13700kf",        "Intel", "Intel Core i7-13700KF (16C/24T)",              345,  "LGA1700", 125, false),
  cpu("cpu-i9-13900k",         "Intel", "Intel Core i9-13900K (24C/32T)",               510,  "LGA1700", 125, true),
  cpu("cpu-i5-14400f",         "Intel", "Intel Core i5-14400F (10C/16T)",               180,  "LGA1700", 65,  false),
  cpu("cpu-i5-14600k",         "Intel", "Intel Core i5-14600K (14C/20T)",               290,  "LGA1700", 125, true),
  cpu("cpu-i5-14600kf",        "Intel", "Intel Core i5-14600KF (14C/20T)",              270,  "LGA1700", 125, false),
  cpu("cpu-i7-14700k",         "Intel", "Intel Core i7-14700K (20C/28T)",               365,  "LGA1700", 125, true),
  cpu("cpu-i7-14700kf",        "Intel", "Intel Core i7-14700KF (20C/28T)",              345,  "LGA1700", 125, false),
  cpu("cpu-i9-14900k",         "Intel", "Intel Core i9-14900K (24C/32T)",               600,  "LGA1700", 125, true),
  cpu("cpu-i9-14900kf",        "Intel", "Intel Core i9-14900KF (24C/32T)",              575,  "LGA1700", 125, false),

  // ── Intel LGA1151 (budget/legacy) ───────────────────────
  cpu("cpu-i3-9100f",          "Intel", "Intel Core i3-9100F (4C/4T)",                   50,  "LGA1151", 65,  false),
  cpu("cpu-i5-9400f",          "Intel", "Intel Core i5-9400F (6C/6T)",                   70,  "LGA1151", 65,  false),
  cpu("cpu-i5-9600k",          "Intel", "Intel Core i5-9600K (6C/6T)",                   90,  "LGA1151", 95,  true),
  cpu("cpu-i7-9700k",          "Intel", "Intel Core i7-9700K (8C/8T)",                  140,  "LGA1151", 95,  true),
];
