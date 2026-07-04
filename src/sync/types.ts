export type Platform = "PS4" | "PS5";

export type GameRecord = {
  id: string;
  name: string;
  platforms: Platform[];
  turkishDubbing: boolean;
  turkishSubtitles: boolean;
  coverUrl: string | null;
  price: number | null;
  originalPrice: number | null;
  discountPercent: number | null;
  releaseDate: string | null;
  genres: string[];
  metascore: number | null;
  storeUrl: string;
};

export type GamesExport = {
  syncedAt: string;
  gameCount: number;
  games: GameRecord[];
};

export type SkuPrice = {
  basePrice: string;
  discountText: string | null;
  discountedPrice: string;
  isFree: boolean;
};

export type ParsedPrice = {
  price: number | null;
  originalPrice: number | null;
  discountPercent: number | null;
};

export type CatalogConcept = {
  conceptId: string;
  name: string;
  productId: string;
  shard: Platform;
  price: ParsedPrice;
};

export type StoreProduct = {
  id: string;
  name: string;
  spokenLanguages: string[];
  screenLanguages: string[];
  storeDisplayClassification: string | null;
  platforms: string[];
  releaseDate: string | null;
  media: Array<{ role: string; type: string; url: string }>;
  combinedLocalizedGenres: Array<{ value: string }>;
};

export type SyncOptions = {
  maxPagesPerShard?: number;
  maxProducts?: number;
  pageSize?: number;
  requestDelayMs?: number;
  dbPath?: string;
  exportPath?: string;
};
