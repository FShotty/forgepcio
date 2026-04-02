export type PartType =
  | "cpu"
  | "cooler"
  | "gpu"
  | "motherboard"
  | "ram"
  | "storage"
  | "psu"
  | "case";

export type UsageProfile = "gaming" | "school" | "creator" | "balanced";
export type StoreName = "amazon" | "newegg" | "bestbuy";

export interface PartOffer {
  store: StoreName;
  url: string;
  affiliateUrl?: string;
  price?: number;
}

export interface PartBase {
  id: string;
  name: string;
  brand: string;
  price: number;
  type: PartType;
  /** Optional product photo URL (HTTPS). Falls back to type icon in /public/parts */
  imageUrl?: string;
  offers?: PartOffer[];
}

export type CpuSocket = "AM4" | "AM5" | "LGA1700" | "LGA1200" | "LGA1151";

export interface CpuPart extends PartBase {
  type: "cpu";
  socket: CpuSocket;
  integratedGraphics: boolean;
  tdpWatts: number;
}

/** CPU cooler — air tower or AIO. */
export interface CpuCoolerPart extends PartBase {
  type: "cooler";
  coolerType: "air" | "aio";
  /** Sockets supported (mounting kits in box). */
  sockets: CpuSocket[];
  /** Manufacturer TDP rating (W) the cooler is marketed for. */
  tdpRatingWatts: number;
  /** Air: total height in mm. AIO: 0. */
  heightMm: number;
  /** AIO: radiator size (120 / 240 / 280 / 360). Air: 0. */
  radiatorMm: number;
}

export interface GpuPart extends PartBase {
  type: "gpu";
  vramGb: number;
  lengthMm: number;
  recommendedPsuWatts: number;
}

export interface MotherboardPart extends PartBase {
  type: "motherboard";
  socket: CpuSocket;
  formFactor: "ATX" | "mATX" | "miniITX";
  ramType: "DDR4" | "DDR5";
}

export interface RamPart extends PartBase {
  type: "ram";
  ramType: "DDR4" | "DDR5";
  capacityGb: number;
  sticks: number;
  speedMhz: number;
}

export interface StoragePart extends PartBase {
  type: "storage";
  capacityGb: number;
  interface: "NVMe" | "SATA";
}

export interface PsuPart extends PartBase {
  type: "psu";
  wattage: number;
  rating: "Bronze" | "Gold";
}

export interface CasePart extends PartBase {
  type: "case";
  supportedFormFactors: Array<"ATX" | "mATX" | "miniITX">;
  maxGpuLengthMm: number;
  /** Max CPU air tower height (mm) that fits. */
  maxCpuCoolerHeightMm: number;
  /** Largest AIO radiator length (mm) supported (120 / 240 / 280 / 360). 0 = AIO not practical. */
  maxAioRadiatorMm: number;
}

export type Part =
  | CpuPart
  | CpuCoolerPart
  | GpuPart
  | MotherboardPart
  | RamPart
  | StoragePart
  | PsuPart
  | CasePart;

export interface BuildSelection {
  cpu: CpuPart;
  cooler: CpuCoolerPart;
  gpu: GpuPart;
  motherboard: MotherboardPart;
  ram: RamPart;
  storage: StoragePart;
  psu: PsuPart;
  case: CasePart;
}

export interface BuildRecommendation {
  build: BuildSelection;
  totalPrice: number;
  notes: string[];
  offersByPartId: Record<string, PartOffer[]>;
}

export interface SavedBuildRecord {
  id: string;
  name: string;
  budget: number;
  usage: UsageProfile;
  wantsWifi: boolean;
  totalPrice: number;
  build: BuildSelection;
  notes: string[];
  createdAt: string;
}

export interface CommunityThreadSummary {
  id: string;
  title: string;
  body: string;
  authorName: string;
  /** Present when the thread starter has a Forge account */
  authorForgeTag?: string | null;
  replyCount: number;
  hasBuild: boolean;
  upvotes: number;
  downvotes: number;
  createdAt: string;
}

export interface CommunityPostRow {
  id: string;
  parentId: string | null;
  threadRootId: string;
  title: string | null;
  body: string;
  authorName: string;
  buildJson: string | null;
  images: string[];
  upvotes: number;
  downvotes: number;
  createdAt: string;
}

export interface CompletedBuildRow {
  id: string;
  title: string;
  description: string;
  authorName: string;
  buildJson: string | null;
  images: string[];
  avgRating: number;
  ratingCount: number;
  createdAt: string;
}

export type ResellerExtraExpense = { id: string; label: string; amount: number };

export interface ResellerTotals {
  catalogTotal: number;
  partsCost: number;
  extrasTotal: number;
  invested: number;
  salePrice: number | null;
  profit: number | null;
  marginPercent: number | null;
}

export interface ResellerProjectRow {
  id: string;
  name: string;
  build: BuildSelection;
  customCosts: Record<string, number>;
  extraExpenses: ResellerExtraExpense[];
  /** Photo URLs (e.g. finished PC, parts) */
  images: string[];
  salePrice: number | null;
  soldAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  totals: ResellerTotals;
}

export interface ResellerSalePoint {
  date: string;
  profit: number;
  revenue: number;
  cost: number;
}

export interface ResellerStats {
  projectCount: number;
  soldCount: number;
  totalInvestedOpen: number;
  totalRevenue: number;
  totalProfit: number;
  avgMarginPercent: number | null;
  /** Sold projects only, sorted by soldAt */
  profitByMonth: { monthKey: string; monthLabel: string; profit: number; revenue: number; cost: number }[];
  /** Individual daily data points for sold projects, sorted ascending by date */
  dailySales: ResellerSalePoint[];
}
