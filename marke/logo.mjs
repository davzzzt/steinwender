// Logo: einfarbiges rotes Feld mit „Steinwender“, dahinter „& Partner“. Dazu das Kürzel „S&P“ für kleine und hohe Flächen.
// Die Buchstaben sind Pfade und brauchen keine Schrift.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';
import { farben } from './farben.mjs';

const schriften = {};
const pfad = (text, groesse, schnitt = '500Medium') => {
  if (!schriften[schnitt]) {
    const b = readFileSync(createRequire(import.meta.url).resolve(`@expo-google-fonts/alegreya-sans/${schnitt}/AlegreyaSans_${schnitt}.ttf`));
    schriften[schnitt] = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  }
  const p = schriften[schnitt].getPath(text, 0, 0, groesse, { kerning: true });
  const bb = p.getBoundingBox();
  return { d: p.toPathData(1), l: bb.x1, r: bb.x2, o: bb.y1, u: bb.y2 };
};
const KOPF = '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Steinwender &amp; Partner"';

export function logo({ feld = farben.steinrot, innen = farben.weiss, partner = farben.basalt } = {}) {
  const a = pfad('Steinwender', 82), c = pfad('& Partner', 82);
  const b = Math.round(a.r - a.l + 42);
  const w = Math.ceil(b + 15 + c.r - c.l);
  return `${KOPF} viewBox="0 0 ${w} 100"><path fill="${feld}" d="M0 0H${b}V100H0Z"/><path fill="${innen}" transform="translate(${(22 - a.l).toFixed(1)} 71)" d="${a.d}"/><path fill="${partner}" transform="translate(${(b + 15 - c.l).toFixed(1)} 71)" d="${c.d}"/></svg>`;
}

const sp = () => pfad('S&P', 100, '700Bold');

// Kürzel im Querformat: Briefpapier, Visitenkarten, Folgeseiten
export function kuerzel({ feld = farben.steinrot, innen = farben.weiss } = {}) {
  const s = sp(), rand = 19;
  const w = Math.round(s.r - s.l + 2 * rand);
  return `${KOPF} viewBox="0 0 ${w} 100"><path fill="${feld}" d="M0 0H${w}V100H0Z"/><path fill="${innen}" transform="translate(${(rand - s.l).toFixed(1)} ${(50 - (s.o + s.u) / 2).toFixed(1)})" d="${s.d}"/></svg>`;
}

// Quadratisches Zeichen für Profilbilder und Favicon. rand: Abstand links und rechts in Prozent
export function zeichen({ feld = farben.steinrot, innen = farben.weiss, rand = 10 } = {}) {
  const s = sp(), k = (100 - 2 * rand) / (s.r - s.l);
  return `${KOPF} viewBox="0 0 100 100"><path fill="${feld}" d="M0 0H100V100H0Z"/><path fill="${innen}" transform="translate(${(rand - s.l * k).toFixed(2)} ${(50 - ((s.o + s.u) / 2) * k).toFixed(2)}) scale(${k.toFixed(4)})" d="${s.d}"/></svg>`;
}

// Rote Fläche mit übergroßem Kürzel Ton in Ton, für Kapitel, Umschläge und Kartenrückseiten.
// Das Kürzel läuft rechts und unten leicht über den Rand. Der Bogen des P bleibt dabei geschlossen, damit es lesbar ist.
// mittig: füllt die ganze Breite und steht in der Höhe zentriert, für die Rückseite der Visitenkarten.
// anschnitt: Streifen, den die Druckerei an jeder Seite wegschneidet, in Einheiten von b und h.
export function flaeche(b, h, { feld = farben.steinrot, ton = '#96182A', links = 0.12, anschnitt = 0, mittig = false } = {}) {
  const s = sp(), rechts = b - anschnitt, unten = h - anschnitt;
  const k = mittig ? (b - 2 * anschnitt) / (0.93 * (s.r - s.l)) : (rechts - b * links) / (0.96 * (s.r - s.l));
  const x = mittig ? b / 2 - ((s.l + s.r) / 2) * k : b * links - s.l * k;
  const y = mittig ? h / 2 - ((s.o + s.u) / 2) * k : unten + (s.u - s.o) * k * 0.1 - s.u * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}" width="${b}" height="${h}"><rect width="${b}" height="${h}" fill="${feld}"/><path fill="${ton}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})" d="${s.d}"/></svg>`;
}
