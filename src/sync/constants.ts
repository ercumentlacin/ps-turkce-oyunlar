export const STORE_LOCALE = "tr-tr";
export const STORE_ORIGIN = "https://store.playstation.com";
export const GRAPHQL_ENDPOINT = "https://web.np.playstation.com/api/graphql/v1/op";

/**
 * Persisted query hashes can change when Sony updates the store.
 * To refresh: open store.playstation.com/tr-tr, DevTools → Network,
 * find requests to /api/graphql/v1/op and copy sha256Hash from extensions.
 */
export const GRAPHQL_HASHES = {
  categoryGridRetrieve: "4e41660b6732f35c99fc5541926b7502a09557924e8c2cfebd1beb1a5c8c8f81",
  metGetProductById: "a128042177bd93dd831164103d53b73ef790d56f51dae647064cb8f9d9fc9d1a",
} as const;

export const CATEGORY_GRID_ID = "28c9c2b2-cecc-415c-9a08-482a605cb104";

export const CATEGORY_FACETS = [
  "ageRating",
  "conceptCompatibilityNotices",
  "conceptGenres",
  "conceptReleaseDate",
  "conceptVrCompatibility",
  "webBasePrice",
  "productCompatibilityNotices",
  "productGenres",
  "productReleaseDate",
  "productVrCompatibility",
  "storeDisplayClassification",
  "targetPlatforms",
] as const;

export const PLATFORM_SHARDS = ["PS5", "PS4"] as const;

export const DEFAULT_PAGE_SIZE = 50;
export const DEFAULT_REQUEST_DELAY_MS = 100;
export const DEFAULT_PRODUCT_CONCURRENCY = 6;

export const DB_PATH = "data/sync.db";
export const EXPORT_PATH = "public/data/games.json";
