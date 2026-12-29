// PowerPoint: Vorlage (.potx) mit eigenen Layouts und eine Musterpräsentation (.pptx).
import { writeFileSync } from 'node:fs';
import PptxGenJS from 'pptxgenjs';
import JSZip from 'jszip';
import sharp from 'sharp';
import { farben, bereiche, hex } from '../../marke/farben.mjs';
import { logo, kuerzel, flaeche } from '../../marke/logo.mjs';
import { profil, zone } from '../../marke/profil.mjs';
import { karte } from '../../marke/karte.mjs';
import { portrait } from '../../marke/portrait.mjs';
import { png, rund } from './logos.mjs';
import { thema, SCHRIFT } from './thema.mjs';
import { firma, team, leistungen, voll, web, ordner } from './daten.mjs';

const B = 13.333, H = 7.5, R = 0.75, W = B - 2 * R; // Zoll
const datei = (buf) => 'image/png;base64,' + buf.toString('base64');
const klein = async (svg, b, h, dichte = 200) => datei(await sharp(Buffer.from(svg), { density: 300 }).resize(Math.round(b * dichte), Math.round(h * dichte), { fit: 'cover' }).png({ palette: true, quality: 92 }).toBuffer());

const ecken = async (svg, b, h, dichte = 200) => datei(await rund(svg, Math.round(b * dichte), Math.round(h * dichte), Math.round(0.16 * dichte)));

