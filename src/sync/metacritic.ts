import { namesMatch } from "./rawg";

const METACRITIC_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml",
  "Accept-Language": "en-US,en;q=0.9",
};

export function gameNameToMetacriticSlug(name: string): string {
  return name
    .toLocaleLowerCase("en")
    .replace(/[™®©]/g, "")
    .replace(/[''']/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\s/g, "-");
}

export function parseMetascoreFromMetacriticHtml(
  html: string,
  expectedName?: string,
): number | null {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) {
    return null;
  }

  try {
    const data = JSON.parse(match[1]) as {
      name?: string;
      aggregateRating?: { ratingValue?: number };
    };
    // Slug tahmini başka oyunun sayfasına düşebilir: sayfadaki ad beklenenle uyuşmalı.
    if (expectedName && !(data.name && namesMatch(data.name, expectedName))) {
      return null;
    }

    const value = data.aggregateRating?.ratingValue;
    if (typeof value === "number" && value > 0) {
      return Math.round(value);
    }
  } catch {
    return null;
  }

  return null;
}

export async function fetchMetacriticMetascore(
  slug: string,
  expectedName?: string,
): Promise<number | null> {
  const url = `https://www.metacritic.com/game/${slug}/`;
  const response = await fetch(url, { headers: METACRITIC_HEADERS });
  if (!response.ok) {
    return null;
  }

  const html = await response.text();
  return parseMetascoreFromMetacriticHtml(html, expectedName);
}
