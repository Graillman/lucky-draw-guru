import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  output: 'static',
  site: 'https://realwheelpicker.com',
  trailingSlash: 'never',
  // Build /page.html instead of /page/index.html: Cloudflare then serves /page directly
  // (200) and redirects /page/ to it, so the served URL matches canonical, sitemap and links.
  build: { format: 'file' },
  // Redirects: public/_redirects only (real 301s at Cloudflare's edge). Astro's
  // `redirects` option, without an adapter, only writes meta-refresh pages.
  integrations: [
    react(),
    tailwind({
      configFile: './tailwind.config.ts',
      applyBaseStyles: false,
    }),
    sitemap({
      // Only the list of built pages is used: scripts/generate-sitemap.mjs (postbuild)
      // keeps the indexable ones (no noindex, self-canonical, no redirect stub), adds
      // hreflang alternates and lastmod, and publishes /sitemap.xml. Pages that are
      // never indexable are left out here already.
      filter: (page) =>
        !/\/(404|embed|gallery|probability-picker|social-giveaway|teacher-picker|blog\/how-to-run-tiktok-giveaway-2026)\/?$/.test(page),
    }),
  ],
  vite: {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  },
});
