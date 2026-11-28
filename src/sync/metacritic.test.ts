import { describe, expect, it } from "vitest";
import {
  gameNameToMetacriticSlug,
  parseMetascoreFromMetacriticHtml,
} from "./metacritic";

const sampleHtml = `<script type="application/ld+json">{"@type":"VideoGame","name":"007 First Light","aggregateRating":{"@type":"AggregateRating","ratingValue":87,"reviewCount":92}}</script>`;

describe("gameNameToMetacriticSlug", () => {
  it("builds metacritic-style slugs", () => {
    expect(gameNameToMetacriticSlug("007 First Light")).toBe("007-first-light");
  });
});

describe("parseMetascoreFromMetacriticHtml", () => {
  it("reads aggregateRating from JSON-LD", () => {
    expect(parseMetascoreFromMetacriticHtml(sampleHtml)).toBe(87);
  });

  it("returns null when rating is missing", () => {
    expect(parseMetascoreFromMetacriticHtml("<html></html>")).toBeNull();
  });
});

describe("parseMetascoreFromMetacriticHtml name check", () => {
  it("accepts the page when the name matches", () => {
    expect(parseMetascoreFromMetacriticHtml(sampleHtml, "007 First Light")).toBe(87);
  });

  it("rejects a page of a different game", () => {
    expect(parseMetascoreFromMetacriticHtml(sampleHtml, "Disco Simulator")).toBeNull();
  });
});
