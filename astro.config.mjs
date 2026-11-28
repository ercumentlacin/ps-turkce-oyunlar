import react from "@astrojs/react";
import { defineConfig } from "astro/config";

// GitHub Pages yansısı alt yolda yayınlanır; CI BASE_PATH/SITE_URL verir.
export default defineConfig({
  site: process.env.SITE_URL ?? "https://ps-turkce-oyunlar.pages.dev",
  base: process.env.BASE_PATH ?? "/",
  integrations: [react()],
});
