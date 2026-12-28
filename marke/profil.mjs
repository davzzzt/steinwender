// Profilschnitt: Gelände und Untergrund, in dem alle sechs Fachbereiche ihren Ort haben.
// Sechs gleich breite Zonen zu 320 Einheiten, damit Beschriftungen im HTML exakt darunter sitzen.
import { farben, bereiche } from './farben.mjs';
import { pattern } from './signaturen.mjs';
import { zufall } from './zufall.mjs';

const B = 1920;
const { basalt: K, weiss: W, wasser: H, steinrot: R, steinrotTief: RT } = farben;
const L = '#F0C75A';
const gruen = '#7E9A45', gruenD = '#4B6424', stein = '#CFD8D8', steinD = '#9FB0B3', holz = '#7A5A3C', rot = '#C4573C', fahneF = '#8E6BB0', fahneD = '#5B3E7C', blau = '#93BEDD';

// Geländeoberkante als Stützpunkte; runde Abschnitte per Catmull-Rom, Steinbruch als Stufen
const links = [[-20, 340], [70, 318], [180, 312], [270, 334], [350, 366], [420, 386], [468, 394], [494, 420], [540, 428], [588, 420], [612, 394], [660, 380], [740, 362], [840, 352], [930, 336], [985, 296], [1030, 268], [1064, 264]];
const bruch = [[1070, 312], [1112, 314], [1118, 366], [1162, 368], [1168, 420], [1262, 420]];
const rechts = [[1262, 420], [1290, 392], [1330, 372], [1400, 360], [1500, 356], [1600, 354], [1720, 354], [1940, 352]];

const kurve = (p) => {
  let d = '';
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]];
    const t = 6;
    d += `C${(b[0] + (c[0] - a[0]) / t).toFixed(1)} ${(b[1] + (c[1] - a[1]) / t).toFixed(1)} ${(c[0] - (e[0] - b[0]) / t).toFixed(1)} ${(c[1] - (e[1] - b[1]) / t).toFixed(1)} ${c[0]} ${c[1]}`;
  }
  return d;
};
const oberkante = `M${links[0]}${kurve(links)}L${bruch.map((p) => p.join(' ')).join('L')}${kurve(rechts)}`.replace(/,/g, ' ');

// Schichtgrenzen
const welle = (x, p) => 9 * Math.sin(x / 150 + p) + 5 * Math.sin(x / 61 + p * 2);
const versatz = (x) => {
  const t = Math.min(1, Math.max(0, (x - 1010) / 420));
  return -312 * (0.5 + 0.5 * Math.cos(Math.PI * t));
};
const grenze = (y, p, block) => {
  const q = [];
  for (let x = -20; x <= B + 20; x += 20) q.push(`${x} ${(y + welle(x, p) + (block === 'r' ? versatz(x) : 0)).toFixed(1)}`);
  return q;
};
const schichten = [
  { y: 0, f: '#FBF3DA', s: 'schotter', d: '#A98E3C' },
  { y: 442, f: '#C9D1B4', s: 'ton', d: '#5F6E47', p: 0.4 },
  { y: 494, f: blau, s: 'sand', d: farben.wasser, p: 1.1 },
  { y: 554, f: stein, s: 'kalkstein', d: '#6D8085', p: 1.8 },
  { y: 634, f: '#E5AE6B', s: 'sand', d: '#7F4A10', p: 2.4 },
  { y: 686, f: R, p: 3.1 },
];
// Steinoptik des Logos: dunklere Lagen im roten Grundgestein
const adern = (o) => [14, 34, 62].map((v, i) => `<path d="M${o.map((q, k) => { const [x, y] = q.split(' '); return `${x} ${(+y + v + (4 + i * 3) * Math.sin(k / 2.7 + i * 2)).toFixed(1)}`; }).join('L')}" fill="none" stroke="${RT}" stroke-width="${[7, 12, 20][i]}"/>`).join('');
const block = (id, b, wasser) =>
  `<g clip-path="url(#${id}-${b})">` +
  schichten
    .map((s, i) => {
      const o = grenze(s.y, s.p ?? 0, b);
      const d = `M${o.join('L')}L${B + 20} 900L-20 900Z`;
      return `<path d="${d}" fill="${s.f}"/>${s.s ? `<path d="${d}" fill="url(#${id}-s${i})"/>` : ''}${i ? `<path d="M${o.join('L')}" fill="none" stroke="${K}" stroke-width="1.8"/>` : wasser}${s.f === R ? adern(o) : ''}`;
    })
    .join('') +
  '</g>';

