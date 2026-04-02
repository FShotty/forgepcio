import type { GpuPart } from "@/lib/types";
import { buildStoreOffers } from "@/lib/storeLinks";

function gpu(
  id: string,
  brand: "NVIDIA" | "AMD" | "Intel",
  name: string,
  price: number,
  vram: number,
  len: number,
  psu: number,
): GpuPart {
  return { id, type: "gpu", brand, name, price, vramGb: vram, lengthMm: len, recommendedPsuWatts: psu, offers: buildStoreOffers(price, name) };
}

export const allGpus: GpuPart[] = [
  // ── NVIDIA GeForce RTX 20 series (used market) ─────────
  gpu("gpu-rtx-2060",          "NVIDIA", "NVIDIA GeForce RTX 2060 6GB",                 180, 6,  267, 500),
  gpu("gpu-rtx-2060-super",    "NVIDIA", "NVIDIA GeForce RTX 2060 Super 8GB",           200, 8,  272, 550),
  gpu("gpu-rtx-2070",          "NVIDIA", "NVIDIA GeForce RTX 2070 8GB",                 230, 8,  272, 550),
  gpu("gpu-rtx-2070-super",    "NVIDIA", "NVIDIA GeForce RTX 2070 Super 8GB",           260, 8,  267, 650),
  gpu("gpu-rtx-2080-super",    "NVIDIA", "NVIDIA GeForce RTX 2080 Super 8GB",           300, 8,  272, 650),
  gpu("gpu-rtx-2080-ti",       "NVIDIA", "NVIDIA GeForce RTX 2080 Ti 11GB",             380, 11, 272, 650),

  // ── NVIDIA GeForce RTX 30 series (used/resale) ─────────
  gpu("gpu-rtx-3050",          "NVIDIA", "NVIDIA GeForce RTX 3050 8GB",                 200, 8,  240, 550),
  gpu("gpu-rtx-3060",          "NVIDIA", "NVIDIA GeForce RTX 3060 12GB",                310, 12, 282, 550),
  gpu("gpu-rtx-3060-ti",       "NVIDIA", "NVIDIA GeForce RTX 3060 Ti 8GB",              330, 8,  267, 600),
  gpu("gpu-rtx-3070",          "NVIDIA", "NVIDIA GeForce RTX 3070 8GB",                 350, 8,  267, 650),
  gpu("gpu-rtx-3070-ti",       "NVIDIA", "NVIDIA GeForce RTX 3070 Ti 8GB",              390, 8,  267, 650),
  gpu("gpu-rtx-3080",          "NVIDIA", "NVIDIA GeForce RTX 3080 10GB",                400, 10, 285, 750),
  gpu("gpu-rtx-3080-ti",       "NVIDIA", "NVIDIA GeForce RTX 3080 Ti 12GB",             550, 12, 285, 750),
  gpu("gpu-rtx-3090",          "NVIDIA", "NVIDIA GeForce RTX 3090 24GB",                850, 24, 313, 850),
  gpu("gpu-rtx-3090-ti",       "NVIDIA", "NVIDIA GeForce RTX 3090 Ti 24GB",            1000, 24, 336, 850),

  // ── NVIDIA GeForce RTX 40 series ────────────────────────
  gpu("gpu-rtx-4060",          "NVIDIA", "NVIDIA GeForce RTX 4060 8GB",                 329, 8,  240, 550),
  gpu("gpu-rtx-4060-ti-8",     "NVIDIA", "NVIDIA GeForce RTX 4060 Ti 8GB",              380, 8,  244, 550),
  gpu("gpu-rtx-4060-ti-16",    "NVIDIA", "NVIDIA GeForce RTX 4060 Ti 16GB",             500, 16, 244, 550),
  gpu("gpu-rtx-4070",          "NVIDIA", "NVIDIA GeForce RTX 4070 12GB",                600, 12, 244, 650),
  gpu("gpu-rtx-4070-super",    "NVIDIA", "NVIDIA GeForce RTX 4070 Super 12GB",          700, 12, 244, 650),
  gpu("gpu-rtx-4070-ti",       "NVIDIA", "NVIDIA GeForce RTX 4070 Ti 12GB",             850, 12, 285, 700),
  gpu("gpu-rtx-4070-ti-super", "NVIDIA", "NVIDIA GeForce RTX 4070 Ti Super 16GB",       950, 16, 285, 700),
  gpu("gpu-rtx-4080",          "NVIDIA", "NVIDIA GeForce RTX 4080 16GB",               1150, 16, 304, 750),
  gpu("gpu-rtx-4080-super",    "NVIDIA", "NVIDIA GeForce RTX 4080 Super 16GB",         1250, 16, 304, 750),
  gpu("gpu-rtx-4090",          "NVIDIA", "NVIDIA GeForce RTX 4090 24GB",               2900, 24, 336, 850),

  // ── NVIDIA GeForce RTX 50 series ────────────────────────
  gpu("gpu-rtx-5070",          "NVIDIA", "NVIDIA GeForce RTX 5070 12GB",                640, 12, 261, 650),
  gpu("gpu-rtx-5070-ti",       "NVIDIA", "NVIDIA GeForce RTX 5070 Ti 16GB",            1050, 16, 274, 750),
  gpu("gpu-rtx-5080",          "NVIDIA", "NVIDIA GeForce RTX 5080 16GB",               1350, 16, 304, 850),
  gpu("gpu-rtx-5090",          "NVIDIA", "NVIDIA GeForce RTX 5090 32GB",               4200, 32, 340, 1000),

  // ── AMD Radeon RX 6000 series (used/resale) ─────────────
  gpu("gpu-rx-6500-xt",        "AMD", "AMD Radeon RX 6500 XT 4GB",                     110, 4,  198, 400),
  gpu("gpu-rx-6600",           "AMD", "AMD Radeon RX 6600 8GB",                        175, 8,  237, 500),
  gpu("gpu-rx-6600-xt",        "AMD", "AMD Radeon RX 6600 XT 8GB",                     195, 8,  237, 500),
  gpu("gpu-rx-6650-xt",        "AMD", "AMD Radeon RX 6650 XT 8GB",                     210, 8,  237, 500),
  gpu("gpu-rx-6700-xt",        "AMD", "AMD Radeon RX 6700 XT 12GB",                    250, 12, 267, 650),
  gpu("gpu-rx-6750-xt",        "AMD", "AMD Radeon RX 6750 XT 12GB",                    270, 12, 267, 650),
  gpu("gpu-rx-6800",           "AMD", "AMD Radeon RX 6800 16GB",                       340, 16, 267, 650),
  gpu("gpu-rx-6800-xt",        "AMD", "AMD Radeon RX 6800 XT 16GB",                    380, 16, 267, 750),
  gpu("gpu-rx-6900-xt",        "AMD", "AMD Radeon RX 6900 XT 16GB",                    420, 16, 267, 850),
  gpu("gpu-rx-6950-xt",        "AMD", "AMD Radeon RX 6950 XT 16GB",                    450, 16, 267, 850),

  // ── AMD Radeon RX 7000 series ───────────────────────────
  gpu("gpu-rx-7600",           "AMD", "AMD Radeon RX 7600 8GB",                        270, 8,  204, 550),
  gpu("gpu-rx-7600-xt",        "AMD", "AMD Radeon RX 7600 XT 16GB",                    330, 16, 210, 550),
  gpu("gpu-rx-7700-xt",        "AMD", "AMD Radeon RX 7700 XT 12GB",                    440, 12, 267, 650),
  gpu("gpu-rx-7800-xt",        "AMD", "AMD Radeon RX 7800 XT 16GB",                    500, 16, 267, 650),
  gpu("gpu-rx-7900-gre",       "AMD", "AMD Radeon RX 7900 GRE 16GB",                   580, 16, 276, 700),
  gpu("gpu-rx-7900-xt",        "AMD", "AMD Radeon RX 7900 XT 20GB",                    730, 20, 276, 800),
  gpu("gpu-rx-7900-xtx",       "AMD", "AMD Radeon RX 7900 XTX 24GB",                   900, 24, 287, 800),
  gpu("gpu-rx-9070",           "AMD", "AMD Radeon RX 9070 16GB",                       640, 16, 270, 650),
  gpu("gpu-rx-9070-xt",        "AMD", "AMD Radeon RX 9070 XT 16GB",                    720, 16, 276, 700),

  // ── Intel Arc ───────────────────────────────────────────
  gpu("gpu-arc-a580",          "Intel", "Intel Arc A580 8GB",                           155, 8,  267, 550),
  gpu("gpu-arc-a750",          "Intel", "Intel Arc A750 8GB",                           195, 8,  267, 550),
  gpu("gpu-arc-a770-8",        "Intel", "Intel Arc A770 8GB",                           240, 8,  267, 600),
  gpu("gpu-arc-a770-16",       "Intel", "Intel Arc A770 16GB",                          280, 16, 267, 600),
  gpu("gpu-arc-b580",          "Intel", "Intel Arc B580 12GB",                          299, 12, 254, 550),
];