async function bilder() {
  const q = logo(), verh = 100 / +q.match(/viewBox="0 0 (\d+) /)[1];
  const p = profil({ bohrungen: false });
  const schnitt = p.replace(/viewBox="[^"]*"/, 'viewBox="0 52 1920 600" width="1920" height="600"');
  const titel = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="${farben.himmel}"/>${schnitt.replace('<svg ', '<svg x="0" y="480" ')}</svg>`;
  const k = kuerzel();
  const schichten = ['#F3E6C4', '#C9D1B4', '#93BEDD', '#CFD8D8'];
  const profilrohr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 480"><clipPath id="r"><rect width="90" height="480" rx="45"/></clipPath><g clip-path="url(#r)">${schichten.map((f, i) => `<rect y="${i * 120}" width="90" height="121" fill="${f}"/>`).join('')}</g></svg>`;
  return {
    verh,
    kurzVerh: 100 / +k.match(/viewBox="0 0 (\d+) /)[1],
    kurz: datei(await png(k, 800)),
    kurzRot: datei(await png(kuerzel({ feld: farben.weiss, innen: farben.steinrot }), 800)),
    logo: datei(await png(q, 1200)),
    logoRot: datei(await png(logo({ feld: farben.weiss, innen: farben.steinrot, partner: farben.weiss }), 1200)),
    titel: await klein(titel, B, H, 180),
    rot: await klein(flaeche(1600, 900), B, H, 144),
    profilrohr: datei(await png(profilrohr, 270)),
    flaechen: Object.fromEntries(await Promise.all(Object.keys(bereiche).map(async (id) => [id, await ecken(zone(id, { breite: 560, hoehe: 261, oben: 176 }), 3.75, 1.75)]))),
    bach: await ecken(karte('renaturierung-musterbach', ['angewandte-oekologie', 'geologie-hydrogeologie'], { breite: 1200, hoehe: 1000 }), 5.6, 4.67),
    nord: await ecken(karte('variante-nord', ['raum-umweltvertraeglichkeit', 'land-forstwirtschaft'], { breite: 1140, hoehe: 420 }), 5.7, 2.1),
    sued: await ecken(karte('variante-sued', ['raum-umweltvertraeglichkeit', 'angewandte-oekologie'], { breite: 1140, hoehe: 420 }), 5.7, 2.1),
    team: await Promise.all(team.slice(2, 6).map((t) => ecken(portrait(t.name, t.bereich, t.platzhalter), 2.6, 2.6))),
  };
}

const platz = (name, type, x, y, w, h, o = {}, text = '') => ({ placeholder: { options: { name, type, x, y, w, h, margin: 0, valign: 'top', align: 'left', ...o }, text } });

function layouts(p, g) {
  const C = p.SchemeColor;
  const fuss = [
    { image: { x: B - R - 0.8, y: 6.8, w: 0.8, h: 0.8 * g.kurzVerh, data: g.kurz, altText: 'Steinwender & Partner' } },
    { text: { text: firma.name, options: { x: R + 0.6, y: 6.8, w: 6, h: 0.4, margin: 0, fontSize: 11, color: C.text1, valign: 'middle' } } },
  ];
  const nummer = { x: R, y: 6.8, w: 0.5, h: 0.4, margin: 0, fontSize: 11, color: C.text1, align: 'left', valign: 'middle' };
  const titel = (o = {}) => platz('titel', 'title', R, 0.5, W, 0.95, { fontSize: 32, bold: true, color: C.text1, valign: 'middle', ...o }, 'Aussage der Folie als Titel');
  const text = (name, x, y, w, h, o = {}, t = 'Text eingeben') => platz(name, 'body', x, y, w, h, { fontSize: 20, color: C.text1, paraSpaceAfter: 8, ...o }, t);
  const inhalt = (title, objects) => p.defineSlideMaster({ title, background: { color: hex(farben.weiss) }, objects: [...fuss, titel(), ...objects], slideNumber: nummer });

  p.defineSlideMaster({ title: 'Titelfolie', background: { data: g.titel }, objects: [
    { image: { x: R, y: 0.55, w: 3.3, h: 3.3 * g.verh, data: g.logo, altText: 'Logo Steinwender & Partner' } },
    platz('titel', 'title', R, 1.45, 10.6, 1.25, { fontSize: 54, bold: true, color: C.text1, valign: 'bottom' }, 'Titel der Präsentation'),
    platz('untertitel', 'body', R, 2.8, 5.2, 0.9, { fontSize: 20, color: C.text1 }, 'Anlass, Ort, Datum'),
  ] });
  p.defineSlideMaster({ title: 'Kapitel', background: { data: g.rot }, objects: [
    platz('titel', 'title', R, 2.4, 11, 1.6, { fontSize: 60, bold: true, color: C.background1, valign: 'bottom' }, 'Kapiteltitel'),
    platz('untertitel', 'body', R, 4.15, 9, 0.9, { fontSize: 20, color: C.background1 }, 'Worum es in diesem Abschnitt geht'),
    { image: { x: R, y: 0.55, w: 1.3, h: 1.3 * g.kurzVerh, data: g.kurzRot, altText: 'Steinwender & Partner' } },
  ] });
  inhalt('Titel und Text', [text('text', R, 1.75, 9.6, 4.6)]);
  inhalt('Text und Bild', [text('text', R, 1.75, 5.7, 4.67), platz('bild', 'pic', B - R - 5.6, 1.75, 5.6, 4.67, { fontSize: 14, color: C.text1 }, 'Bild einfügen')]);
  inhalt('Vergleich', [0, 1].flatMap((i) => {
    const x = R + i * (5.7 + 0.433);
    return [platz(`bild${i + 1}`, 'pic', x, 1.7, 5.7, 2.1, { fontSize: 14, color: C.text1 }, 'Bild einfügen'), text(`kopf${i + 1}`, x, 4.0, 5.7, 0.45, { bold: true }, 'Zwischentitel'), text(`text${i + 1}`, x, 4.5, 5.7, 1.95, { fontSize: 18, paraSpaceAfter: 4 })];
  }));
  inhalt('Diagramm und Kommentar', [platz('diagramm', 'chart', R, 1.7, 8.1, 4.8, { fontSize: 14, color: C.text1 }, 'Diagramm einfügen'), text('text', 9.35, 1.85, B - R - 9.35, 4.4, { fontSize: 18 })]);
  inhalt('Nur Titel', []);
  p.defineSlideMaster({ title: 'Abschluss', background: { data: g.rot }, objects: [
    { image: { x: R, y: 0.55, w: 3.3, h: 3.3 * g.verh, data: g.logoRot, altText: 'Logo Steinwender & Partner' } },
    platz('titel', 'title', R, 2.1, 11, 1.35, { fontSize: 54, bold: true, color: C.background1, valign: 'bottom' }, 'Vielen Dank'),
    platz('untertitel', 'body', R, 3.65, 9, 2.2, { fontSize: 20, color: C.background1, paraSpaceAfter: 4 }, 'Name, Telefon, E-Mail'),
  ] });
}

const liste = (...t) => t.map((x, i) => ({ text: x, options: { bullet: { indent: 16 }, breakLine: i < t.length - 1 } }));
function folien(p, g) {
  const C = p.SchemeColor;
  const neu = (masterName, sectionTitle, titel, notiz) => {
    const s = p.addSlide({ masterName, sectionTitle });
    s.addText(titel, { placeholder: 'titel' });
    s.addNotes(notiz);
    return s;
  };
  p.addSection({ title: 'Einstieg' });
  let s = neu('Titelfolie', 'Einstieg', 'Musterpräsentation', 'Layout „Titelfolie“. Alle Inhalte dieser Präsentation sind Muster.');
  s.addText('Vorlage mit Musterinhalten\nWien, TT.MM.JJJJ', { placeholder: 'untertitel' });

  s = neu('Nur Titel', 'Einstieg', 'Sechs Fachbereiche für Gelände und Untergrund', 'Layout „Nur Titel“. Jeder Fachbereich hat eine feste Farbe, siehe CD-Leitfaden.');
  leistungen.forEach((l, i) => {
    const x = R + (i % 3) * (3.75 + 0.29), y = 1.65 + Math.floor(i / 3) * 2.5;
    s.addImage({ x, y, w: 3.75, h: 1.75, data: g.flaechen[l.id], altText: `Illustration ${l.titel}`, objectName: `Bild ${l.titel}` });
    s.addText(l.titel, { x, y: y + 1.83, w: 3.75, h: 0.58, margin: 0, bold: true, fontSize: 16, color: C.text1, valign: 'top', isTextBox: true, objectName: `Text ${l.titel}` });
  });

  p.addSection({ title: 'Projektbeispiel' });
  s = neu('Kapitel', 'Projektbeispiel', 'Projektbeispiel', 'Layout „Kapitel“ trennt die Abschnitte.');
  s.addText('Renaturierung eines Bachs, frei erfunden', { placeholder: 'untertitel' });

  s = neu('Text und Bild', 'Projektbeispiel', 'Der Musterbach ist für Fische wieder durchgängig', 'Layout „Text und Bild“. Die Karte ist eine Platzhaltergrafik, sie zeigt keinen realen Ort.');
  s.addText(liste('1,8 km Bachlauf mit neuem Ufergehölz', 'Sechs Querbauwerke entfernt', 'Ökologische Bauaufsicht von 2020 bis 2022', 'Monitoring über drei Jahre'), { placeholder: 'text' });
  s.addImage({ placeholder: 'bild', x: B - R - 5.6, y: 1.75, w: 5.6, h: 4.67, data: g.bach, altText: 'Kartengrafik mit Höhenlinien und Bachlauf' });

  s = neu('Vergleich', 'Projektbeispiel', 'Variante Nord schont den Wald, Variante Süd ist kürzer', 'Layout „Vergleich“ für zwei gleichwertige Möglichkeiten.');
  [['Variante Nord', ['4,2 km Länge', 'keine Rodung erforderlich', 'zwei Bachquerungen'], g.nord], ['Variante Süd', ['3,1 km Länge', '0,8 ha Rodung', 'eine Bachquerung'], g.sued]].forEach(([k, t, b], i) => {
    s.addImage({ placeholder: `bild${i + 1}`, x: R + i * 6.133, y: 1.7, w: 5.7, h: 2.1, data: b, altText: `Kartengrafik ${k}` });
    s.addText(k, { placeholder: `kopf${i + 1}` });
    s.addText(liste(...t), { placeholder: `text${i + 1}` });
  });

  s = neu('Diagramm und Kommentar', 'Projektbeispiel', 'Der Grundwasserspiegel sank im Sommer um 0,6 Meter', 'Layout „Diagramm und Kommentar“. Das Diagramm ist nativ: Rechtsklick, Daten bearbeiten. Musterwerte.');
  s.addChart(p.charts.LINE, [{ name: 'Pegel B1, Höhe in m ü. A.', labels: ['Jän', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'], values: [171.7, 171.8, 171.95, 172.0, 171.95, 171.8, 171.6, 171.4, 171.4, 171.5, 171.6, 171.65] }], {
    placeholder: 'diagramm', x: R, y: 1.7, w: 8.1, h: 4.8, chartColors: [C.accent2], lineSize: 2.25, lineDataSymbolSize: 8, lineDataSymbol: 'circle',
    valAxisMinVal: 171, valAxisMaxVal: 172.2, valAxisMajorUnit: 0.2, valAxisLabelFormatCode: '0.0',
    showValAxisTitle: true, valAxisTitle: 'Pegel B1, Höhe in m ü. A.', valAxisTitleFontSize: 14, valAxisTitleColor: C.text1, valAxisTitleFontFace: '+mn-lt',
    catAxisLabelFontSize: 14, valAxisLabelFontSize: 14, catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', catAxisLabelColor: C.text1, valAxisLabelColor: C.text1,
    valGridLine: { color: 'D5DADA', size: 0.75 }, catGridLine: { style: 'none' }, valAxisLineShow: false, showLegend: false, altText: 'Liniendiagramm: Pegel B1 von Jänner bis Dezember, Höchststand 172,0 im April, Tiefststand 171,4 im August und September',
  });
  s.addText([{ text: 'Höchststand im April: 172,0\u00a0m', options: { breakLine: true } }, { text: 'Tiefststand im August und September: 171,4\u00a0m', options: { breakLine: true } }, { text: 'Bis Dezember erholt sich der Pegel um 0,25 m.', options: { breakLine: true } }, { text: 'Die Achse beginnt nicht bei null. Musterwerte.', options: { fontSize: 14 } }], { placeholder: 'text' });

  s = neu('Nur Titel', 'Projektbeispiel', 'Eine von drei Proben liegt über dem Prüfwert', 'Tabelle nativ in PowerPoint, Stil wie in den Word-Vorlagen. Musterwerte.');
  const kopf = (t, a = 'right') => ({ text: t, options: { bold: true, align: a, border: [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 1.5, color: hex(farben.basalt) }, { type: 'none' }] } });
  const z = (t, fett) => ({ text: t, options: { align: 'right', bold: fett } });
  s.addTable([[kopf('Probe', 'left'), kopf('Tiefe in m'), kopf('Messwert in mg/kg'), kopf('Prüfwert in mg/kg'), kopf('Bewertung', 'left')],
    ...[['P1', '0,5 bis 1,0', '85', '100', 'unauffällig'], ['P2', '1,0 bis 2,0', '240', '100', 'Prüfwert überschritten'], ['P3', '2,0 bis 3,0', '35', '100', 'unauffällig']].map(([a, b, c, d, e], i) => [{ text: a, options: { bold: true } }, z(b), z(c, i === 1), z(d), { text: e, options: { bold: i === 1 } }])],
    { x: R, y: 1.85, w: W, colW: [1.2, 2.2, 2.6, 2.6, W - 8.6], fontSize: 18, color: C.text1, rowH: 0.6, valign: 'middle', margin: [0.05, 0.15, 0.05, 0.15], border: [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 0.75, color: 'B9C0C0' }, { type: 'none' }], objectName: 'Messwerte' });
  s.addText('Empfehlung: Probe P2 mit zwei weiteren Bohrungen eingrenzen.', { x: R, y: 4.7, w: 9.6, h: 0.6, margin: 0, fontSize: 20, color: C.text1, valign: 'top', isTextBox: true, objectName: 'Empfehlung' });

  p.addSection({ title: 'Zusammenarbeit' });
  s = neu('Nur Titel', 'Zusammenarbeit', 'In vier Schritten vom Anruf zum fertigen Bericht', 'Bohrprofil als Ablaufgrafik: Der erste Schritt liegt oben.');
  s.addImage({ x: R, y: 1.7, w: 0.9, h: 4.8, data: g.profilrohr, altText: 'Bohrprofil mit vier Schichten', objectName: 'Bohrprofil' });
  [['Klären', 'Aufgabe, Behörde und Zeitplan in einem ersten Gespräch'], ['Erheben', 'Begehung, Bohrungen und Messungen im Gelände'], ['Auswerten', 'Daten prüfen, Ergebnisse intern gegenlesen'], ['Übergeben', 'Bericht besprechen, Verfahren begleiten']].forEach(([a, b], i) => {
    const y = 1.7 + i * 1.2;
    s.addText([{ text: a, options: { bold: true, fontSize: 24, breakLine: true } }, { text: b, options: { fontSize: 18 } }], { x: R + 1.4, y, w: 9.5, h: 1.2, margin: 0, color: C.text1, valign: 'middle', isTextBox: true, objectName: `Schritt ${a}` });
  });

  s = neu('Nur Titel', 'Zusammenarbeit', 'Ihr Projektteam', 'Platzhalterbilder durch Fotos ersetzen: Rechtsklick, Bild ändern. Alle Namen sind erfunden.');
  team.slice(2, 6).forEach((t, i) => {
    const x = R + i * (2.6 + 0.477);
    s.addImage({ x, y: 1.75, w: 2.6, h: 2.6, data: g.team[i], altText: `Platzhalterbild für ${t.name}`, objectName: `Bild ${t.name}` });
    s.addText([{ text: voll(t), options: { bold: true, fontSize: 16, breakLine: true } }, { text: t.funktion, options: { fontSize: 14 } }], { x, y: 4.5, w: 2.6, h: 1.5, margin: 0, color: C.text1, valign: 'top', isTextBox: true, objectName: `Text ${t.name}` });
  });

  s = neu('Abschluss', 'Zusammenarbeit', 'Fragen? Rufen Sie uns an.', 'Layout „Abschluss“ mit den Kontaktdaten der vortragenden Person.');
  s.addText([firma.telefon, firma.email, web].map((text, i) => ({ text, options: { breakLine: i < 2 } })), { placeholder: 'untertitel' });
}

async function schreiben(name, g, fuellen, vorlage) {
  const p = new PptxGenJS();
  p.layout = 'LAYOUT_WIDE';
  p.theme = { headFontFace: SCHRIFT, bodyFontFace: SCHRIFT };
  p.title = vorlage ? 'Titel der Präsentation' : 'Musterpräsentation';
  p.author = p.company = 'Steinwender und Partner';
  p.lang = 'de-AT';
  layouts(p, g);
  fuellen(p, g);
  const z = await JSZip.loadAsync(await p.write({ outputType: 'nodebuffer' }));
  for (const t of Object.keys(z.files)) {
    if (/theme\/theme\d+\.xml$/.test(t)) z.file(t, thema(await z.file(t).async('string')));
    else if (/slide(s|Layouts|Masters)\/[^/]+\.xml$/.test(t)) z.file(t, (await z.file(t).async('string')).replaceAll('lang="en-US"', 'lang="de-AT"'));
  }
  if (vorlage) z.file('[Content_Types].xml', (await z.file('[Content_Types].xml').async('string')).replace('presentationml.presentation.main+xml', 'presentationml.template.main+xml'));
  for (const f of Object.values(z.files)) if (f.dir) delete z.files[f.name];
  writeFileSync(ordner('vorlagen') + name, await z.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

export async function powerpoint() {
  const g = await bilder();
  await schreiben('Praesentation.potx', g, (p) => p.addSlide({ masterName: 'Titelfolie' }), true);
  await schreiben('Musterpraesentation.pptx', g, folien, false);
}
