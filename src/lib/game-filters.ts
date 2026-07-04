import type { GameRecord } from "../sync/types";

export type PlatformFilter = "all" | "ps4" | "ps5" | "both";
export type TurkishSupportFilter = "all" | "dubbing" | "subtitles" | "both";
export type SortMode = "name" | "price-asc" | "price-desc" | "release" | "discount" | "metascore";

export type GameFilterState = {
  search: string;
  platform: PlatformFilter;
  turkishSupport: TurkishSupportFilter;
  genres: string[];
  sort: SortMode;
};

export const DEFAULT_FILTER_STATE: GameFilterState = {
  search: "",
  platform: "all",
  turkishSupport: "all",
  genres: [],
  sort: "name",
};

export function collectGenres(games: GameRecord[]): string[] {
  const genres = new Set<string>();
  for (const game of games) {
    for (const genre of game.genres) {
      genres.add(genre);
    }
  }

  return [...genres].sort((a, b) => a.localeCompare(b, "tr"));
}

export function matchesPlatformFilter(game: GameRecord, platform: PlatformFilter): boolean {
  if (platform === "all") {
    return true;
  }

  const hasPs4 = game.platforms.includes("PS4");
  const hasPs5 = game.platforms.includes("PS5");

  if (platform === "ps4") {
    return hasPs4 && !hasPs5;
  }

  if (platform === "ps5") {
    return hasPs5 && !hasPs4;
  }

  return hasPs4 && hasPs5;
}

export function matchesTurkishSupportFilter(
  game: Pick<GameRecord, "turkishDubbing" | "turkishSubtitles">,
  filter: TurkishSupportFilter,
): boolean {
  if (filter === "all") {
    return true;
  }

  if (filter === "dubbing") {
    return game.turkishDubbing && !game.turkishSubtitles;
  }

  if (filter === "subtitles") {
    return game.turkishSubtitles && !game.turkishDubbing;
  }

  return game.turkishDubbing && game.turkishSubtitles;
}

export function matchesSearch(game: Pick<GameRecord, "name">, search: string): boolean {
  const query = search.trim().toLocaleLowerCase("tr");
  if (!query) {
    return true;
  }

  return game.name.toLocaleLowerCase("tr").includes(query);
}

export function matchesGenreFilter(game: Pick<GameRecord, "genres">, genres: string[]): boolean {
  if (genres.length === 0) {
    return true;
  }

  return genres.some((genre) => game.genres.includes(genre));
}

export function filterGames(games: GameRecord[], state: GameFilterState): GameRecord[] {
  return games.filter(
    (game) =>
      matchesSearch(game, state.search) &&
      matchesPlatformFilter(game, state.platform) &&
      matchesTurkishSupportFilter(game, state.turkishSupport) &&
      matchesGenreFilter(game, state.genres),
  );
}

function compareNullableNumbers(
  left: number | null,
  right: number | null,
  direction: "asc" | "desc",
): number {
  if (left == null && right == null) {
    return 0;
  }

  if (left == null) {
    return 1;
  }

  if (right == null) {
    return -1;
  }

  return direction === "asc" ? left - right : right - left;
}

function compareNullableDates(left: string | null, right: string | null): number {
  if (!left && !right) {
    return 0;
  }

  if (!left) {
    return 1;
  }

  if (!right) {
    return -1;
  }

  return new Date(right).getTime() - new Date(left).getTime();
}

export function sortGames(games: GameRecord[], sort: SortMode): GameRecord[] {
  const sorted = [...games];

  sorted.sort((left, right) => {
    switch (sort) {
      case "name":
        return left.name.localeCompare(right.name, "tr");
      case "price-asc":
        return compareNullableNumbers(left.price, right.price, "asc");
      case "price-desc":
        return compareNullableNumbers(left.price, right.price, "desc");
      case "release":
        return compareNullableDates(left.releaseDate, right.releaseDate);
      case "discount":
        return compareNullableNumbers(left.discountPercent, right.discountPercent, "desc");
      case "metascore":
        return compareNullableNumbers(left.metascore, right.metascore, "desc");
      default:
        return 0;
    }
  });

  return sorted;
}

export function filterAndSortGames(games: GameRecord[], state: GameFilterState): GameRecord[] {
  return sortGames(filterGames(games, state), state.sort);
}

export function parseFilterStateFromSearchParams(params: URLSearchParams): GameFilterState {
  const platform = params.get("platform");
  const turkishSupport = params.get("destek");
  const sort = params.get("siralama");
  const genres = params.get("tur");

  return {
    search: params.get("ara") ?? "",
    platform: isPlatformFilter(platform) ? platform : DEFAULT_FILTER_STATE.platform,
    turkishSupport: isTurkishSupportFilter(turkishSupport)
      ? turkishSupport
      : DEFAULT_FILTER_STATE.turkishSupport,
    genres: genres ? genres.split(",").filter(Boolean) : [],
    sort: isSortMode(sort) ? sort : DEFAULT_FILTER_STATE.sort,
  };
}

export function filterStateToSearchParams(state: GameFilterState): URLSearchParams {
  const params = new URLSearchParams();

  if (state.search.trim()) {
    params.set("ara", state.search.trim());
  }

  if (state.platform !== "all") {
    params.set("platform", state.platform);
  }

  if (state.turkishSupport !== "all") {
    params.set("destek", state.turkishSupport);
  }

  if (state.genres.length > 0) {
    params.set("tur", state.genres.join(","));
  }

  if (state.sort !== "name") {
    params.set("siralama", state.sort);
  }

  return params;
}

function isPlatformFilter(value: string | null): value is PlatformFilter {
  return value === "all" || value === "ps4" || value === "ps5" || value === "both";
}

function isTurkishSupportFilter(value: string | null): value is TurkishSupportFilter {
  return value === "all" || value === "dubbing" || value === "subtitles" || value === "both";
}

function isSortMode(value: string | null): value is SortMode {
  return (
    value === "name" ||
    value === "price-asc" ||
    value === "price-desc" ||
    value === "release" ||
    value === "discount" ||
    value === "metascore"
  );
}
