import type { PsuPart } from "@/lib/types";
import { buildStoreOffers } from "@/lib/storeLinks";

function psu(
  id: string,
  brand: string,
  name: string,
  price: number,
  watts: number,
  rating: "Bronze" | "Gold",
): PsuPart {
  return { id, type: "psu", brand, name, price, wattage: watts, rating, offers: buildStoreOffers(price, name) };
}

export const allPsus: PsuPart[] = [
  // ── 450–550 W (budget) ─────────────────────────────────
  psu("psu-evga-450-br",         "EVGA",         "EVGA 450 BR 450W 80+ Bronze",                     40,  450, "Bronze"),
  psu("psu-corsair-cv450",       "Corsair",      "Corsair CV450 450W 80+ Bronze",                    45,  450, "Bronze"),
  psu("psu-evga-500-br",         "EVGA",         "EVGA 500 BR 500W 80+ Bronze",                     45,  500, "Bronze"),
  psu("psu-corsair-cv550",       "Corsair",      "Corsair CV550 550W 80+ Bronze",                    50,  550, "Bronze"),
  psu("psu-thermaltake-s500",    "Thermaltake",  "Thermaltake Smart 500W 80+ Bronze",                42,  500, "Bronze"),
  psu("psu-evga-550-bq",         "EVGA",         "EVGA 550 BQ 550W 80+ Bronze Semi-Modular",        55,  550, "Bronze"),
  psu("psu-corsair-rm550x",      "Corsair",      "Corsair RM550x 550W 80+ Gold Fully Modular",      90,  550, "Gold"),

  // ── 600–650 W ──────────────────────────────────────────
  psu("psu-evga-600-br",         "EVGA",         "EVGA 600 BR 600W 80+ Bronze",                     50,  600, "Bronze"),
  psu("psu-corsair-rm650",       "Corsair",      "Corsair RM650 650W 80+ Gold Fully Modular",       100,  650, "Gold"),
  psu("psu-corsair-rm650x",      "Corsair",      "Corsair RM650x 650W 80+ Gold Fully Modular",      110,  650, "Gold"),
  psu("psu-seasonic-focus-650",  "Seasonic",     "Seasonic Focus GX-650 650W 80+ Gold",             105,  650, "Gold"),
  psu("psu-msi-a650gf",         "MSI",          "MSI MAG A650GF 650W 80+ Gold Fully Modular",       90,  650, "Gold"),
  psu("psu-bequiet-pg-650",      "be quiet!",    "be quiet! Pure Power 12 M 650W 80+ Gold",        105,  650, "Gold"),
  psu("psu-nzxt-c650",           "NZXT",         "NZXT C650 650W 80+ Gold Fully Modular",           100,  650, "Gold"),
  psu("psu-thermaltake-tg650",   "Thermaltake",  "Thermaltake Toughpower GF3 650W 80+ Gold",       105,  650, "Gold"),

  // ── 750 W ──────────────────────────────────────────────
  psu("psu-corsair-rm750",       "Corsair",      "Corsair RM750 750W 80+ Gold Fully Modular",      115,  750, "Gold"),
  psu("psu-corsair-rm750x",      "Corsair",      "Corsair RM750x 750W 80+ Gold Fully Modular",     135,  750, "Gold"),
  psu("psu-seasonic-focus-750",  "Seasonic",     "Seasonic Focus GX-750 750W 80+ Gold",            140,  750, "Gold"),
  psu("psu-evga-750-g7",         "EVGA",         "EVGA SuperNOVA 750 G7 750W 80+ Gold",            115,  750, "Gold"),
  psu("psu-msi-a750gf",         "MSI",          "MSI MAG A750GF 750W 80+ Gold Fully Modular",     110,  750, "Gold"),
  psu("psu-bequiet-pg-750",      "be quiet!",    "be quiet! Pure Power 12 M 750W 80+ Gold",        120,  750, "Gold"),

  // ── 850 W ──────────────────────────────────────────────
  psu("psu-corsair-rm850x",      "Corsair",      "Corsair RM850x 850W 80+ Gold Fully Modular",     160,  850, "Gold"),
  psu("psu-seasonic-focus-850",  "Seasonic",     "Seasonic Focus GX-850 850W 80+ Gold",            150,  850, "Gold"),
  psu("psu-evga-850-g7",         "EVGA",         "EVGA SuperNOVA 850 G7 850W 80+ Gold",            140,  850, "Gold"),
  psu("psu-bequiet-dp12-850",    "be quiet!",    "be quiet! Dark Power 12 850W 80+ Gold",          180,  850, "Gold"),
  psu("psu-thermaltake-tg850",   "Thermaltake",  "Thermaltake Toughpower GF3 850W 80+ Gold",       140,  850, "Gold"),

  // ── 1000–1200 W ────────────────────────────────────────
  psu("psu-corsair-rm1000x",     "Corsair",      "Corsair RM1000x 1000W 80+ Gold Fully Modular",   200, 1000, "Gold"),
  psu("psu-seasonic-focus-1000",  "Seasonic",     "Seasonic Focus GX-1000 1000W 80+ Gold",          195, 1000, "Gold"),
  psu("psu-corsair-hx1200",      "Corsair",      "Corsair HX1200 1200W 80+ Gold Fully Modular",    265, 1200, "Gold"),
  psu("psu-bequiet-dp13-1000",   "be quiet!",    "be quiet! Dark Power Pro 13 1000W 80+ Gold",     265, 1000, "Gold"),
  psu("psu-seasonic-prime-1000",  "Seasonic",     "Seasonic Prime TX-1000 1000W 80+ Gold",          280, 1000, "Gold"),
];
