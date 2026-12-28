import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { cpSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';

const firma = JSON.parse(readFileSync(new URL('./src/inhalte/firma.json', import.meta.url), 'utf8'));

// Redaktionssystem vom eigenen Webspace ausliefern statt von einem CDN.
const redaktion = {
  name: 'redaktion',
  hooks: {
    'astro:config:setup': () => {
      const von = new URL('./node_modules/decap-cms/dist/', import.meta.url);
      const nach = new URL('./public/admin/', import.meta.url);
      mkdirSync(nach, { recursive: true });
      for (const d of readdirSync(von)) if (/(^|\.)decap-cms\.js$/.test(d)) cpSync(new URL(d, von), new URL(d, nach));
    },
  },
};

export default defineConfig({
  site: firma.domain,
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (s) => !/\/(admin|impressum|datenschutz)\//.test(s) }), redaktion],
});
