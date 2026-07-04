import { describe, expect, it } from "vitest";
import type { GameRecord } from "../sync/types";
import {
  collectGenres,
  filterAndSortGames,
  filterGames,
  matchesPlatformFilter,
  matchesTurkishSupportFilter,
  sortGames,
} from "./game-filters";

const games: GameRecord[] = [
  {
    id: "1",
    name: "Zelda Benzeri",
    platforms: ["PS4"],
    turkishDubbing: true,
    turkishSubtitles: false,
    coverUrl: null,
    price: 500,
    originalPrice: null,
    discountPercent: null,
    releaseDate: "2020-01-01T00:00:00Z",
    genres: ["Macera"],
    storeUrl: "https://example.com/1",
    metascore: 90,
  },
  {
    id: "2",
    name: "Aksiyon Oyunu",
    platforms: ["PS5"],
    turkishDubbing: false,
    turkishSubtitles: true,
    coverUrl: null,
    price: 200,
    originalPrice: 400,
    discountPercent: 50,
    releaseDate: "2024-06-01T00:00:00Z",
    genres: ["Aksiyon"],
    storeUrl: "https://example.com/2",
    metascore: 70,
  },
  {
    id: "3",
    name: "Tam Türkçe",
    platforms: ["PS4", "PS5"],
    turkishDubbing: true,
    turkishSubtitles: true,
    coverUrl: null,
    price: 100,
    originalPrice: null,
    discountPercent: 10,
    releaseDate: "2023-03-01T00:00:00Z",
    genres: ["Spor", "Aksiyon"],
    storeUrl: "https://example.com/3",
    metascore: null,
  },
];

describe("matchesPlatformFilter", () => {
  it("matches PS4-only games", () => {
    expect(matchesPlatformFilter(games[0], "ps4")).toBe(true);
    expect(matchesPlatformFilter(games[2], "ps4")).toBe(false);
  });

  it("matches PS5-only games", () => {
    expect(matchesPlatformFilter(games[1], "ps5")).toBe(true);
    expect(matchesPlatformFilter(games[0], "ps5")).toBe(false);
  });

  it("matches dual-platform games", () => {
    expect(matchesPlatformFilter(games[2], "both")).toBe(true);
    expect(matchesPlatformFilter(games[0], "both")).toBe(false);
  });
});

describe("matchesTurkishSupportFilter", () => {
  it("filters dubbing-only games", () => {
    expect(matchesTurkishSupportFilter(games[0], "dubbing")).toBe(true);
    expect(matchesTurkishSupportFilter(games[1], "dubbing")).toBe(false);
  });

  it("filters subtitle-only games", () => {
    expect(matchesTurkishSupportFilter(games[1], "subtitles")).toBe(true);
    expect(matchesTurkishSupportFilter(games[0], "subtitles")).toBe(false);
  });

  it("filters games with both dubbing and subtitles", () => {
    expect(matchesTurkishSupportFilter(games[2], "both")).toBe(true);
    expect(matchesTurkishSupportFilter(games[0], "both")).toBe(false);
  });
});

describe("filterGames", () => {
  it("filters by case-insensitive search", () => {
    const result = filterGames(games, {
      search: "aksiyon",
      platform: "all",
      turkishSupport: "all",
      genres: [],
      sort: "name",
    });

    expect(result.map((game) => game.id)).toEqual(["2"]);
  });

  it("filters by selected genres", () => {
    const result = filterGames(games, {
      search: "",
      platform: "all",
      turkishSupport: "all",
      genres: ["Aksiyon"],
      sort: "name",
    });

    expect(result.map((game) => game.id)).toEqual(["2", "3"]);
  });
});

describe("sortGames", () => {
  it("sorts by name A to Z", () => {
    const result = sortGames(games, "name");
    expect(result.map((game) => game.name)).toEqual(["Aksiyon Oyunu", "Tam Türkçe", "Zelda Benzeri"]);
  });

  it("sorts by price ascending", () => {
    const result = sortGames(games, "price-asc");
    expect(result.map((game) => game.price)).toEqual([100, 200, 500]);
  });

  it("sorts by release date newest first", () => {
    const result = sortGames(games, "release");
    expect(result.map((game) => game.id)).toEqual(["2", "3", "1"]);
  });

  it("sorts by discount percent highest first", () => {
    const result = sortGames(games, "discount");
    expect(result.map((game) => game.discountPercent)).toEqual([50, 10, null]);
  });

  it("sorts by metascore highest first with nulls last", () => {
    const result = sortGames(games, "metascore");
    expect(result.map((game) => game.metascore)).toEqual([90, 70, null]);
  });
});

describe("collectGenres", () => {
  it("returns unique sorted genres", () => {
    expect(collectGenres(games)).toEqual(["Aksiyon", "Macera", "Spor"]);
  });
});

describe("filterAndSortGames", () => {
  it("applies filters before sorting", () => {
    const result = filterAndSortGames(games, {
      search: "",
      platform: "all",
      turkishSupport: "all",
      genres: ["Aksiyon"],
      sort: "price-desc",
    });

    expect(result.map((game) => game.id)).toEqual(["2", "3"]);
  });
});
