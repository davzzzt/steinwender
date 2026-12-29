// Prüft den fertigen Build: Links, SEO, Barrierefreiheit (axe), Bedienung, seitliches Scrollen.
// Aufruf: npm run build && npm test
// Mit Unterordner: BASIS=/ordner npm run build && BASIS=/ordner npm test
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const dist = new URL('../dist', import.meta.url).pathname;
const ordner = (process.env.BASIS ?? '').replace(/\/$/, '');
const fehler = [];
const axeFunde = new Map(); // je Regel gesammelt, sonst wird die Ausgabe unlesbar
const pruefe = (ok, text) => ok || fehler.push(text);
const typ = { '.html': 'text/html', '.svg': 'image/svg+xml', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'text/xml', '.txt': 'text/plain', '.webp': 'image/webp', '.yml': 'text/yaml', '.json': 'application/json', '.wasm': 'application/wasm' };
const datei = (url) => {
  const pfad = decodeURIComponent(new URL(url, 'http://x').pathname);
  if (!pfad.startsWith(ordner + '/')) return null; // außerhalb der Website
  let p = join(dist, pfad.slice(ordner.length));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  return existsSync(p) ? p : null;
};
const server = createServer((q, a) => {
  const p = datei(q.url);
  a.writeHead(p ? 200 : 404, { 'Content-Type': typ[extname(p ?? '')] ?? 'text/html', 'Access-Control-Allow-Origin': '*' });
  a.end(readFileSync(p ?? join(dist, '404.html')));
}).listen(0);
const basis = `http://localhost:${server.address().port}`;

const seiten = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html') && !f.startsWith('admin')).map((f) => ordner + '/' + f.replace(/index\.html$/, ''));
const entwurf = JSON.parse(readFileSync(new URL('../src/inhalte/firma.json', import.meta.url), 'utf8')).entwurf;

