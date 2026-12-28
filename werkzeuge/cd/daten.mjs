import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { parse } from 'yaml';
export const wurzel = new URL('../../', import.meta.url).pathname;
export const ziel = wurzel + 'corporate-design/';
export const ordner = (p) => (mkdirSync(ziel + p, { recursive: true }), ziel + p + '/');
export const firma = JSON.parse(readFileSync(wurzel + 'src/inhalte/firma.json', 'utf8'));
const lies = (o) =>
  readdirSync(`${wurzel}src/inhalte/${o}`)
    .filter((f) => f.endsWith('.md'))
    .map((f) => ({ id: f.slice(0, -3), ...parse(readFileSync(`${wurzel}src/inhalte/${o}/${f}`, 'utf8').split(/^---$/m)[1]) }))
    .sort((a, b) => a.reihenfolge - b.reihenfolge);
export const team = lies('team').map((p) => ({ titelVor: '', titelNach: '', ...p }));
export const leistungen = lies('leistungen');
export const voll = (p) => [p.titelVor, p.name].filter(Boolean).join(' ') + (p.titelNach ? `, ${p.titelNach}` : '');
export const web = firma.domain.replace(/^https:\/\/(www\.)?/, 'www.');
// Platzhalter. Echte Bankdaten trägt das Büro direkt in den Vorlagen ein.
export const bank = { name: 'Musterbank', iban: 'AT00 0000 0000 0000 0000', bic: 'MUSTATWW' };
