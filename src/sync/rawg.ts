import type { Platform } from "./types";

const RAWG_API_BASE = "https://api.rawg.io/api";

/** RAWG platform IDs for PlayStation consoles. */
export const RAWG_PLATFORM_IDS: Record<Platform, number> = {
  PS4: 18,
  PS5: 187,
};

const RAWG_PLATFORM_SLUGS: Record<Platform, string> = {
  PS4: "playstation4",
  PS5: "playstation5",
};

export type RawgGameResult = {
  id: number;
  slug: string;
  name: string;
  metacritic: number | null;
  metacritic_url?: string | null;
  platforms?: Array<{ platform: { id: number; slug: string; name: string } }>;
  genres?: Array<{ name: string }>;
};

export type RawgGameMatch = {
  metascore: number | null;
  genres: string[];
};

export function getRawgApiKey(): string | null {
  const apiKey = process.env.RAWG_API_KEY?.trim();
  return apiKey || null;
}

export function platformsToRawgIds(platforms: Platform[]): number[] {
  return platforms.map((platform) => RAWG_PLATFORM_IDS[platform]);
}

export function normalizeGameName(name: string): string {
  return name
    .toLocaleLowerCase("en")
    .replace(/[™®©]/g, "")
    .replace(/[''']/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function gamePlatformSlugs(game: RawgGameResult): Set<string> {
  return new Set(
    (game.platforms ?? []).map((entry) => entry.platform.slug).filter(Boolean),
  );
}

export function pickBestRawgMatch(
  storeName: string,
  storePlatforms: Platform[],
  candidates: RawgGameResult[],
): RawgGameResult | null {
  const normalizedStoreName = normalizeGameName(storeName);
  const requiredSlugs = new Set(storePlatforms.map((platform) => RAWG_PLATFORM_SLUGS[platform]));

  let best: RawgGameResult | null = null;
  let bestScore = -1;

  for (const candidate of candidates) {
    const candidateSlugs = gamePlatformSlugs(candidate);
    const hasPlatformOverlap = [...requiredSlugs].some((slug) => candidateSlugs.has(slug));
    if (!hasPlatformOverlap) {
      continue;
    }

    const normalizedCandidateName = normalizeGameName(candidate.name);
    let score = 0;

    if (normalizedCandidateName === normalizedStoreName) {
      score = 100;
    } else if (
      normalizedCandidateName.includes(normalizedStoreName) ||
      normalizedStoreName.includes(normalizedCandidateName)
    ) {
      score = 80;
    } else {
      const storeTokens = new Set(normalizedStoreName.split(" ").filter(Boolean));
      const candidateTokens = normalizedCandidateName.split(" ").filter(Boolean);
      const overlap = candidateTokens.filter((token) => storeTokens.has(token)).length;
      score = overlap > 0 ? 40 + overlap * 5 : 0;
    }

    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }

  return bestScore >= 40 ? best : null;
}

export function rawgMatchToEnrichment(match: RawgGameResult): RawgGameMatch {
  const metascore =
    match.metacritic != null && match.metacritic > 0 ? Math.round(match.metacritic) : null;
  const genres = (match.genres ?? []).map((genre) => genre.name).filter(Boolean);

  return { metascore, genres };
}

export function metacriticSlugFromRawgMatch(match: RawgGameResult): string | null {
  const fromUrl = match.metacritic_url?.match(/metacritic\.com\/game\/([^/]+)/)?.[1];
  if (fromUrl) {
    return fromUrl;
  }

  return match.slug || null;
}

type RawgGamesListResponse = {
  results?: RawgGameResult[];
};

export class RawgClient {
  private lastRequestAt = 0;

  constructor(
    private readonly apiKey: string,
    private readonly minRequestIntervalMs = 300,
  ) {}

  async searchGames(name: string, platformIds: number[]): Promise<RawgGameResult[]> {
    const url = new URL(`${RAWG_API_BASE}/games`);
    url.searchParams.set("key", this.apiKey);
    url.searchParams.set("search", name);
    url.searchParams.set("page_size", "10");
    if (platformIds.length > 0) {
      url.searchParams.set("platforms", platformIds.join(","));
    }

    await this.throttle();

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`RAWG sorgusu başarısız: HTTP ${response.status}`);
    }

    const payload = (await response.json()) as RawgGamesListResponse;
    return payload.results ?? [];
  }

  private async throttle(): Promise<void> {
    const elapsed = Date.now() - this.lastRequestAt;
    if (elapsed < this.minRequestIntervalMs) {
      await new Promise((resolve) => setTimeout(resolve, this.minRequestIntervalMs - elapsed));
    }

    this.lastRequestAt = Date.now();
  }
}