const st = (w = 1.8) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const nadel = (x, y, h, f = gruen) => {
  const b = h * 0.21;
  const t = (o, u, q) => `M${x} ${y - h * o}L${(x + b * q).toFixed(1)} ${(y - h * u).toFixed(1)}L${(x - b * q).toFixed(1)} ${(y - h * u).toFixed(1)}Z`;
  const s = (o, u, q) => `M${x} ${y - h * o}L${x} ${(y - h * u).toFixed(1)}L${(x - b * q).toFixed(1)} ${(y - h * u).toFixed(1)}Z`;
  const k = [[0.62, 0.1, 1], [0.82, 0.34, 0.8], [1, 0.58, 0.58]];
  return `<path d="M${x} ${y + 4}V${y - h * 0.15}" stroke="${holz}" stroke-width="${(h * 0.05).toFixed(1)}"/>` + k.map((a) => `<path d="${t(...a)}" fill="${f}" ${st(1.4)}/><path d="${s(...a)}" fill="${gruenD}"/>`).join('');
};
const laub = (x, y, r, f = gruen) =>
  `<path d="M${x} ${y + 3}V${y - r * 1.2}M${x} ${y - r * 0.7}l${r * 0.4} ${-r * 0.5}" fill="none" stroke="${holz}" stroke-width="${(r * 0.14).toFixed(1)}" stroke-linecap="round"/><path d="M${x - r} ${y - r * 1.3}a${r * 0.55} ${r * 0.55} 0 0 1 ${r * 0.45} ${-r * 0.72}a${r * 0.62} ${r * 0.62} 0 0 1 ${r * 1.12} ${r * 0.02}a${r * 0.52} ${r * 0.52} 0 0 1 ${r * 0.36} ${r * 0.8}a${r * 0.5} ${r * 0.5} 0 0 1 ${-r * 0.6} ${r * 0.42}a${r * 0.7} ${r * 0.7} 0 0 1 ${-r * 0.9} 0a${r * 0.4} ${r * 0.4} 0 0 1 ${-r * 0.43} ${-r * 0.52}z" fill="${f}" ${st(1.4)}/>`;
const haus = (x, y, b, h, dach = rot) =>
  `<path d="M${x} ${y + 8}V${y - h}H${x + b}V${y + 8}Z" fill="${W}" ${st(1.4)}/><path d="M${x - 4} ${y - h}L${x + b / 2} ${y - h - b * 0.5}L${x + b + 4} ${y - h}Z" fill="${dach}" ${st(1.4)}/><path d="M${x + b * 0.22} ${y - h * 0.68}h${b * 0.17}v${h * 0.32}h-${b * 0.17}zM${x + b * 0.61} ${y - h * 0.68}h${b * 0.17}v${h * 0.32}h-${b * 0.17}z" fill="${K}"/>`;
const windrad = (x, y, h, w) => {
  const o = y - h, r = h * 0.44;
  const blatt = (a) => `<path transform="rotate(${a} ${x} ${o})" d="M${x - 2} ${o}C${x - 8} ${o - r * 0.24} ${x - 5} ${o - r * 0.5} ${x} ${o - r}C${x + 3} ${o - r * 0.5} ${x + 3} ${o - r * 0.2} ${x + 2} ${o}Z" fill="${W}" ${st(1.3)}/>`;
  return `<path d="M${x - 5} ${y + 6}L${x - 2.2} ${o}h4.4L${x + 5} ${y + 6}Z" fill="${W}" ${st(1.4)}/><g class="rotor" style="transform-origin:${x}px ${o}px">${[w, w + 120, w + 240].map(blatt).join('')}</g><circle cx="${x}" cy="${o}" r="5" fill="${K}"/>`;
};

