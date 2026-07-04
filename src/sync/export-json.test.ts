import { describe, expect, it } from "vitest";
import { buildGamesExport, isValidGamesExport } from "./export-json";
import type { StoredGameRow } from "./db";

const sampleRow: StoredGameRow = {
  id: "EP0001-CUSA00001_00-SAMPLEGAME000",
  concept_id: "10000001",
  name: "Örnek Oyun",
  platforms: JSON.stringify(["PS5"]),
  turkish_dubbing: 0,
  turkish_subtitles: 1,
  spoken_languages: JSON.stringify(["en"]),
  screen_languages: JSON.stringify(["tr", "en"]),
  store_classification: "FULL_GAME",
  store_url: "https://store.playstation.com/tr-tr/product/EP0001-CUSA00001_00-SAMPLEGAME000",
  cover_url: null,
  price: null,
  original_price: null,
  discount_percent: null,
  release_date: "2024-01-01T00:00:00.000Z",
  genres: JSON.stringify(["Aksiyon"]),
  metascore: 82,
  synced_at: "2026-06-29T12:00:00.000Z",
};

describe("buildGamesExport", () => {
  it("includes syncedAt and gameCount metadata", () => {
    const payload = buildGamesExport([sampleRow], "2026-06-29T12:00:00.000Z");

    expect(payload.syncedAt).toBe("2026-06-29T12:00:00.000Z");
    expect(payload.gameCount).toBe(1);
    expect(payload.games[0]).toMatchObject({
      id: sampleRow.id,
      name: "Örnek Oyun",
      turkishSubtitles: true,
      turkishDubbing: false,
      storeUrl: sampleRow.store_url,
    });
  });

  it("validates export shape including rich card fields", () => {
    const payload = buildGamesExport(
      [
        {
          ...sampleRow,
          cover_url: "https://example.com/cover.jpg",
          price: 579.99,
          original_price: 2899.99,
          discount_percent: 80,
        },
      ],
      "2026-06-29T12:00:00.000Z",
    );
    expect(isValidGamesExport(payload)).toBe(true);
    expect(payload.games[0]).toMatchObject({
      coverUrl: "https://example.com/cover.jpg",
      price: 579.99,
      originalPrice: 2899.99,
      discountPercent: 80,
      genres: ["Aksiyon"],
      metascore: 82,
      releaseDate: "2024-01-01T00:00:00.000Z",
    });
    expect(isValidGamesExport({ syncedAt: "x", gameCount: "1", games: [] })).toBe(false);
  });
});
