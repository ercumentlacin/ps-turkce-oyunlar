import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { GamesExport } from "../sync/types";
import seedGames from "../data/games.seed.json";

const EXPORT_FILE = resolve(process.cwd(), "public/data/games.json");

export { formatPlatforms, formatPrice, formatReleaseDate, formatSyncedAt, hasDiscount } from "./game-format";

export function loadGamesExport(): GamesExport {
  if (existsSync(EXPORT_FILE)) {
    const payload = JSON.parse(readFileSync(EXPORT_FILE, "utf8")) as GamesExport;
    if (isGamesExport(payload)) {
      return payload;
    }
  }

  return seedGames as GamesExport;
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
