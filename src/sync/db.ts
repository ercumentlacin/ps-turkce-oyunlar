import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { Platform } from "./types";

export type StoredGameRow = {
  id: string;
  concept_id: string;
  name: string;
  platforms: string;
  turkish_dubbing: number;
  turkish_subtitles: number;
  spoken_languages: string;
  screen_languages: string;
  store_classification: string | null;
  store_url: string;
  cover_url: string | null;
  price: number | null;
  original_price: number | null;
  discount_percent: number | null;
  release_date: string | null;
  genres: string;
  metascore: number | null;
  synced_at: string;
};

export type GameEnrichmentInput = {
  metascore: number | null;
  genres: string[];
};

export type UpsertGameInput = {
  id: string;
  conceptId: string;
  name: string;
  platforms: Platform[];
  turkishDubbing: boolean;
  turkishSubtitles: boolean;
  spokenLanguages: string[];
  screenLanguages: string[];
  storeClassification: string | null;
  storeUrl: string;
  coverUrl: string | null;
  price: number | null;
  originalPrice: number | null;
  discountPercent: number | null;
  releaseDate: string | null;
  genres: string[];
  syncedAt: string;
};

export function openDatabase(dbPath: string) {
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  initializeSchema(db);
  return db;
}

function initializeSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS games (
      id TEXT PRIMARY KEY,
      concept_id TEXT NOT NULL,
      name TEXT NOT NULL,
      platforms TEXT NOT NULL,
      turkish_dubbing INTEGER NOT NULL,
      turkish_subtitles INTEGER NOT NULL,
      spoken_languages TEXT NOT NULL,
      screen_languages TEXT NOT NULL,
      store_classification TEXT,
      store_url TEXT NOT NULL,
      cover_url TEXT,
      price REAL,
      original_price REAL,
      discount_percent INTEGER,
      release_date TEXT,
      genres TEXT NOT NULL,
      metascore REAL,
      synced_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_games_concept_id ON games(concept_id);
    CREATE INDEX IF NOT EXISTS idx_games_turkish ON games(turkish_dubbing, turkish_subtitles);
  `);

  migrateSchema(db);
}

function migrateSchema(db: Database.Database) {
  const columns = db.prepare("PRAGMA table_info(games)").all() as Array<{ name: string }>;
  const columnNames = new Set(columns.map((column) => column.name));

  if (!columnNames.has("metascore")) {
    db.exec("ALTER TABLE games ADD COLUMN metascore REAL");
  }
}

export function upsertGame(db: Database.Database, input: UpsertGameInput) {
  const statement = db.prepare(`
    INSERT INTO games (
      id, concept_id, name, platforms, turkish_dubbing, turkish_subtitles,
      spoken_languages, screen_languages, store_classification, store_url,
      cover_url, price, original_price, discount_percent, release_date, genres, synced_at
    ) VALUES (
      @id, @concept_id, @name, @platforms, @turkish_dubbing, @turkish_subtitles,
      @spoken_languages, @screen_languages, @store_classification, @store_url,
      @cover_url, @price, @original_price, @discount_percent, @release_date, @genres, @synced_at
    )
    ON CONFLICT(id) DO UPDATE SET
      concept_id = excluded.concept_id,
      name = excluded.name,
      platforms = excluded.platforms,
      turkish_dubbing = excluded.turkish_dubbing,
      turkish_subtitles = excluded.turkish_subtitles,
      spoken_languages = excluded.spoken_languages,
      screen_languages = excluded.screen_languages,
      store_classification = excluded.store_classification,
      store_url = excluded.store_url,
      cover_url = excluded.cover_url,
      price = excluded.price,
      original_price = excluded.original_price,
      discount_percent = excluded.discount_percent,
      release_date = excluded.release_date,
      genres = excluded.genres,
      synced_at = excluded.synced_at
  `);

  statement.run({
    id: input.id,
    concept_id: input.conceptId,
    name: input.name,
    platforms: JSON.stringify(input.platforms),
    turkish_dubbing: input.turkishDubbing ? 1 : 0,
    turkish_subtitles: input.turkishSubtitles ? 1 : 0,
    spoken_languages: JSON.stringify(input.spokenLanguages),
    screen_languages: JSON.stringify(input.screenLanguages),
    store_classification: input.storeClassification,
    store_url: input.storeUrl,
    cover_url: input.coverUrl,
    price: input.price,
    original_price: input.originalPrice,
    discount_percent: input.discountPercent,
    release_date: input.releaseDate,
    genres: JSON.stringify(input.genres),
    synced_at: input.syncedAt,
  });
}

export function listTurkishGames(db: Database.Database): StoredGameRow[] {
  return db
    .prepare(
      `SELECT * FROM games WHERE turkish_dubbing = 1 OR turkish_subtitles = 1 ORDER BY name COLLATE NOCASE ASC`,
    )
    .all() as StoredGameRow[];
}

export function updateGameEnrichment(
  db: Database.Database,
  gameId: string,
  enrichment: GameEnrichmentInput,
) {
  db.prepare(
    `UPDATE games SET metascore = @metascore, genres = @genres WHERE id = @id`,
  ).run({
    id: gameId,
    metascore: enrichment.metascore,
    genres: JSON.stringify(enrichment.genres),
  });
}
