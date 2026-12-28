// Weiterentwicklung des bestehenden Logos: rotes Steinfeld mit „Steinwender“, dahinter „& Partner“.
// Die Fototextur wird zur Vektorstruktur, die Buchstaben sind Pfade und brauchen keine Schrift.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';
import { farben } from './farben.mjs';

let schrift;
const pfad = (text, groesse, x, y) => {
  if (!schrift) {
    const b = readFileSync(createRequire(import.meta.url).resolve('@expo-google-fonts/alegreya-sans/500Medium/AlegreyaSans_500Medium.ttf'));
    schrift = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  }
  const p = schrift.getPath(text, x, y, groesse, { kerning: true });
  const bb = p.getBoundingBox();
  return { d: p.toPathData(1), l: bb.x1, r: bb.x2, o: bb.y1, u: bb.y2 };
};

// Gesteinslagen, an einer Störung versetzt
const struktur = (b, h, f) => {
  const id = `s${Math.round(b)}`;
  const s = b * 0.63;
  const lage = (y, d, x1, x2) => {
    const q = (x) => y + 0.05 * h * Math.sin(x / (h * 0.62) + y) + 0.03 * h * Math.sin(x / (h * 0.27));
    const o = [], u = [];
    for (let x = x1; x <= x2 + 0.1; x += (x2 - x1) / 14) {
      const w = d * (0.75 + 0.45 * Math.sin(x / (h * 0.9) + y * 0.7));
      o.push(`${x.toFixed(1)} ${q(x).toFixed(1)}`);
      u.unshift(`${x.toFixed(1)} ${(q(x) + w).toFixed(1)}`);
    }
    return `M${o.join('L')}L${u.join('L')}Z`;
  };
  const lagen = [[-0.06, 0.13], [0.3, 0.09], [0.62, 0.17], [0.96, 0.12]];
  const seite = (v, x1, x2) => lagen.map(([y, d]) => lage((y + v) * h, d * h, x1, x2)).join('');
  return `<clipPath id="${id}l"><path d="M0 0H${s + h * 0.12}L${s - h * 0.12} ${h}H0Z"/></clipPath><clipPath id="${id}r"><path d="M${b} 0H${s + h * 0.12}L${s - h * 0.12} ${h}H${b}Z"/></clipPath><path clip-path="url(#${id}l)" fill="${f}" d="${seite(0, 0, s + h * 0.2)}"/><path clip-path="url(#${id}r)" fill="${f}" d="${seite(-0.17, s - h * 0.2, b)}"/>`;
};

const H = 100;
export function logo({ feld = farben.steinrot, tief = farben.steinrotTief, innen = farben.weiss, partner = farben.basalt, textur = true, hochkant = false } = {}) {
  const a = pfad('Steinwender', 82, 0, 71);
  const x0 = 22 - a.l;
  const b = Math.round(a.r - a.l + 42);
  const c = pfad('& Partner', 82, 0, 71);
  const xc = b + 15 - c.l;
  const w = Math.ceil(b + 15 + c.r - c.l);
  const inhalt = `<path fill="${feld}" d="M0 0H${b}V${H}H0Z"/>${textur ? struktur(b, H, tief) : ''}<path fill="${innen}" transform="translate(${x0.toFixed(1)} 0)" d="${a.d}"/><path fill="${partner}" transform="translate(${xc.toFixed(1)} 0)" d="${c.d}"/>`;
  const kopf = `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Steinwender &amp; Partner"`;
  return hochkant
    ? `${kopf} viewBox="0 0 ${H} ${w}"><g transform="translate(0 ${w}) rotate(-90)">${inhalt}</g></svg>`
    : `${kopf} viewBox="0 0 ${w} ${H}">${inhalt}</svg>`;
}

// Kurzzeichen für Favicon und Profilbilder
export function zeichen({ feld = farben.steinrot, tief = farben.steinrotTief, innen = farben.weiss, textur = true } = {}) {
  const s = pfad('S', 104, 0, 0);
  const x = 50 - (s.l + s.r) / 2, y = 50 - (s.o + s.u) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Steinwender &amp; Partner"><path fill="${feld}" d="M0 0H100V100H0Z"/>${textur ? struktur(100, 100, tief) : ''}<path fill="${innen}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="${s.d}"/></svg>`;
}
