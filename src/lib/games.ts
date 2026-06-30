import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { GamesExport } from "../sync/types";

const EXPORT_FILE = resolve(process.cwd(), "public/data/games.json");

const EMPTY_EXPORT: GamesExport = {
  syncedAt: new Date(0).toISOString(),
  gameCount: 0,
  games: [],
};

export { formatPlatforms, formatPrice, formatReleaseDate, formatSyncedAt, hasDiscount } from "./game-format";

export function loadGamesExport(): GamesExport {
  if (existsSync(EXPORT_FILE)) {
    const payload = JSON.parse(readFileSync(EXPORT_FILE, "utf8")) as GamesExport;
    if (isGamesExport(payload)) {
      return payload;
    }
  }

  return EMPTY_EXPORT;
}

function isGamesExport(value: unknown): value is GamesExport {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as GamesExport;
  return (
    typeof record.syncedAt === "string" &&
    typeof record.gameCount === "number" &&
    Array.isArray(record.games)
  );
}
