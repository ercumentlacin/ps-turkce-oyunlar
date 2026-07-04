import type Database from "better-sqlite3";
import { mapWithConcurrency } from "./concurrency";
import type { StoredGameRow } from "./db";
import { updateGameEnrichment } from "./db";
import {
  getRawgApiKey,
  pickBestRawgMatch,
  platformsToRawgIds,
  RawgClient,
  rawgMatchToEnrichment,
  type RawgGameMatch,
} from "./rawg";
import type { Platform } from "./types";

const RAWG_ENRICH_CONCURRENCY = 1;

export type EnrichmentResult = {
  enriched: number;
  matched: number;
  skipped: boolean;
};

export async function enrichGamesWithRawg(
  db: Database.Database,
  rows: StoredGameRow[],
): Promise<EnrichmentResult> {
  const apiKey = getRawgApiKey();
  if (!apiKey) {
    console.log("RAWG API anahtarı yok; metascore zenginleştirmesi atlandı.");
    return { enriched: 0, matched: 0, skipped: true };
  }

  const client = new RawgClient(apiKey);
  let matched = 0;
  let processed = 0;

  await mapWithConcurrency(rows, RAWG_ENRICH_CONCURRENCY, async (row) => {
    const storePlatforms = JSON.parse(row.platforms) as Platform[];
    const storeGenres = JSON.parse(row.genres) as string[];

    if (row.metascore != null && storeGenres.length > 0) {
      return;
    }

    const platformIds = platformsToRawgIds(storePlatforms);
    let enrichment: RawgGameMatch = { metascore: row.metascore, genres: storeGenres };

    try {
      const candidates = await client.searchGames(row.name, platformIds);
      const bestMatch = pickBestRawgMatch(row.name, storePlatforms, candidates);
      if (bestMatch) {
        enrichment = rawgMatchToEnrichment(bestMatch);
        matched += 1;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`RAWG eşleştirme atlandı (${row.name}): ${message}`);
    }

    const genres =
      storeGenres.length === 0 && enrichment.genres.length > 0 ? enrichment.genres : storeGenres;
    const metascore = enrichment.metascore ?? row.metascore;

    updateGameEnrichment(db, row.id, {
      metascore,
      genres,
    });
    processed += 1;
  });

  console.log(`RAWG: ${matched}/${rows.length} oyun eşleştirildi (${processed} sorgulandı).`);
  return { enriched: processed, matched, skipped: false };
}
