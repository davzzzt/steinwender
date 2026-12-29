import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

const firma = JSON.parse(readFileSync(new URL('./src/inhalte/firma.json', import.meta.url), 'utf8'));

// Für eine Vorschau an anderer Stelle: SEITE=https://name.github.io BASIS=/ordner npm run build
export default defineConfig({
  site: process.env.SEITE || firma.domain,
  base: process.env.BASIS || '/',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (s) => !/\/(admin|impressum|datenschutz)\//.test(s) })],
});
