import { STORE_LOCALE, STORE_ORIGIN } from "./constants";
import type { CatalogConcept, Platform, StoreProduct } from "./types";

type CategoryGridResponse = {
  categoryGridRetrieve: {
    concepts: Array<{
      id: string;
      name: string;
      products: Array<{ id: string }>;
    }>;
    pageInfo: {
      isLast: boolean;
      offset: number;
      size: number;
      totalCount: number;
    };
  };
};

type ProductResponse = {
  productRetrieve: {
    id: string;
    name: string;
    spokenLanguages: string[];
    screenLanguages: string[];
    storeDisplayClassification: string | null;
    platforms: string[];
    releaseDate: string | null;
    media: Array<{ role: string; type: string; url: string }>;
    combinedLocalizedGenres?: Array<{ value: string }>;
    concept?: {
      combinedLocalizedGenres?: Array<{ value: string }>;
    };
  };
};

export function parseCategoryPage(data: CategoryGridResponse, shard: Platform): CatalogConcept[] {
  return data.categoryGridRetrieve.concepts.flatMap((concept) => {
    const productId = concept.products[0]?.id;
    if (!productId) {
      return [];
    }

    return [
      {
        conceptId: concept.id,
        name: concept.name,
        productId,
        shard,
      },
    ];
  });
}

export function isLastCategoryPage(data: CategoryGridResponse, pageSize: number): boolean {
  const pageInfo = data.categoryGridRetrieve.pageInfo;
  if (pageInfo.isLast) {
    return true;
  }

  const concepts = data.categoryGridRetrieve.concepts;
  if (concepts.length < pageSize) {
    return true;
  }

  if (pageInfo.totalCount != null && pageInfo.offset + concepts.length >= pageInfo.totalCount) {
    return true;
  }

  return false;
}

export function parseStoreProduct(data: ProductResponse): StoreProduct {
  const product = data.productRetrieve;
  const genres =
    product.combinedLocalizedGenres?.map((genre) => genre.value) ??
    product.concept?.combinedLocalizedGenres?.map((genre) => genre.value) ??
    [];

  return {
    id: product.id,
    name: product.name,
    spokenLanguages: product.spokenLanguages ?? [],
    screenLanguages: product.screenLanguages ?? [],
    storeDisplayClassification: product.storeDisplayClassification,
    platforms: normalizePlatforms(product.platforms ?? []),
    releaseDate: product.releaseDate,
    media: product.media ?? [],
    combinedLocalizedGenres: genres.map((value) => ({ value })),
  };
}

export function normalizePlatforms(platforms: string[]): Platform[] {
  const normalized = new Set<Platform>();
  for (const platform of platforms) {
    if (platform === "PS4" || platform === "PS5") {
      normalized.add(platform);
    }
  }

  return [...normalized].sort();
}

export function mergePlatforms(existing: Platform[], incoming: Platform[]): Platform[] {
  return [...new Set([...existing, ...incoming])].sort();
}

export function buildStoreUrl(productId: string): string {
  return `${STORE_ORIGIN}/${STORE_LOCALE}/product/${productId}`;
}

export function pickCoverUrl(media: StoreProduct["media"]): string | null {
  const preferredRoles = ["GAMEHUB_COVER_ART", "MASTER", "PORTRAIT_BANNER", "FOUR_BY_THREE_BANNER"];
  for (const role of preferredRoles) {
    const match = media.find((item) => item.role === role && item.type === "IMAGE");
    if (match) {
      return match.url;
    }
  }

  const fallback = media.find((item) => item.type === "IMAGE");
  return fallback?.url ?? null;
}
