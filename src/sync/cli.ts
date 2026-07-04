import { parseArgs } from "node:util";
import { DB_PATH, EXPORT_PATH } from "./constants";
import { buildGamesExport, writeGamesExport } from "./export-json";
import { listTurkishGames, openDatabase } from "./db";
import { runSync } from "./index";
import { enrichGamesWithRawg } from "./rawg-enrich";
import { loadEnvFile } from "./load-env";

loadEnvFile();

function parsePositiveInt(value: string | undefined, flagName: string) {
  if (!value) {
    return undefined;
  }

  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) {
    throw new Error(`${flagName} geçerli bir pozitif tam sayı olmalı.`);
  }

  return parsed;
}

async function main() {
  const { values } = parseArgs({
    options: {
      "max-pages": { type: "string" },
      "max-products": { type: "string" },
      "page-size": { type: "string" },
      "enrich-only": { type: "boolean" },
    },
  });

  if (values["enrich-only"]) {
    const db = openDatabase(DB_PATH);
    const syncedAt = new Date().toISOString();
    const rows = listTurkishGames(db);
    await enrichGamesWithRawg(db, rows);
    const enrichedRows = listTurkishGames(db);
    const exportPayload = buildGamesExport(enrichedRows, syncedAt);
    writeGamesExport(EXPORT_PATH, exportPayload);
    console.log(`JSON: ${exportPayload.gameCount} Türkçe destekli oyun → ${EXPORT_PATH}`);
    db.close();
    return;
  }

  await runSync({
    maxPagesPerShard: parsePositiveInt(values["max-pages"], "--max-pages"),
    maxProducts: parsePositiveInt(values["max-products"], "--max-products"),
    pageSize: parsePositiveInt(values["page-size"], "--page-size"),
  });
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