// 1. Statische Prüfung
const titel = new Map(), texte = new Map();
for (const s of seiten) {
  const h = readFileSync(datei(s), 'utf8');
  const t = h.match(/<title>(.*?)<\/title>/)?.[1], b = h.match(/name="description" content="(.*?)"/)?.[1];
  pruefe(t && !titel.has(t), `${s}: Titel fehlt oder doppelt mit ${titel.get(t)}`); titel.set(t, s);
  pruefe(b && b.length >= 20 && b.length <= 170, `${s}: Beschreibung hat ${b?.length} Zeichen`);
  pruefe(!texte.has(b), `${s}: Beschreibung doppelt mit ${texte.get(b)}`); texte.set(b, s);
  pruefe((h.match(/<h1[\s>]/g) ?? []).length === 1, `${s}: nicht genau eine h1`);
  const kanonisch = h.match(/rel="canonical" href="([^"]+)"/)?.[1];
  pruefe(s.endsWith('/404.html') || (kanonisch && datei(kanonisch)), `${s}: canonical fehlt oder zeigt daneben: ${kanonisch}`);
  pruefe(!ordner || /aria-current/.test(h) || !/\/(team|kontakt|unternehmen|leistungen|referenzen)\//.test(s), `${s}: aktueller Menüpunkt nicht markiert`);
  if (entwurf) pruefe(h.includes('noindex'), `${s}: Entwurf ohne noindex`);
  for (const [, j] of h.matchAll(/ld\+json">(.*?)<\/script>/gs)) try { JSON.parse(j); } catch { fehler.push(`${s}: strukturierte Daten ungültig`); }
  for (const [, u] of h.matchAll(/(?:href|src)="(\/[^"#]*)/g)) pruefe(datei(u), `${s}: Ziel fehlt: ${u}`);
  for (const [, u] of h.matchAll(/url\((\/[^)]+)\)/g)) pruefe(datei(u), `${s}: Grafik fehlt: ${u}`);
  for (const [, u] of h.matchAll(/og:image" content="https?:\/\/[^/]+([^"]+)/g)) pruefe(datei(u), `${s}: Vorschaubild fehlt: ${u}`);
  pruefe(!/(?:src|href)="https?:\/\/(?!www\.(openstreetmap|steinwender|ris|dsb))/.test(h.replace(/<link rel="canonical"[^>]*>/, '')), `${s}: lädt oder verlinkt unerwartet fremde Adresse`);
}

// 2. Im Browser
const browser = await chromium.launch();
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const mitSeite = async (optionen, tun) => {
  const k = await browser.newContext({ reducedMotion: 'reduce', ...optionen });
  const p = await k.newPage();
  p.on('pageerror', (e) => fehler.push(`${p.url()}: ${e.message}`));
  p.on('requestfailed', (r) => fehler.push(`${p.url()}: nicht geladen ${r.url()}`));
  try { await tun(p); } catch (e) { fehler.push(`${optionen.name ?? p.url()}: ${e.message.split('\n')[0]}`); }
  await k.close();
};
const desktop = { viewport: { width: 1280, height: 850 } }, handy = { viewport: { width: 360, height: 740 } };
const aufgaben = [
  ...seiten.flatMap((s) => [desktop, handy].map((o) => () => mitSeite(o, async (p) => {
    await p.goto(basis + s);
    const breit = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    pruefe(breit <= 0, `${s}: ${breit}px zu breit bei ${o.viewport.width}px`);
    await p.evaluate(axe);
    for (const v of (await p.evaluate(() => axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }))).violations) axeFunde.set(v.id, [...(axeFunde.get(v.id) ?? [`${v.help}: ${v.nodes[0].html.slice(0, 140)}`]), s]);
  }))),
  ...[desktop, handy].map((o) => () => mitSeite({ ...o, name: `Menü ${o.viewport.width}` }, async (p) => {
    await p.goto(basis + ordner + '/');
    const menue = p.locator('#navigation');
    const auf = () => p.getByRole('button', { name: 'Menü öffnen' }).click();
    await auf();
    const r = await menue.boundingBox();
    pruefe(r.x === 0 && r.y === 0 && r.width === o.viewport.width && r.height === o.viewport.height, `Menü füllt den Bildschirm nicht: ${JSON.stringify(r)}`);
    await p.evaluate(axe);
    for (const v of (await p.evaluate(() => axe.run('#navigation', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }))).violations) fehler.push(`Menü: ${v.id}: ${v.nodes[0].html.slice(0, 140)}`);
    await p.keyboard.press('Escape');
    pruefe(!(await menue.isVisible()), 'Menü schließt nicht mit Escape');
    await auf();
    await p.getByRole('button', { name: 'Menü schließen' }).click();
    pruefe(!(await menue.isVisible()), 'Menü schließt nicht über den Knopf');
    await auf();
    await menue.getByRole('link', { name: 'Team' }).click();
    await p.waitForURL('**/team/');
  })),
  () => mitSeite({ ...desktop, name: 'Filter' }, async (p) => {
    await p.goto(basis + ordner + '/referenzen/');
    const karten = p.locator('.liste > article:visible');
    const alle = await karten.count();
    await p.getByRole('button', { name: 'Montangeologie' }).click();
    const n = await karten.count();
    pruefe(n > 0 && n < alle, `Filter zeigt ${n} von ${alle}`);
    pruefe((await p.locator('.anzahl').textContent()).startsWith(String(n)), 'Filter: Anzahl stimmt nicht');
    await p.goto(basis + ordner + '/referenzen/#altlasten-sanierung');
    pruefe((await p.locator('button[aria-pressed=true]').textContent()).includes('Altlasten'), 'Filter aus der Adresse greift nicht');
  }),
  () => mitSeite({ ...desktop, name: 'Profil' }, async (p) => {
    await p.goto(basis + ordner + '/team/');
    await p.getByRole('button', { name: /^Zur Person/ }).first().click();
    await p.locator('dialog[open]').waitFor();
    await p.keyboard.press('Escape');
    pruefe((await p.locator('dialog[open]').count()) === 0, 'Profil schließt nicht mit Escape');
  }),
  () => mitSeite({ ...desktop, name: 'Projektreihe' }, async (p) => {
    await p.goto(basis + ordner + '/');
    const zurueck = p.getByRole('button', { name: 'Vorherige Projekte' }), weiter = p.getByRole('button', { name: 'Weitere Projekte' });
    pruefe(await zurueck.isDisabled(), 'Projektreihe: Zurück ist am Anfang aktiv');
    await weiter.click();
    await p.waitForTimeout(300);
    pruefe((await p.locator('.reihe').evaluate((e) => e.scrollLeft)) > 200 && !(await zurueck.isDisabled()), 'Projektreihe bewegt sich nicht');
  }),
  // Redaktion: mit BASIS als Demo samt Live-Vorschau, sonst mit Anmeldung
  () => mitSeite({ ...desktop, locale: 'de-AT', name: 'Redaktion' }, async (p) => {
    // Erlaubt ist nur die Störungsabfrage bei GitHub auf der Anmeldeseite
    p.on('request', (r) => { if (/^https?:/.test(r.url()) && !r.url().startsWith(basis) && !r.url().startsWith('https://www.githubstatus.com/')) fehler.push(`Redaktion lädt von fremder Adresse: ${r.url()}`); });
    // Die Vorschau lädt Seiten von site_url, hier also vom Testserver
    await p.route(/admin\/config\.yml/, async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace(/^site_url: https:\/\/[^/\s]+/m, `site_url: ${basis}`) }); });
    await p.goto(basis + ordner + '/admin/');
    if (!ordner) return p.getByRole('button', { name: /GitHub/ }).first().waitFor();
    await p.getByRole('button', { name: 'Demo starten' }).click();
    await p.getByRole('button', { name: 'Loslegen' }).click();
    const gehe = async (ziel) => {
      // Über die Liste, damit nicht noch das vorige Formular ausgefüllt wird
      await p.goto(`${basis}${ordner}/admin/#/collections/${ziel.split('/')[0]}`);
      await p.locator('[data-key-path]').first().waitFor({ state: 'detached' });
      if (ziel.includes('/')) await p.goto(`${basis}${ordner}/admin/#/collections/${ziel}`);
    };
    const seite = p.frameLocator('iframe');
    const feld = (name) => p.getByRole('textbox', { name }).first();
    const speichern = async () => { await p.getByRole('button', { name: 'Speichern', exact: true }).click(); await p.getByText('Eintrag gespeichert').first().waitFor(); };

    await gehe('team');
    await p.locator('.eintrag.team').nth(readdirSync(new URL('../src/inhalte/team', import.meta.url)).length - 1).waitFor();
    await gehe('projekte/entries/uve-windpark');
    await seite.locator('dd[data-cms-feld="fakten.1.wert"]').click(); // Klick in der Vorschau öffnet das Feld
    await p.waitForFunction(() => document.activeElement?.closest('[data-key-path]')?.dataset.keyPath === 'fakten.1.wert');
    await feld(/^Titel/).fill('Testtitel');
    await seite.getByRole('heading', { level: 1, name: 'Testtitel' }).waitFor();
    await speichern();
    await gehe('projekte');
    await p.locator('.eintrag', { hasText: 'Testtitel' }).waitFor();
    await gehe('projekte/new'); // Neues Projekt: Vorschau entsteht aus einer vorhandenen Seite
    await feld(/^Titel/).fill('Neues Projekt');
    await seite.getByRole('heading', { level: 1, name: 'Neues Projekt' }).waitFor();
    await gehe('team/new');
    await feld(/Vor- und Nachname/).fill('Neue Person');
    await seite.getByRole('heading', { name: 'Neue Person' }).first().waitFor();
    for (const name of ['startseite', 'unternehmen', 'impressum', 'datenschutz']) {
      await gehe(`seiten/entries/${name}`);
      await feld(/^Titel/).fill(`Titel ${name}`);
      await seite.getByRole('heading', { level: 1, name: `Titel ${name}` }).waitFor();
    }
  }),
];
await Promise.all(Array.from({ length: 6 }, async () => { while (aufgaben.length) await aufgaben.shift()(); }));
await browser.close();
server.close();
for (const [regel, [beispiel, ...s]] of axeFunde) fehler.push(`Barrierefreiheit ${regel} auf ${new Set(s).size} Seiten, zum Beispiel ${s[0]}: ${beispiel}`);
console.log(fehler.length ? [...new Set(fehler)].join('\n') : `Alles in Ordnung: ${seiten.length} Seiten geprüft.`);
process.exit(fehler.length ? 1 : 0);
