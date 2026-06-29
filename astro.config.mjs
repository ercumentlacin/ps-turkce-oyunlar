import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://ps-turkce-oyunlar.pages.dev",
  integrations: [react()],
});
