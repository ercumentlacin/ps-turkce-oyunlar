import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { GamesExport } from "../sync/types";
import seedGames from "../data/games.seed.json";

const EXPORT_FILE = resolve(process.cwd(), "public/data/games.json");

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

export function formatPlatforms(platforms: string[]): string {
  if (platforms.includes("PS4") && platforms.includes("PS5")) {
    return "PS4 + PS5";
  }

  return platforms.join(", ");
}

export function formatSyncedAt(iso: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(iso));
}
