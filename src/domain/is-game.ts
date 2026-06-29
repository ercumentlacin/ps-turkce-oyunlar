const GAME_CLASSIFICATIONS = new Set([
  "FULL_GAME",
  "GAME_BUNDLE",
  "PREMIUM_EDITION",
  "STANDARD_EDITION",
  "DELUXE_EDITION",
  "COLLECTORS_EDITION",
  "GOTY_EDITION",
  "REMASTER",
]);

const NON_GAME_CLASSIFICATIONS = new Set([
  "ADD_ON",
  "ADD_ON_PACK",
  "AVATAR",
  "THEME",
  "DEMO",
  "VIRTUAL_CURRENCY",
  "VOUCHER",
  "SUBSCRIPTION",
  "SERVICE",
  "CONSUMABLE",
]);

export function isPlayableGame(classification: string | null | undefined): boolean {
  if (!classification) {
    return false;
  }

  if (NON_GAME_CLASSIFICATIONS.has(classification)) {
    return false;
  }

  if (GAME_CLASSIFICATIONS.has(classification)) {
    return true;
  }

  return !/(ADD_ON|AVATAR|THEME|DEMO|VOUCHER|SUBSCRIPTION|CONSUMABLE)/.test(classification);
}
