import { describe, expect, it } from "vitest";
import {
  normalizeGameName,
  pickBestRawgMatch,
  rawgMatchToEnrichment,
  type RawgGameResult,
} from "./rawg";

const candidates: RawgGameResult[] = [
  {
    id: 1,
    slug: "god-of-war-ragnarok",
    name: "God of War Ragnarök",
    metacritic: 94,
    platforms: [
      { platform: { id: 187, slug: "playstation5", name: "PlayStation 5" } },
      { platform: { id: 18, slug: "playstation4", name: "PlayStation 4" } },
    ],
    genres: [{ name: "Action" }],
  },
  {
    id: 2,
    slug: "unrelated-game",
    name: "Unrelated Game",
    metacritic: 60,
    platforms: [{ platform: { id: 4, slug: "pc", name: "PC" } }],
    genres: [{ name: "Shooter" }],
  },
];

describe("normalizeGameName", () => {
  it("strips trademark symbols and normalizes spacing", () => {
    expect(normalizeGameName("eFootball™ 2024")).toBe("efootball 2024");
  });
});

describe("pickBestRawgMatch", () => {
  it("matches by name and PlayStation platform overlap", () => {
    const match = pickBestRawgMatch("God of War Ragnarok", ["PS5"], candidates);
    expect(match?.id).toBe(1);
  });

  it("returns null when no platform overlap", () => {
    const match = pickBestRawgMatch("Unrelated Game", ["PS5"], candidates);
    expect(match).toBeNull();
  });
});

describe("rawgMatchToEnrichment", () => {
  it("maps metacritic to metascore and maps genres", () => {
    expect(rawgMatchToEnrichment(candidates[0])).toEqual({
      metascore: 94,
      genres: ["Action"],
    });
  });

  it("returns null metascore when rating is missing or zero", () => {
    expect(
      rawgMatchToEnrichment({
        id: 3,
        slug: "indie",
        name: "Indie",
        metacritic: 0,
        platforms: [{ platform: { id: 18, slug: "playstation4", name: "PlayStation 4" } }],
      }),
    ).toEqual({
      metascore: null,
      genres: [],
    });
  });
});
