// Macht aus dem fertigen Redaktionssystem eine Demo ohne Anmeldung, für die Vorschau auf GitHub Pages.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parse, stringify } from 'yaml';

const lies = (ordner) => Object.fromEntries(readdirSync(ordner, { withFileTypes: true }).map((d) => [d.name, d.isDirectory() ? lies(new URL(d.name + '/', ordner)) : { content: readFileSync(new URL(d.name, ordner), 'utf8') }]));

export function demo(dist, seite = '', basis = '') {
  const admin = new URL('./admin/', dist);
  const config = parse(readFileSync(new URL('config.yml', admin), 'utf8'));
  delete config.local_backend;
  Object.assign(config, { backend: { name: 'test-repo', login: false }, site_url: `${seite}${basis}/`, logo_url: basis + config.logo_url });
  writeFileSync(new URL('config.yml', admin), stringify(config, { aliasDuplicateObjects: false }));

  const start = { src: { inhalte: lies(new URL('../../src/inhalte/', import.meta.url)), bilder: { projekte: {}, team: {} } } };
  const ordner = [config.media_folder, ...config.collections.flatMap((c) => [c.folder, c.media_folder?.replace(/^\//, '')]).filter(Boolean)];
  writeFileSync(new URL('demo.js', admin), `const start = ${JSON.stringify(start)};\nconst ordner = ${JSON.stringify(ordner)};\n${readFileSync(new URL('demo.js', import.meta.url), 'utf8')}`);

  const hinweis = '<p style="position:fixed;z-index:9999;left:50%;bottom:1rem;translate:-50%;width:max-content;max-width:calc(100% - 2rem);margin:0;padding:.6rem 1.2rem;border-radius:2rem;background:#1E2324;color:#fff;font:500 14px/1.4 Arial,sans-serif;pointer-events:none">Demo: Änderungen bleiben in diesem Browserfenster, die Website ändert sich nicht.</p>';
  const html = new URL('index.html', admin);
  writeFileSync(html, readFileSync(html, 'utf8')
    .replace(/(href|src)="\//g, `$1="${basis}/`)
    .replace('<body>', `<body>\n    ${hinweis}\n    <script src="${basis}/admin/demo.js"></script>`));
}
