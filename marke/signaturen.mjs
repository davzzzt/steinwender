// Schichtsignaturen: Flächenmuster nach dem Vorbild geologischer und topografischer Karten.
import { farben } from './farben.mjs';
const linie = (d, w, f) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const muster = {
  // Grünland: Grasbüschel, versetzt
  wiese: [40, 32, (f) => linie('M8 12v-6M4.5 12l-1.5-4M11.5 12l1.5-4M28 28v-6M24.5 28l-1.5-4M31.5 28l1.5-4', 1.5, f)],
  // Feuchtfläche: unterbrochene Wasserlinien
  feucht: [48, 28, (f) => linie('M3 7h22M33 7h7M27 21h18M5 21h9M10 7v-4M37 21v-4', 1.5, f)],
  // Parzellen: Katastergrenzen mit Grenzpunkten
  parzelle: [60, 48, (f) => linie('M4 12h22M34 12h22M30 16v28M30 0v8', 1.3, f) + `<circle cx="30" cy="12" r="3.4" fill="none" stroke="${f}" stroke-width="1.4"/>`],
  // Schotter: gerundete Gerölle
  schotter: [52, 40, (f) =>
    [[10, 9, 6, 4, -12], [30, 7, 4, 3, 20], [43, 15, 6, 4.2, 8], [21, 21, 5, 3.6, -20], [6, 30, 4, 3, 10], [36, 31, 6.4, 4.4, -8], [19, 35, 3, 2.2, 0]]
      .map(([x, y, a, b, r]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})" fill="none" stroke="${f}" stroke-width="1.4"/>`)
      .join('')],
  // Kalkstein: gebankt, versetzte Fugen
  kalkstein: [56, 32, (f) => linie('M0 0h56M0 16h56M14 0v16M42 16v16', 1.3, f)],
  // Anschüttung: Kreuzschraffur
  anschuettung: [24, 24, (f) => linie('M7 7l10 10M17 7L7 17', 1.4, f)],
  // Sand: Punktraster (nur Profilschnitt)
  sand: [26, 20, (f) => [[4, 5], [13, 3], [21, 8], [8, 14], [17, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${f}"/>`).join('')],
  // Ton: kurze Striche (nur Profilschnitt)
  ton: [46, 24, (f) => linie('M3 6h15M28 6h12M12 18h16M36 18h8', 1.3, f)],
};

export const signaturBreite = (name) => muster[name][0] * 3;
export const signaturNamen = Object.keys(muster);
export const pattern = (name, id, farbe, skala = 1) => {
  const [w, h, z] = muster[name];
  return `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="scale(${skala})">${z(farbe)}</pattern>`;
};
export const kachel = (name, farbe, grund, b = 120, h = 80, skala = 1) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}" width="${b}" height="${h}"><defs>${pattern(name, `k-${name}`, farbe, skala)}</defs><rect width="${b}" height="${h}" fill="${grund}"/><rect width="${b}" height="${h}" fill="url(#k-${name})"/></svg>`;
export const nahtlos = (name, farbe) => {
  const [w, h, z] = muster[name];
  const n = 3, m = Math.max(2, Math.round((w * n * 0.66) / h));
  let s = '';
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) s += `<g transform="translate(${x * w} ${y * h})">${z(farbe)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w * n} ${h * m}" width="${w * n}" height="${h * m}">${s}</svg>`;
};

// Schichten des Profilschnitts als Kachel, zum Beispiel für das Bohrprofil
const lagen = {
  schotter: ['schotter', '#FBF3DA', '#A98E3C'],
  ton: ['ton', '#C9D1B4', '#5F6E47'],
  sand: ['sand', '#93BEDD', farben.wasser],
  kalkstein: ['kalkstein', '#CFD8D8', '#6D8085'],
};
export const schichtNamen = [...Object.keys(lagen), 'fels'];
// Geschwungene Lagen im roten Fels. Die Linien laufen über den Rand hinaus, sonst entstehen an den Enden Lücken.
export const fels = (b = 200, h = 120, skala = 1) => {
  const y = (x, v) => v + 7 * Math.sin((x / 200) * Math.PI * 2 + (v % 120));
  let z = '';
  for (let r = -1; r <= Math.ceil(h / skala / 120); r++)
    for (const [v, dicke] of [[20, 9], [52, 16], [92, 12]]) {
      const n = Math.ceil(b / skala / 10) + 2;
      z += `<path d="M${Array.from({ length: n + 3 }, (_, i) => `${(i - 2) * 10} ${(y((i - 2) * 10, v) + r * 120).toFixed(1)}`).join('L')}" stroke-width="${dicke}"/>`;
    }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}" width="${b}" height="${h}"><rect width="${b}" height="${h}" fill="${farben.steinrot}"/><g fill="none" stroke="${farben.steinrotTief}" transform="scale(${skala})">${z}</g></svg>`;
};
export const schicht = (id) => {
  if (id === 'fels') return fels();
  const [m, grund, f] = lagen[id];
  return nahtlos(m, f).replace(/(<svg[^>]*>)/, `$1<rect width="100%" height="100%" fill="${grund}"/>`);
};
