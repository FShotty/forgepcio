import type { RamPart } from "@/lib/types";
import { buildStoreOffers } from "@/lib/storeLinks";

function ram(
  id: string,
  brand: string,
  name: string,
  price: number,
  type: "DDR4" | "DDR5",
  gb: number,
  sticks: number,
  mhz: number,
): RamPart {
  return { id, type: "ram", brand, name, price, ramType: type, capacityGb: gb, sticks, speedMhz: mhz, offers: buildStoreOffers(price, name) };
}

export const allRams: RamPart[] = [
  // ── DDR4 8 GB ───────────────────────────────────────────
  ram("ram-corsair-v-8-3200",     "Corsair",   "Corsair Vengeance LPX 8GB (1x8) DDR4-3200",        48,  "DDR4", 8,  1, 3200),
  ram("ram-kingston-fury-8-3200", "Kingston",  "Kingston FURY Beast 8GB (1x8) DDR4-3200",           45,  "DDR4", 8,  1, 3200),

  // ── DDR4 16 GB ──────────────────────────────────────────
  ram("ram-corsair-v-16-3200",    "Corsair",   "Corsair Vengeance LPX 16GB (2x8) DDR4-3200",      105,  "DDR4", 16, 2, 3200),
  ram("ram-gskill-rv-16-3200",    "G.Skill",   "G.Skill Ripjaws V 16GB (2x8) DDR4-3200",          100,  "DDR4", 16, 2, 3200),
  ram("ram-kingston-fury-16-3200","Kingston",  "Kingston FURY Beast 16GB (2x8) DDR4-3200",         110,  "DDR4", 16, 2, 3200),
  ram("ram-corsair-v-16-3600",    "Corsair",   "Corsair Vengeance LPX 16GB (2x8) DDR4-3600",      120,  "DDR4", 16, 2, 3600),
  ram("ram-gskill-rv-16-3600",    "G.Skill",   "G.Skill Ripjaws V 16GB (2x8) DDR4-3600",          115,  "DDR4", 16, 2, 3600),
  ram("ram-team-vulcan-16-3200",  "TeamGroup", "TeamGroup T-Force Vulcan Z 16GB (2x8) DDR4-3200",  90,  "DDR4", 16, 2, 3200),
  ram("ram-team-vulcan-16-3600",  "TeamGroup", "TeamGroup T-Force Vulcan Z 16GB (2x8) DDR4-3600", 105,  "DDR4", 16, 2, 3600),
  ram("ram-crucial-bl-16-3200",   "Crucial",   "Crucial Ballistix 16GB (2x8) DDR4-3200",           95,  "DDR4", 16, 2, 3200),
  ram("ram-crucial-bl-16-3600",   "Crucial",   "Crucial Ballistix 16GB (2x8) DDR4-3600",          110,  "DDR4", 16, 2, 3600),

  // ── DDR4 32 GB ──────────────────────────────────────────
  ram("ram-corsair-v-32-3200",    "Corsair",   "Corsair Vengeance LPX 32GB (2x16) DDR4-3200",     300,  "DDR4", 32, 2, 3200),
  ram("ram-gskill-rv-32-3200",    "G.Skill",   "G.Skill Ripjaws V 32GB (2x16) DDR4-3200",         290,  "DDR4", 32, 2, 3200),
  ram("ram-corsair-v-32-3600",    "Corsair",   "Corsair Vengeance LPX 32GB (2x16) DDR4-3600",     330,  "DDR4", 32, 2, 3600),
  ram("ram-gskill-rv-32-3600",    "G.Skill",   "G.Skill Ripjaws V 32GB (2x16) DDR4-3600",         315,  "DDR4", 32, 2, 3600),
  ram("ram-crucial-bl-32-3600",   "Crucial",   "Crucial Ballistix 32GB (2x16) DDR4-3600",          320,  "DDR4", 32, 2, 3600),

  // ── DDR4 64 GB ──────────────────────────────────────────
  ram("ram-corsair-v-64-3200",    "Corsair",   "Corsair Vengeance LPX 64GB (2x32) DDR4-3200",     620,  "DDR4", 64, 2, 3200),
  ram("ram-gskill-rv-64-3200",    "G.Skill",   "G.Skill Ripjaws V 64GB (2x32) DDR4-3200",         600,  "DDR4", 64, 2, 3200),
  ram("ram-kingston-fury-64-3200","Kingston",  "Kingston FURY Beast 64GB (2x32) DDR4-3200",        640,  "DDR4", 64, 2, 3200),

  // ── DDR5 16 GB ──────────────────────────────────────────
  ram("ram-corsair-v5-16-5600",   "Corsair",   "Corsair Vengeance DDR5 16GB (2x8) 5600",          225,  "DDR5", 16, 2, 5600),
  ram("ram-gskill-f5-16-5600",    "G.Skill",   "G.Skill Flare X5 16GB (2x8) DDR5-5600",          215,  "DDR5", 16, 2, 5600),
  ram("ram-kingston-f5-16-5600",  "Kingston",  "Kingston FURY Beast DDR5 16GB (2x8) 5600",        230,  "DDR5", 16, 2, 5600),

  // ── DDR5 32 GB ──────────────────────────────────────────
  ram("ram-corsair-v5-32-5600",   "Corsair",   "Corsair Vengeance DDR5 32GB (2x16) 5600",         400,  "DDR5", 32, 2, 5600),
  ram("ram-gskill-tz5-32-6000",   "G.Skill",   "G.Skill Trident Z5 32GB (2x16) DDR5-6000",       450,  "DDR5", 32, 2, 6000),
  ram("ram-gskill-f5-32-5600",    "G.Skill",   "G.Skill Flare X5 32GB (2x16) DDR5-5600",         385,  "DDR5", 32, 2, 5600),
  ram("ram-kingston-f5-32-5600",  "Kingston",  "Kingston FURY Beast DDR5 32GB (2x16) 5600",       410,  "DDR5", 32, 2, 5600),
  ram("ram-team-delta-32-6000",   "TeamGroup", "TeamGroup T-Force Delta DDR5 32GB (2x16) 6000",   420,  "DDR5", 32, 2, 6000),
  ram("ram-crucial-pro-32-5600",  "Crucial",   "Crucial Pro DDR5 32GB (2x16) 5600",               380,  "DDR5", 32, 2, 5600),

  // ── DDR5 64 GB ──────────────────────────────────────────
  ram("ram-corsair-v5-64-5600",   "Corsair",   "Corsair Vengeance DDR5 64GB (2x32) 5600",         790,  "DDR5", 64, 2, 5600),
  ram("ram-gskill-tz5-64-6000",   "G.Skill",   "G.Skill Trident Z5 64GB (2x32) DDR5-6000",       880,  "DDR5", 64, 2, 6000),
  ram("ram-kingston-f5-64-5600",  "Kingston",  "Kingston FURY Beast DDR5 64GB (2x32) 5600",       820,  "DDR5", 64, 2, 5600),
  ram("ram-crucial-pro-64-5600",  "Crucial",   "Crucial Pro DDR5 64GB (2x32) 5600",               760,  "DDR5", 64, 2, 5600),

  // ── DDR5 96 / 128 GB ───────────────────────────────────
  ram("ram-corsair-v5-96-5600",   "Corsair",   "Corsair Vengeance DDR5 96GB (2x48) 5600",        1200,  "DDR5", 96, 2, 5600),
  ram("ram-gskill-tz5-96-6400",   "G.Skill",   "G.Skill Trident Z5 96GB (2x48) DDR5-6400",      1350,  "DDR5", 96, 2, 6400),
  ram("ram-corsair-v5-128-5600",  "Corsair",   "Corsair Vengeance DDR5 128GB (4x32) 5600",       1650,  "DDR5",128, 4, 5600),
];
