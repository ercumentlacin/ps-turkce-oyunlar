import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { GameRecord, GamesExport } from "./types";
import type { StoredGameRow } from "./db";

export function rowsToGameRecords(rows: StoredGameRow[]): GameRecord[] {
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    platforms: JSON.parse(row.platforms),
    turkishDubbing: row.turkish_dubbing === 1,
    turkishSubtitles: row.turkish_subtitles === 1,
    coverUrl: row.cover_url,
    price: row.price,
    originalPrice: row.original_price,
    discountPercent: row.discount_percent,
    releaseDate: row.release_date,
    genres: JSON.parse(row.genres),
    metascore: row.metascore,
    storeUrl: row.store_url,
  }));
}

export function buildGamesExport(rows: StoredGameRow[], syncedAt: string): GamesExport {
  const games = rowsToGameRecords(rows);
  return {
    syncedAt,
    gameCount: games.length,
    games,
  };
}

export function writeGamesExport(exportPath: string, payload: GamesExport) {
  mkdirSync(dirname(exportPath), { recursive: true });
  writeFileSync(exportPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

export function isValidGamesExport(value: unknown): value is GamesExport {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as GamesExport;
  if (typeof record.syncedAt !== "string" || typeof record.gameCount !== "number" || !Array.isArray(record.games)) {
    return false;
  }

  return record.games.every((game) => {
    return (
      typeof game.id === "string" &&
      typeof game.name === "string" &&
      Array.isArray(game.platforms) &&
      typeof game.turkishDubbing === "boolean" &&
      typeof game.turkishSubtitles === "boolean" &&
      (game.metascore === null || typeof game.metascore === "number") &&
      typeof game.storeUrl === "string"
    );
  });
}
