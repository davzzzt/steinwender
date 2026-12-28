// Kartengrafik für Referenzprojekte ohne Foto: erfundenes Gelände, aus dem Projektnamen erzeugt.
import { contours } from 'd3-contour';
import { farben, bereiche } from './farben.mjs';
import { pattern } from './signaturen.mjs';
import { zufall, rauschen } from './zufall.mjs';

export function karte(name, bereichIds, { breite = 1200, hoehe = 800 } = {}) {
  const rnd = zufall(name);
  const relief = rauschen(rnd), geo = rauschen(rnd);
  const s = 12, w = breite / s + 3, h = hoehe / s + 3;
  const zoom = 0.017 + rnd() * 0.008;
  const drall = (rnd() - 0.5) * 1.6;
  const feld = (f) => {
    const a = new Float64Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) a[y * w + x] = f(x, y);
    return a;
  };
  const berg = feld((x, y) => relief(x * zoom + 3, y * zoom + 5) + (x / w - 0.5) * drall * 0.35);
  const einheit = feld((x, y) => geo(x * zoom * 0.8 + 20, y * zoom * 1.1 + 11) + berg[y * w + x] * 0.55);
  const pfad = (m) =>
    m.coordinates
      .map((p) => p.map((r) => 'M' + r.filter((_, i) => i % 2 === 0 || r.length < 24).map(([x, y]) => `${Math.round((x - 1.5) * s)} ${Math.round((y - 1.5) * s)}`).join('L') + 'Z').join(''))
      .join('');
  const c = contours().size([w, h]);
  const sortiert = [...einheit].sort((a, b) => a - b);
  const q = (t) => sortiert[Math.floor(t * (sortiert.length - 1))];

  const b1 = bereiche[bereichIds[0]];
  const b2 = bereiche[bereichIds[1]] ?? { farbe: '#D9DDD3', dunkel: '#6D7A70', signatur: 'sand' };
  const flaeche = (t, f, id) => {
    const d = pfad(c.contour(einheit, q(t)));
    return `<path d="${d}" fill="${f}"/>${id ? `<path d="${d}" fill="url(#${id})"/>` : ''}<path d="${d}" fill="none" stroke="${farben.basalt}" stroke-width="1.6"/>`;
  };
  const min = Math.min(...berg), max = Math.max(...berg), stufen = 17;
  let linien = '';
  for (let i = 1; i < stufen; i++) {
    const d = pfad(c.contour(berg, min + ((max - min) * i) / stufen));
    linien += `<path d="${d}" fill="none" stroke="${farben.basalt}" stroke-opacity="${i % 5 ? 0.3 : 0.62}" stroke-width="${i % 5 ? 1.1 : 2}"/>`;
  }
  // Profillinie A–B mit Bohrpunkten
  const y1 = hoehe * (0.25 + rnd() * 0.5), y2 = hoehe * (0.25 + rnd() * 0.5);
  const x1 = breite * 0.1, x2 = breite * 0.9;
  let punkte = '';
  for (const t of [0.18, 0.36, 0.52, 0.71, 0.86]) {
    const x = Math.round(x1 + (x2 - x1) * t), y = Math.round(y1 + (y2 - y1) * t);
    punkte += `<circle cx="${x}" cy="${y}" r="10" fill="${farben.weiss}" stroke="${farben.basalt}" stroke-width="2.5"/><path d="M${x} ${y - 10}a10 10 0 0 1 0 20z" fill="${farben.basalt}"/>`;
  }
  const ende = (x, y) => `<path d="M${x} ${y - 24}v48" stroke="${farben.basalt}" stroke-width="5"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" preserveAspectRatio="xMidYMid slice"><defs>${pattern(b1.signatur, 'a', b1.dunkel, 1.15)}${pattern(b2.signatur, 'b', b2.dunkel, 1.15)}</defs><rect width="${breite}" height="${hoehe}" fill="#FBF5E3"/>${flaeche(0.34, '#EBDDB4')}${flaeche(0.56, b2.farbe, 'b')}${flaeche(0.76, b1.farbe, 'a')}${linien}<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${farben.basalt}" stroke-width="2.5" stroke-dasharray="26 8 5 8"/>${ende(x1, y1)}${ende(x2, y2)}${punkte}</svg>`;
}
