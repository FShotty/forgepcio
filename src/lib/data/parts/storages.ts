import type { StoragePart } from "@/lib/types";
import { buildStoreOffers } from "@/lib/storeLinks";

function nvme(id: string, brand: string, name: string, price: number, gb: number): StoragePart {
  return { id, type: "storage", brand, name, price, capacityGb: gb, interface: "NVMe", offers: buildStoreOffers(price, name) };
}

function sata(id: string, brand: string, name: string, price: number, gb: number): StoragePart {
  return { id, type: "storage", brand, name, price, capacityGb: gb, interface: "SATA", offers: buildStoreOffers(price, name) };
}

export const allStorages: StoragePart[] = [
  // ── NVMe Gen3 ───────────────────────────────────────────
  nvme("sto-wd-sn570-500",       "WD",        "WD Blue SN570 500GB NVMe Gen3",                   68,  500),
  nvme("sto-wd-sn570-1t",        "WD",        "WD Blue SN570 1TB NVMe Gen3",                    110,  1000),
  nvme("sto-crucial-p3-500",     "Crucial",   "Crucial P3 500GB NVMe Gen3",                      60,  500),
  nvme("sto-crucial-p3-1t",      "Crucial",   "Crucial P3 1TB NVMe Gen3",                        95,  1000),
  nvme("sto-crucial-p3-2t",      "Crucial",   "Crucial P3 2TB NVMe Gen3",                       215,  2000),
  nvme("sto-kingston-nv2-1t",    "Kingston",  "Kingston NV2 1TB NVMe Gen3",                      90,  1000),
  nvme("sto-kingston-nv2-2t",    "Kingston",  "Kingston NV2 2TB NVMe Gen3",                     200,  2000),

  // ── NVMe Gen4 ───────────────────────────────────────────
  nvme("sto-samsung-970evo-1t",  "Samsung",   "Samsung 970 EVO Plus 1TB NVMe Gen3",             120,  1000),
  nvme("sto-samsung-980pro-500", "Samsung",   "Samsung 980 PRO 500GB NVMe Gen4",                110,  500),
  nvme("sto-samsung-980pro-1t",  "Samsung",   "Samsung 980 PRO 1TB NVMe Gen4",                  170,  1000),
  nvme("sto-samsung-980pro-2t",  "Samsung",   "Samsung 980 PRO 2TB NVMe Gen4",                  320,  2000),
  nvme("sto-samsung-990pro-1t",  "Samsung",   "Samsung 990 PRO 1TB NVMe Gen4",                  200,  1000),
  nvme("sto-samsung-990pro-2t",  "Samsung",   "Samsung 990 PRO 2TB NVMe Gen4",                  350,  2000),
  nvme("sto-samsung-990pro-4t",  "Samsung",   "Samsung 990 PRO 4TB NVMe Gen4",                  750,  4000),
  nvme("sto-wd-sn850x-1t",      "WD",        "WD Black SN850X 1TB NVMe Gen4",                  170,  1000),
  nvme("sto-wd-sn850x-2t",      "WD",        "WD Black SN850X 2TB NVMe Gen4",                  350,  2000),
  nvme("sto-wd-sn850x-4t",      "WD",        "WD Black SN850X 4TB NVMe Gen4",                  700,  4000),
  nvme("sto-crucial-p5p-1t",    "Crucial",   "Crucial P5 Plus 1TB NVMe Gen4",                  140,  1000),
  nvme("sto-crucial-p5p-2t",    "Crucial",   "Crucial P5 Plus 2TB NVMe Gen4",                  280,  2000),
  nvme("sto-sk-p41-1t",         "SK Hynix",  "SK Hynix Platinum P41 1TB NVMe Gen4",            160,  1000),
  nvme("sto-sk-p41-2t",         "SK Hynix",  "SK Hynix Platinum P41 2TB NVMe Gen4",            300,  2000),
  nvme("sto-seagate-firecuda-1t","Seagate",   "Seagate FireCuda 530 1TB NVMe Gen4",             175,  1000),
  nvme("sto-seagate-firecuda-2t","Seagate",   "Seagate FireCuda 530 2TB NVMe Gen4",             340,  2000),
  nvme("sto-kingston-fury-1t",   "Kingston",  "Kingston FURY Renegade 1TB NVMe Gen4",           155,  1000),
  nvme("sto-kingston-fury-2t",   "Kingston",  "Kingston FURY Renegade 2TB NVMe Gen4",           290,  2000),

  // ── NVMe Gen5 ───────────────────────────────────────────
  nvme("sto-crucial-t700-1t",    "Crucial",   "Crucial T700 1TB NVMe Gen5",                     280,  1000),
  nvme("sto-crucial-t700-2t",    "Crucial",   "Crucial T700 2TB NVMe Gen5",                     480,  2000),
  nvme("sto-samsung-990evo-1t",  "Samsung",   "Samsung 990 EVO 1TB NVMe Gen5",                  180,  1000),
  nvme("sto-samsung-990evo-2t",  "Samsung",   "Samsung 990 EVO 2TB NVMe Gen5",                  340,  2000),

  // ── SATA SSDs ───────────────────────────────────────────
  sata("sto-samsung-870evo-250", "Samsung",   "Samsung 870 EVO 250GB SATA SSD",                  65,  250),
  sata("sto-samsung-870evo-500", "Samsung",   "Samsung 870 EVO 500GB SATA SSD",                 100,  500),
  sata("sto-samsung-870evo-1t",  "Samsung",   "Samsung 870 EVO 1TB SATA SSD",                   150,  1000),
  sata("sto-samsung-870evo-2t",  "Samsung",   "Samsung 870 EVO 2TB SATA SSD",                   280,  2000),
  sata("sto-crucial-mx500-500",  "Crucial",   "Crucial MX500 500GB SATA SSD",                    80,  500),
  sata("sto-crucial-mx500-1t",   "Crucial",   "Crucial MX500 1TB SATA SSD",                     130,  1000),
  sata("sto-wd-blue-sa510-1t",   "WD",        "WD Blue SA510 1TB SATA SSD",                     120,  1000),
  sata("sto-kingston-a400-480",  "Kingston",  "Kingston A400 480GB SATA SSD",                     55,  480),
  sata("sto-kingston-a400-960",  "Kingston",  "Kingston A400 960GB SATA SSD",                    100,  960),
];
