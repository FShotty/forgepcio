import type { Part } from "@/lib/types";
import { allCpus } from "./cpus";
import { allGpus } from "./gpus";
import { allMotherboards } from "./motherboards";
import { allRams } from "./rams";
import { allStorages } from "./storages";
import { allPsus } from "./psus";
import { allCases } from "./cases";
import { allCoolers } from "./coolers";

export const fullCatalog: Part[] = [
  ...allCpus,
  ...allCoolers,
  ...allGpus,
  ...allMotherboards,
  ...allRams,
  ...allStorages,
  ...allPsus,
  ...allCases,
];

export { allCpus, allCoolers, allGpus, allMotherboards, allRams, allStorages, allPsus, allCases };