function objekte(id) {
  const r = zufall('profil');
  // Land- und Forstwirtschaft
  let forst = '';
  for (let i = 0; i < 13; i++) forst += nadel(Math.round(2 + i * 11.5), 322 - Math.round(4 * Math.sin(i / 2)), Math.round(84 + r() * 58), i % 3 ? gruen : '#8DAA52');
  const acker = `<path d="M150 313C200 308 250 322 318 352L330 372C260 346 200 332 146 336Z" fill="#B4C77F" ${st(1.4)}/>` + [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${160 + i * 23} ${313 + i * i * 0.75}l-6 ${21 - i * 0.5}" ${st(1.4)}/>`).join('');
  const traktor = `<g transform="translate(212 262)"><path d="M10 26V6h24l6 18h28q6 0 6 6v14H8z" fill="${rot}" ${st()}/><path d="M15 11h15l4 13H15z" fill="${W}" ${st(1.3)}/><path d="M58 24V8" ${st(2.6)}/><circle cx="20" cy="44" r="16" fill="${K}"/><circle cx="20" cy="44" r="7" fill="${L}"/><circle cx="64" cy="50" r="10" fill="${K}"/><circle cx="64" cy="50" r="4" fill="${L}"/></g>`;

  // Angewandte Ökologie: Fluss mit Schilf und Weiden
  const fluss = `<path d="M474 403C480 414 492 420 510 424C532 429 556 428 576 423C594 418 602 412 607 403Z" fill="${H}"/><path d="M474 403H607" stroke="${W}" stroke-width="3"/><path d="M500 411h26M546 414h24" stroke="${blau}" stroke-width="2" stroke-linecap="round"/>`;
  const schilf = (x, y, n) => Array.from({ length: n }, (_, i) => { const h = 34 + r() * 26, a = x + i * 7; return `<path d="M${a} ${y + 5}q1 ${-h / 2} ${(r() * 8 - 4).toFixed(1)} ${-h.toFixed(1)}" fill="none" stroke="${gruenD}" stroke-width="2"/><path d="M${a} ${(y + 5 - h * 0.76).toFixed(1)}v${(-h * 0.26).toFixed(1)}" stroke="${holz}" stroke-width="5" stroke-linecap="round"/>`; }).join('');
  const reiher = `<g fill="none" ${st(2.4)}><path d="M556 404v-28M564 404v-26"/><path d="M546 366c10-14 30-12 36 2c-8 12-28 14-42 14z" fill="${W}" stroke-width="1.8"/><path d="M549 366c-10-10 8-22-2-34" stroke="${W}" stroke-width="7"/><path d="M546 367c-12-10 5-22-3-34c-2-4-8-3-9 1l-14 5l15 1c8 10-8 20 3 32" stroke-width="1.8"/></g>`;
  const oeko = fluss + laub(396, 382, 44) + laub(436, 390, 27, '#93C9B4') + schilf(452, 396, 5) + reiher + schilf(606, 394, 5) + laub(646, 384, 34, '#93C9B4');

  // Raum- und Umweltverträglichkeit: Ort, Kirche, Windräder
  const kirche = `<path d="M752 370v-86h24v86z" fill="${W}" ${st(1.4)}/><path d="M748 284l16-52l16 52z" fill="${K}"/><path d="M764 234v-15M759 224h10" ${st(2)}/><circle cx="764" cy="302" r="5" fill="${K}"/><path d="M774 368v-38h42v36z" fill="${W}" ${st(1.4)}/><path d="M774 330l10-20h26l10 20z" fill="${rot}" ${st(1.4)}/>`;
  const ort = haus(684, 374, 34, 28) + haus(722, 368, 28, 22, '#DC907B') + kirche + haus(822, 354, 32, 26, '#DC907B');
  const raum = windrad(886, 346, 190, 12) + windrad(954, 318, 152, 48) + ort;

  // Montangeologie: Bermen, Bagger, Haufwerk
  const bagger = `<g transform="translate(1186 420)"><path d="M4-10h46q8 0 8 6T50 2H4q-8 0-8-6t8-6z" fill="${K}"/><path d="M6-34h34q8 0 8 8v14H2v-14q0-8 4-8z" fill="${L}" ${st()}/><path d="M26-54h18l6 20H26z" fill="${W}" ${st()}/><path d="M8-30L-24-66L-48-34" fill="none" stroke="${K}" stroke-width="10" stroke-linejoin="round"/><path d="M8-30L-24-66L-48-34" fill="none" stroke="${L}" stroke-width="6" stroke-linejoin="round"/><path d="M-56-34h16l2 16q-12 8-22-2z" fill="${K}"/></g>`;
  const halde = `<path d="M1236 421q14-34 26-34q14 0 26 12l-22 22z" fill="#E5AE6B" ${st(1.4)}/><path d="M1248 412l4-6M1260 404l5-5M1262 415l6-5" ${st(1.4)}/>`;
  const montan = nadel(1006, 284, 52) + nadel(1026, 272, 66) + nadel(1046, 268, 48) + halde + bagger;

  // Geologie und Hydrogeologie: Bohrgerät mit ausgebautem Pegel
  const bohr = `<path d="M1440 360V548" stroke="${W}" stroke-width="15"/><path d="M1432.5 360V548h15V360" fill="none" ${st()}/><path d="M1440 372V490" stroke="${K}" stroke-width="3"/><path d="M1434 500h12M1434 510h12M1434 520h12M1434 530h12M1434 540h12" stroke="${H}" stroke-width="3"/>`;
  const geraet = `<path d="M1424 358L1440 196L1456 358M1428 320h24M1431 286h18M1434 252h12M1424 358l28-38M1428 320l21-34M1431 286l15-34" fill="none" ${st(2.2)}/><path d="M1440 196V360" stroke="${K}" stroke-width="4"/><circle cx="1440" cy="194" r="6" fill="${K}"/><path d="M1466 348v-34h52l20 16v18z" fill="${H}" ${st()}/><path d="M1512 320h8l12 11h-20z" fill="${W}" ${st(1.3)}/><path d="M1466 314h-14v-12h34v12" fill="${L}" ${st()}/><circle cx="1482" cy="350" r="9" fill="${K}"/><circle cx="1522" cy="350" r="9" fill="${K}"/><circle cx="1482" cy="350" r="3" fill="${W}"/><circle cx="1522" cy="350" r="3" fill="${W}"/>`;
  const gw = `<path d="M1372 418l-9-14h18z" fill="${H}"/><path d="M1362 423h20M1366 428h12" stroke="${H}" stroke-width="2.4"/>`;

  // Altlasten: Altstandort, Schadstofffahne, Dichtwand, Sanierungsbrunnen
  const fahne = `<path d="M1668 372C1700 366 1800 366 1826 374C1836 398 1812 404 1790 408C1760 424 1700 430 1640 428C1600 426 1566 422 1548 420C1580 414 1640 414 1664 402C1672 394 1660 384 1668 372Z" fill="${fahneF}" fill-opacity=".7"/><path d="M1668 372C1700 366 1800 366 1826 374C1836 398 1812 404 1790 408C1760 424 1700 430 1640 428C1600 426 1566 422 1548 420C1580 414 1640 414 1664 402C1672 394 1660 384 1668 372Z" fill="url(#${id}-x)" stroke="${fahneD}" stroke-width="1.8"/>`;
  const werk = `<path d="M1780 358l6-150h20l6 150z" fill="${rot}" ${st()}/><path d="M1784.500 246h23M1786 222h20" stroke="${W}" stroke-width="6"/><path d="M1676 358v-54l30-24v24l30-24v24l30-24v24h20v54z" fill="${steinD}" ${st()}/><path d="M1688 316h16v12h-16zM1718 316h16v12h-16zM1748 316h16v12h-16z" fill="${K}"/><path d="M1692 358v-20h20v20" fill="${K}"/>`;
  const brunnen = `<path d="M1862 354V470" stroke="${W}" stroke-width="11"/><path d="M1856.500 354V470h11V354" fill="none" ${st(1.6)}/><path d="M1862 424v40" stroke="${fahneD}" stroke-width="3" stroke-dasharray="3 5"/><path d="M1838 354v-30h52v30z" fill="${W}" ${st()}/><path d="M1846 334h16M1846 342h16" ${st(1.6)}/><path d="M1862 324v-12h-20" fill="none" stroke="${H}" stroke-width="4"/>`;

  return { land: forst + acker + traktor, oeko, raum, montan, hydro: bohr + geraet + gw, altlast: fahne + werk + brunnen };
}

export function profil({ id = 'pr', bohrungen = true, klasse = '', titel } = {}) {
  const o = objekte(id);
  const ids = Object.keys(bereiche);
  const schluessel = ['land', 'oeko', 'raum', 'montan', 'hydro', 'altlast'];
  // Störungslinie bei x = 1000 (oben) nach 905 (unten)
  const defs = [
    ...schichten.map((s, i) => (s.s ? pattern(s.s, `${id}-s${i}`, s.d, 1.05) : '')),
    pattern('anschuettung', `${id}-x`, fahneD, 0.8),
    `<linearGradient id="${id}-aus" x2="0" y2="1"><stop stop-color="${R}" stop-opacity="0"/><stop offset=".9" stop-color="${R}"/></linearGradient>`,
    `<clipPath id="${id}-g"><path d="${oberkante}L1940 860L-20 860Z"/></clipPath>`,
    `<clipPath id="${id}-l"><path d="M-20 0H1040L905 900H-20Z"/></clipPath>`,
    `<clipPath id="${id}-r"><path d="M1040 0H1940V900H905Z"/></clipPath>`,
  ].join('');
  const tisch = (d, rest) => `<path d="${d}${rest}" fill="${blau}" fill-opacity=".6"/><path d="${d}" fill="none" stroke="${H}" stroke-width="2.6" stroke-dasharray="14 7"/>`;
  const wL = tisch('M-20 398C160 404 330 402 474 403L607 403C700 402 800 408 1000 414', 'V900H-20Z');
  const wR = tisch('M1200 414C1420 418 1560 414 1700 412S1880 412 1940 412', 'V900H1200Z');
  const stoerung = `<path d="M999 270L905 900" stroke="${K}" stroke-width="4"/><path d="M940 500l-9 60M931 560l-3-15M931 560l8-12M976 556l9-60M985 496l3 15M985 496l-8 12" fill="none" ${st(2.4)}/>`;
  const bohrung = bohrungen ? ids.map((_, i) => { const x = 40 + i * 320; const y = [326, 374, 378, 290, 378, 356][i]; return `<g class="bohrung" data-zone="${ids[i]}"><path d="M${x} ${y}V740" stroke="${W}" stroke-width="7"/><path d="M${x} ${y}V740" stroke="${K}" stroke-width="2.6"/><circle cx="${x}" cy="${y}" r="8" fill="${W}" stroke="${K}" stroke-width="2.6"/></g>`; }).join('') : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 52 ${B} 688"${klasse ? ` class="${klasse}"` : ''} ${titel ? `role="img" aria-label="${titel}"` : 'aria-hidden="true"'}><defs>${defs}</defs><g clip-path="url(#${id}-g)">${block(id, 'l', wL)}${block(id, 'r', wR)}${stoerung}<rect x="-20" y="690" width="1960" height="52" fill="url(#${id}-aus)"/></g><path d="${oberkante}" fill="none" stroke="#5B4630" stroke-width="7"/><path d="${oberkante}" fill="none" stroke="${gruen}" stroke-width="3" transform="translate(0 -4)"/>${schluessel.map((s, i) => `<g class="zone" data-zone="${ids[i]}">${o[s]}</g>`).join('')}${bohrung}</svg>`;
}
