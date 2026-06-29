import { parseArgs } from "node:util";
import { runSync } from "./index";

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
    },
  });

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
