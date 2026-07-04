import { isPlayableGame } from "../domain/is-game";
import {
  hasTurkishSupport,
  languagesFromStoreProduct,
  turkishSupportFlags,
} from "../domain/turkish-support";
import { PlayStationStoreClient } from "./client";
import { mapWithConcurrency } from "./concurrency";
import {
  DB_PATH,
  DEFAULT_PAGE_SIZE,
  DEFAULT_PRODUCT_CONCURRENCY,
  DEFAULT_REQUEST_DELAY_MS,
  EXPORT_PATH,
  PLATFORM_SHARDS,
} from "./constants";
import { buildGamesExport, writeGamesExport } from "./export-json";
import { listTurkishGames, openDatabase, upsertGame } from "./db";
import { enrichGamesWithRawg } from "./rawg-enrich";
import {
  buildStoreUrl,
  isLastCategoryPage,
  mergePlatforms,
  normalizePlatforms,
  parseCategoryPage,
  parseStoreProduct,
  pickCoverUrl,
} from "./parse";
import type { CatalogConcept, Platform, SyncOptions } from "./types";

type CategoryGridResponse = Parameters<typeof parseCategoryPage>[0];

export async function runSync(options: SyncOptions = {}) {
  const pageSize = options.pageSize ?? DEFAULT_PAGE_SIZE;
  const requestDelayMs = options.requestDelayMs ?? DEFAULT_REQUEST_DELAY_MS;
  const dbPath = options.dbPath ?? DB_PATH;
  const exportPath = options.exportPath ?? EXPORT_PATH;
  const syncedAt = new Date().toISOString();

  const client = new PlayStationStoreClient(requestDelayMs);
  const db = openDatabase(dbPath);

  const concepts = await collectCatalogConcepts(client, pageSize, options.maxPagesPerShard);
  const conceptList = [...concepts.values()];
  const selectedConcepts =
    options.maxProducts != null ? conceptList.slice(0, options.maxProducts) : conceptList;

  console.log(`Katalogda ${conceptList.length} benzersiz oyun bulundu.`);

  let stored = 0;
  let skippedNonGame = 0;

  const productResults = await mapWithConcurrency(
    selectedConcepts,
    DEFAULT_PRODUCT_CONCURRENCY,
    async (concept) => {
      const productData = await client.getProductById(concept.productId);
      const product = parseStoreProduct(productData);
      return { concept, product };
    },
  );

  for (const { concept, product } of productResults) {
    if (!isPlayableGame(product.storeDisplayClassification)) {
      skippedNonGame += 1;
      continue;
    }

    const languages = languagesFromStoreProduct(product.spokenLanguages, product.screenLanguages);
    const flags = turkishSupportFlags(languages);
    const existingPlatforms =
      concept.platforms.length > 0 ? concept.platforms : normalizePlatforms(product.platforms);

    upsertGame(db, {
      id: product.id,
      conceptId: concept.conceptId,
      name: product.name,
      platforms: existingPlatforms,
      turkishDubbing: flags.turkishDubbing,
      turkishSubtitles: flags.turkishSubtitles,
      spokenLanguages: product.spokenLanguages,
      screenLanguages: product.screenLanguages,
      storeClassification: product.storeDisplayClassification,
      storeUrl: buildStoreUrl(product.id),
      coverUrl: pickCoverUrl(product.media),
      price: concept.price.price,
      originalPrice: concept.price.originalPrice,
      discountPercent: concept.price.discountPercent,
      releaseDate: product.releaseDate,
      genres: product.combinedLocalizedGenres.map((genre) => genre.value),
      syncedAt,
    });

    stored += 1;
    if (stored % 25 === 0) {
      console.log(`${stored} oyun işlendi...`);
    }
  }

  const turkishRows = listTurkishGames(db);
  await enrichGamesWithRawg(db, turkishRows);
  const enrichedRows = listTurkishGames(db);
  const exportPayload = buildGamesExport(enrichedRows, syncedAt);
  writeGamesExport(exportPath, exportPayload);

  console.log(`SQLite: ${stored} oyun kaydedildi (${skippedNonGame} oyun dışı ürün atlandı).`);
  console.log(`JSON: ${exportPayload.gameCount} Türkçe destekli oyun → ${exportPath}`);
  console.log(`Senkron tamamlandı: ${syncedAt}`);

  db.close();
  return exportPayload;
}

async function collectCatalogConcepts(
  client: PlayStationStoreClient,
  pageSize: number,
  maxPagesPerShard?: number,
) {
  const concepts = new Map<string, CatalogConcept & { platforms: Platform[] }>();

  for (const shard of PLATFORM_SHARDS) {
    let offset = 0;
    let page = 0;

    while (true) {
      if (maxPagesPerShard != null && page >= maxPagesPerShard) {
        break;
      }

      const data = (await client.getCategoryPage(shard, offset, pageSize)) as CategoryGridResponse;
      const pageConcepts = parseCategoryPage(data, shard);

      for (const concept of pageConcepts) {
        const existing = concepts.get(concept.conceptId);
        if (!existing) {
          concepts.set(concept.conceptId, {
            ...concept,
            platforms: [shard],
            price: concept.price,
          });
          continue;
        }

        concepts.set(concept.conceptId, {
          ...existing,
          platforms: mergePlatforms(existing.platforms, [shard]),
        });
      }

      page += 1;
      offset += pageSize;
      console.log(`${shard}: sayfa ${page} (${pageConcepts.length} oyun)`);

      if (isLastCategoryPage(data, pageSize)) {
        break;
      }
    }
  }

  return concepts;
}

export function shouldIncludeInExport(spokenLanguages: string[], screenLanguages: string[]): boolean {
  return hasTurkishSupport(languagesFromStoreProduct(spokenLanguages, screenLanguages));
}
