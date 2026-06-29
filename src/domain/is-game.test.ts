import { describe, expect, it } from "vitest";
import { isPlayableGame } from "./is-game";

describe("isPlayableGame", () => {
  it("accepts full games and bundles", () => {
    expect(isPlayableGame("FULL_GAME")).toBe(true);
    expect(isPlayableGame("GAME_BUNDLE")).toBe(true);
    expect(isPlayableGame("PREMIUM_EDITION")).toBe(true);
  });

  it("rejects non-game products", () => {
    expect(isPlayableGame("ADD_ON")).toBe(false);
    expect(isPlayableGame("AVATAR")).toBe(false);
    expect(isPlayableGame("THEME")).toBe(false);
  });
});
