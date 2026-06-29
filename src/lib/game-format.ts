import type { GameRecord } from "../sync/types";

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
