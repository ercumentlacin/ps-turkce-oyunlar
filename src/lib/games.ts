import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { GameRecord, GamesExport } from "../sync/types";
import seedGames from "../data/games.seed.json";

const EXPORT_FILE = resolve(process.cwd(), "public/data/games.json");

const liraFormatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 2,
});

const releaseDateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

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

export function formatPrice(amount: number | null): string | null {
  if (amount == null) {
    return null;
  }

  return liraFormatter.format(amount);
}

export function formatReleaseDate(iso: string | null): string | null {
  if (!iso) {
    return null;
  }

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return releaseDateFormatter.format(date);
}

export function hasDiscount(game: Pick<GameRecord, "discountPercent">): boolean {
  return game.discountPercent != null && game.discountPercent > 0;
}
