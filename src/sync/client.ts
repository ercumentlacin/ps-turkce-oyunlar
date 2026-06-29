import {
  CATEGORY_FACETS,
  CATEGORY_GRID_ID,
  GRAPHQL_ENDPOINT,
  GRAPHQL_HASHES,
  STORE_LOCALE,
  STORE_ORIGIN,
} from "./constants";

type GraphqlResponse<T> = {
  data?: T;
  errors?: Array<{ message: string }>;
};

export class PlayStationStoreClient {
  constructor(private readonly requestDelayMs = 0) {}

  async getCategoryPage(shard: string, offset: number, size: number) {
    return this.request("categoryGridRetrieve", GRAPHQL_HASHES.categoryGridRetrieve, {
      facetOptions: [...CATEGORY_FACETS],
      filterBy: shard ? [`targetPlatforms:${shard}`] : [],
      id: CATEGORY_GRID_ID,
      maxResults: null,
      pageArgs: { offset, size },
      sortBy: null,
    });
  }

  async getProductById(productId: string) {
    return this.request("metGetProductById", GRAPHQL_HASHES.metGetProductById, {
      productId,
    });
  }

  private async request<T>(operationName: string, sha256Hash: string, variables: Record<string, unknown>) {
    const params = new URLSearchParams({
      operationName,
      variables: JSON.stringify(variables),
      extensions: JSON.stringify({
        persistedQuery: { version: 1, sha256Hash },
      }),
    });

    const response = await fetch(`${GRAPHQL_ENDPOINT}?${params.toString()}`, {
      headers: {
        Accept: "application/json",
        "Accept-Language": "tr-TR,tr;q=0.9",
        Origin: STORE_ORIGIN,
        Referer: `${STORE_ORIGIN}/${STORE_LOCALE}/`,
        "User-Agent": "ps-turkce-oyunlar-sync/1.0",
        "x-apollo-operation-name": operationName,
      },
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`GraphQL ${operationName} failed (${response.status}): ${body.slice(0, 300)}`);
    }

    const payload = (await response.json()) as GraphqlResponse<T>;
    if (payload.errors?.length) {
      throw new Error(`GraphQL ${operationName} error: ${payload.errors[0]?.message ?? "unknown"}`);
    }

    if (this.requestDelayMs > 0) {
      await sleep(this.requestDelayMs);
    }

    return payload.data as T;
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
