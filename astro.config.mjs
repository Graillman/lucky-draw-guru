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
  redirects: {
    // Legacy slug fixes — many internal links point to slugs that don't
    // resolve to a page. Audit found 50+ broken cross-links. These 301s
    // preserve any organic SEO value and prevent in-app 404s.
    '/random-team-selector': '/team-generator',
    '/yes-or-no-wheel': '/yes-no-wheel',
    '/random-number-generator': '/random-number-picker',
    // /coin-flip is now its own dedicated EN page (src/pages/coin-flip.astro)
    // hreflang-paired with /pile-ou-face (FR), so no redirect needed.
    '/random-decision-maker': '/decision-wheel',
    '/random-winner-picker': '/giveaway-picker',
  },
  integrations: [
    react(),
    tailwind({
      configFile: './tailwind.config.ts',
      applyBaseStyles: false,
    }),
    sitemap({
      // scripts/generate-sitemap.mjs republishes this output as /sitemap.xml
      filter: (page) =>
        !/\/(404|embed|probability-picker|social-giveaway|teacher-picker)\/?$/.test(page),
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
