// Word-Vorlagen (.dotx): Brief, Bericht, Gutachten, Angebot.
import { writeFileSync } from 'node:fs';
import * as D from 'docx';
import JSZip from 'jszip';
import sharp from 'sharp';
import { farben, hex } from '../../marke/farben.mjs';
import { logo } from '../../marke/logo.mjs';
import { profil } from '../../marke/profil.mjs';
import { fels } from '../../marke/signaturen.mjs';
import { png } from './logos.mjs';
import { thema, SCHRIFT as S } from './thema.mjs';
import { firma, bank, web, ordner } from './daten.mjs';

const mm = (v) => Math.round(v * 56.6929);
const emu = (v) => Math.round(v * 36000);
const px = (v) => (v / 25.4) * 96;
const ROT = hex(farben.steinrot), TEXT = hex(farben.basalt), GRAU = hex(farben.schiefer), KALK = hex(farben.kalk);
const BREITE = 155; // Satzspiegel in mm: links 25, rechts 30 (Spalte für das hochkant gestellte Logo)

// {{Bezeichnung|Hinweistext|Bindung}} wird zu einem Eingabefeld (Inhaltssteuerelement)
const feld = (name, hinweis = name, bindung = '') => `{{${name}|${hinweis}|${bindung}}}`;
const T = (text, o = {}) => new D.TextRun({ text, ...o });
const P = (inhalt, o = {}) => new D.Paragraph({ children: (Array.isArray(inhalt) ? inhalt : [inhalt]).map((x) => (typeof x === 'string' ? T(x) : x)), ...o });
const stil = (id, inhalt, o) => P(inhalt, { style: id, ...o });
const ohne = { style: D.BorderStyle.NONE, size: 0, color: 'auto' };
const keine = { top: ohne, bottom: ohne, left: ohne, right: ohne, insideHorizontal: ohne, insideVertical: ohne };
const balken = { style: D.BorderStyle.SINGLE, size: 36, color: ROT, space: 0 };

const raster = (breiten, zeilen, o = {}) =>
  new D.Table({
    width: { size: breiten.reduce((a, b) => a + mm(b), 0), type: D.WidthType.DXA },
    columnWidths: breiten.map(mm),
    layout: D.TableLayoutType.FIXED,
    borders: keine,
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    rows: zeilen.map(
      (z) =>
        new D.TableRow({
          cantSplit: true,
          children: z.map((c, i) => {
            const { inhalt, ...rest } = Array.isArray(c) ? { inhalt: c } : c;
            return new D.TableCell({ width: { size: mm(breiten[i]), type: D.WidthType.DXA }, children: inhalt, ...rest });
          }),
        }),
    ),
    ...o,
  });

const bild = (data, b, h, x, y, name, o = {}) =>
  new D.ImageRun({
    type: 'png',
    data,
    transformation: { width: px(b), height: px(h) },
    altText: { name, title: name, description: name },
    floating: {
      horizontalPosition: { relative: D.HorizontalPositionRelativeFrom.PAGE, offset: emu(x) },
      verticalPosition: { relative: D.VerticalPositionRelativeFrom.PAGE, offset: emu(y) },
      behindDocument: true,
      allowOverlap: true,
      zIndex: 5,
      wrap: { type: D.TextWrappingType.NONE },
      ...o,
    },
  });

const styles = {
  default: {
    document: { run: { font: S, size: 22, color: TEXT, language: { value: 'de-AT' } }, paragraph: { spacing: { after: 140, line: 288 } } },
    title: { run: { font: S, size: 64, bold: true, color: TEXT }, paragraph: { spacing: { before: 0, after: 200, line: 216 }, keepNext: true } },
    heading1: { run: { font: S, size: 34, bold: true, color: ROT }, paragraph: { spacing: { before: 520, after: 180, line: 240 }, keepNext: true, keepLines: true } },
    heading2: { run: { font: S, size: 26, bold: true, color: TEXT }, paragraph: { spacing: { before: 360, after: 120, line: 240 }, keepNext: true, keepLines: true } },
    heading3: { run: { font: S, size: 22, bold: true, color: TEXT }, paragraph: { spacing: { before: 260, after: 80, line: 240 }, keepNext: true, keepLines: true } },
  },
  characterStyles: [{ id: 'Platzhalter', name: 'S+P Platzhalter', run: { color: '7A8587' } }],
  paragraphStyles: [
    { id: 'Untertitel', name: 'S+P Untertitel', basedOn: 'Normal', quickFormat: true, run: { size: 30, color: TEXT }, paragraph: { spacing: { after: 300, line: 252 } } },
    { id: 'OhneNummer', name: 'S+P Überschrift ohne Nummer', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 34, bold: true, color: ROT }, paragraph: { spacing: { before: 0, after: 220, line: 240 }, keepNext: true } },
    { id: 'Betreff', name: 'S+P Betreff', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 26, bold: true }, paragraph: { spacing: { before: 0, after: 300, line: 252 } } },
    { id: 'Kopf', name: 'S+P Kopfzeile', basedOn: 'Normal', run: { size: 17 }, paragraph: { spacing: { after: 0, line: 232 } } },
    { id: 'Angabe', name: 'S+P Angabe', basedOn: 'Normal', quickFormat: true, run: { size: 19 }, paragraph: { spacing: { after: 0, line: 252 } } },
    { id: 'Anschrift', name: 'S+P Anschrift', basedOn: 'Normal', quickFormat: true, paragraph: { spacing: { after: 0, line: 264 } } },
    { id: 'Tabellentext', name: 'S+P Tabellentext', basedOn: 'Normal', quickFormat: true, run: { size: 20 }, paragraph: { spacing: { before: 60, after: 60, line: 240 } } },
    { id: 'Tabellenkopf', name: 'S+P Tabellenkopf', basedOn: 'Tabellentext', quickFormat: true, run: { bold: true, color: 'FFFFFF' }, paragraph: { keepNext: true } },
    ...[[0, 9], [9, 21], [21, 36]].map(([e, t], i) => ({ id: `TOC${i + 1}`, name: `toc ${i + 1}`, basedOn: 'Normal', next: 'Normal', run: { bold: i === 0 || undefined }, paragraph: { spacing: { before: i ? 0 : 100, after: 40, line: 252 }, indent: { left: mm(e) }, tabStops: [{ type: D.TabStopType.LEFT, position: mm(t) }, { type: D.TabStopType.RIGHT, position: mm(BREITE), leader: D.LeaderType.DOT }] } })),
    { id: 'Beschriftung', name: 'caption', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 18, color: GRAU }, paragraph: { spacing: { before: 120, after: 260, line: 240 } } },
    { id: 'Hinweis', name: 'S+P Hinweis', basedOn: 'Normal', next: 'Normal', quickFormat: true, paragraph: { spacing: { before: 200, after: 260 }, indent: { left: mm(4), right: mm(4) }, shading: { type: D.ShadingType.CLEAR, fill: KALK, color: 'auto' }, border: Object.fromEntries(['top', 'bottom', 'left', 'right'].map((k) => [k, { style: D.BorderStyle.SINGLE, size: 4, color: KALK, space: 8 }])) } },
    { id: 'Aufzaehlung', name: 'S+P Aufzählung', basedOn: 'Normal', quickFormat: true, paragraph: { spacing: { after: 70 }, numbering: { reference: 'punkte', level: 0 } } },
  ],
};
const numbering = {
  config: [
    { reference: 'kapitel', levels: [0, 1, 2].map((l) => ({ level: l, format: D.LevelFormat.DECIMAL, text: ['%1', '%1.%2', '%1.%2.%3'][l], alignment: D.AlignmentType.LEFT, suffix: D.LevelSuffix.TAB, style: { paragraph: { indent: { left: mm(13), hanging: mm(13) } } } })) },
    { reference: 'punkte', levels: [{ level: 0, format: D.LevelFormat.BULLET, text: '■', alignment: D.AlignmentType.LEFT, style: { run: { color: ROT, size: 14, font: 'Arial' }, paragraph: { indent: { left: mm(6), hanging: mm(6) } } } }] },
  ],
};
const H = (stufe, text) => P(text, { heading: [D.HeadingLevel.HEADING_1, D.HeadingLevel.HEADING_2, D.HeadingLevel.HEADING_3][stufe - 1], numbering: { reference: 'kapitel', level: stufe - 1 } });
const punkte = (...t) => t.map((x, i) => stil('Aufzaehlung', x, i === t.length - 1 ? { spacing: { after: 180 } } : {}));

const tabelle = (breiten, kopf, zeilen, { rechts = [], summe = 0 } = {}) => {
  const linie = (g, f = 'B9C0C0') => ({ style: D.BorderStyle.SINGLE, size: g, color: f });
  return new D.Table({
    width: { size: breiten.reduce((a, b) => a + mm(b), 0), type: D.WidthType.DXA },
    columnWidths: breiten.map(mm),
    layout: D.TableLayoutType.FIXED,
    margins: { left: mm(2), right: mm(2) },
    borders: { ...keine, bottom: linie(8, ROT), insideHorizontal: linie(4) },
    rows: [kopf, ...zeilen].map(
      (z, r) =>
        new D.TableRow({
          tableHeader: r === 0,
          cantSplit: true,
          children: z.map((c, i) => new D.TableCell({
            width: { size: mm(breiten[i]), type: D.WidthType.DXA },
            verticalAlign: D.VerticalAlign.CENTER,
            shading: r === 0 ? { type: D.ShadingType.CLEAR, fill: ROT, color: 'auto' } : r > zeilen.length - summe ? { type: D.ShadingType.CLEAR, fill: KALK, color: 'auto' } : undefined,
            children: [stil(r === 0 ? 'Tabellenkopf' : 'Tabellentext', T(c, { bold: r === 0 || r > zeilen.length - summe || undefined }), { alignment: rechts.includes(i) ? D.AlignmentType.RIGHT : undefined, keepNext: true })],
          })),
        }),
    ),
  });
};
const beschriftung = (art, text) => stil('Beschriftung', [T(`${art} `, { bold: true }), new D.SimpleField(`SEQ ${art} \\* ARABIC`, '1'), T(`: ${text}`)]);

// Kopf und Fuß ---------------------------------------------------------------
const seite = new D.TextRun({ children: ['Seite ', D.PageNumber.CURRENT, ' von ', D.PageNumber.TOTAL_PAGES] });
const kopfTabelle = (hoehe) =>
  raster([72, 83], [[
    { inhalt: [stil('Kopf', T(firma.name, { bold: true, size: 19 })), stil('Kopf', firma.zusatz)] },
    { borders: { ...keine, left: balken }, margins: { left: mm(4) }, inhalt: [
      stil('Kopf', [T('Büro  ', { bold: true }), `${firma.buero.strasse}, ${firma.buero.plz} ${firma.buero.ort}`]),
      stil('Kopf', [T('Firmensitz  ', { bold: true }), `${firma.sitz.strasse}, ${firma.sitz.plz} ${firma.sitz.ort}`]),
      stil('Kopf', `${firma.firmenbuch}, LG Wiener Neustadt`),
      stil('Kopf', `UID ${firma.uid}`),
    ] },
  ]], hoehe ? { } : {});
const fussTabelle = () =>
  raster([72, 83], [[
    { verticalAlign: D.VerticalAlign.CENTER, inhalt: [stil('Kopf', [T('Bankverbindung  ', { bold: true }), bank.name]), stil('Kopf', `IBAN ${bank.iban}`), stil('Kopf', `BIC ${bank.bic}`)] },
    { borders: { ...keine, left: balken }, margins: { left: mm(4) }, inhalt: [stil('Kopf', [T('Telefon  ', { bold: true }), firma.telefon]), stil('Kopf', [T('E-Mail  ', { bold: true }), firma.email]), stil('Kopf', [T('Web  ', { bold: true }), web])] },
  ]]);
const seitenmass = (oben, unten) => ({ size: { width: mm(210), height: mm(297) }, margin: { top: mm(oben), bottom: mm(unten), left: mm(25), right: mm(30), header: mm(12), footer: mm(10) } });

const grafik = async () => {
  const hoch = logo({ hochkant: true });
  const [, l] = hoch.match(/viewBox="0 0 100 (\d+)"/);
  const aus = async (svg, b, h) => sharp(Buffer.from(svg), { density: 300 }).resize(Math.round(b), Math.round(h), { fit: 'cover' }).png({ palette: true, quality: 95 }).toBuffer();
  const ein = (s, x, y, b, h, extra = '') => s.replace('<svg ', `<svg x="${x}" y="${y}" width="${b}" height="${h}" ${extra} `);
  // Titelseite Bericht: Profilschnitt randabfallend
  const titelBericht = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2100 2970"><rect width="2100" height="2970" fill="#fff"/><rect y="1380" width="2100" height="1590" fill="${farben.himmel}"/>${ein(profil({ bohrungen: false }), -1680, 1420, 4330, 1552, 'preserveAspectRatio="xMidYMax meet"')}</svg>`;
  // Titelseite Gutachten: ruhig, nur roter Fels
  const titelGutachten = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2100 2970"><rect width="2100" height="2970" fill="#fff"/>${ein(fels(2100, 740, 5.25), 0, 2230, 2100, 740).replace(/ width="2100" height="740"><rect/, '><rect')}</svg>`;
  return {
    hoch: await png(hoch, 260), verh: l / 100,
    quer: await png(logo(), 1800), querVerh: 100 / +logo().match(/viewBox="0 0 (\d+) /)[1],
    marke: await sharp({ create: { width: 60, height: 4, channels: 3, background: farben.schiefer } }).png().toBuffer(),
    titelBericht: await aus(titelBericht, 1654, 2339), titelGutachten: await aus(titelGutachten, 1654, 2339),
  };
};

// Nachbearbeitung: Eingabefelder, Ersatzschrift, Vorlagentyp -------------------
const BINDUNG = {
  titel: ['dc:title', '6C3C8BC8-F283-45AE-878A-BAB7291924A1', "xmlns:ns0='http://purl.org/dc/elements/1.1/' xmlns:ns1='http://schemas.openxmlformats.org/package/2006/metadata/core-properties'", '/ns1:coreProperties[1]/ns0:title[1]'],
  projekt: ['dc:subject', '6C3C8BC8-F283-45AE-878A-BAB7291924A1', "xmlns:ns0='http://purl.org/dc/elements/1.1/' xmlns:ns1='http://schemas.openxmlformats.org/package/2006/metadata/core-properties'", '/ns1:coreProperties[1]/ns0:subject[1]'],
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
async function speichern(name, sektionen, meta) {
  const doc = new D.Document({ creator: 'Steinwender & Partner', title: meta.titel, subject: meta.projekt, description: meta.beschreibung, styles, numbering, sections: sektionen });
  const z = await JSZip.loadAsync(await D.Packer.toBuffer(doc));
  let id = 41000;
  for (const teil of Object.keys(z.files).filter((f) => /^word\/(document|header\d+|footer\d+)\.xml$/.test(f))) {
    const x = await z.file(teil).async('string');
    z.file(teil, x.replace(/<w:r>(<w:rPr>(?:(?!<\/w:rPr>).)*<\/w:rPr>)?<w:t[^>]*>\{\{([^|]*)\|([^|]*)\|([^}]*)\}\}<\/w:t><\/w:r>/g, (_, rpr = '', alias, text, b) => {
      const q = BINDUNG[b];
      const bind = q ? `<w:dataBinding w:prefixMappings="${q[2]}" w:xpath="${q[3]}" w:storeItemID="{${q[1]}}"/>` : '';
      return `<w:sdt><w:sdtPr>${rpr}<w:alias w:val="${alias}"/><w:id w:val="${id++}"/>${q ? '' : '<w:showingPlcHdr/>'}${bind}<w:text/></w:sdtPr><w:sdtContent><w:r>${q ? rpr : rpr ? rpr.replace('<w:rPr>', '<w:rPr><w:rStyle w:val="Platzhalter"/>') : '<w:rPr><w:rStyle w:val="Platzhalter"/></w:rPr>'}<w:t xml:space="preserve">${text}</w:t></w:r></w:sdtContent></w:sdt>`;
    }));
  }
  for (const teil of Object.keys(z.files).filter((f) => /^word\/.*\.xml$/.test(f))) {
    const x = await z.file(teil).async('string');
    z.file(teil, x.replace(/<w:t( [^>]*)?>([^<\t]*)\t([^<]*)<\/w:t>/g, '<w:t>$2</w:t><w:tab/><w:t$1>$3</w:t>').replace(/<w:spacing (?![^>]*w:lineRule)([^>]*w:line="[^>]*?)\/>/g, '<w:spacing $1 w:lineRule="auto"/>'));
  }
  const schrift = (n, alt) => `<w:font w:name="${n}"><w:altName w:val="${alt}"/><w:charset w:val="00"/><w:family w:val="swiss"/><w:pitch w:val="variable"/></w:font>`;
  z.file('word/fontTable.xml', (await z.file('word/fontTable.xml').async('string')).replace(/\/>$/, `>${schrift(S, 'Arial')}</w:fonts>`));
  // Designschriften und Designfarben, damit Diagramme und Formen zur Marke passen
  z.file('word/theme/theme1.xml', thema(await z.file('word/theme/theme1.xml').async('string')));
  const typ = await z.file('[Content_Types].xml').async('string');
  z.file('[Content_Types].xml', typ.replace('wordprocessingml.document.main+xml', 'wordprocessingml.template.main+xml'));
  for (const f of Object.values(z.files)) if (f.dir) delete z.files[f.name];
  writeFileSync(ordner('vorlagen') + name + '.dotx', await z.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.template' }));
}
export async function word() {
  const g = await grafik();
  const seitenlogo = (h = 46) => bild(g.hoch, h / g.verh, h, 210 - 9 - h / g.verh, 12, 'Logo Steinwender & Partner');
  const falz = (y) => bild(g.marke, 4, 0.2, 4, y, 'Falzmarke');
  const erstkopf = (auffuellen) => new D.Header({ children: [P([seitenlogo(62), falz(105), falz(148.5), falz(210)], { style: 'Kopf' }), kopfTabelle(), P('', { style: 'Kopf', spacing: { after: mm(auffuellen) } })] });
  const folgekopf = (links) => new D.Header({ children: [stil('Kopf', [seitenlogo(46), ...links])] });
  const fuss = () => new D.Footer({ children: [fussTabelle(), P('', { style: 'Kopf', spacing: { line: 60, lineRule: D.LineRuleType.EXACT } })] });
  const folgefuss = () => new D.Footer({ children: [stil('Kopf', [T(firma.name), T('\t'), seite], { tabStops: [{ type: D.TabStopType.RIGHT, position: mm(BREITE) }] })] });

  const adresse = (info) => raster([88, 67], [[
    { inhalt: [P([T(`Steinwender & Partner, ${firma.buero.strasse}, ${firma.buero.plz} ${firma.buero.ort}`, { size: 14, color: GRAU })], { spacing: { after: 70, line: 240 } }), stil('Anschrift', feld('Firma')), stil('Anschrift', feld('Name', 'Titel Vorname Nachname')), stil('Anschrift', feld('Straße', 'Straße Nummer')), stil('Anschrift', feld('Ort', 'PLZ Ort'))] },
    { inhalt: [P('', { spacing: { after: 70, line: 170, lineRule: D.LineRuleType.EXACT } }), ...info.map(([a, b]) => stil('Angabe', [T(a + '\t', { color: GRAU }), T(b)], { tabStops: [{ type: D.TabStopType.LEFT, position: mm(26) }] }))] },
  ]]);
  const angaben = (zeichen) => [['Unser Zeichen', feld('Zeichen', zeichen)], ['Bearbeitung', feld('Bearbeitung', 'Vorname Nachname')], ['Telefon', feld('Telefon', '+43 1 000 00 00')], ['E-Mail', feld('E-Mail', 'name@example.at')], ['Datum', feld('Datum', 'Wien, TT.MM.JJJJ')]];
  const luft = (v) => P('', { spacing: { after: 0, before: 0, line: mm(v), lineRule: D.LineRuleType.EXACT } });
  const gruss = [P('Freundliche Grüße', { keepNext: true, spacing: { before: 300, after: 900 } }), P([T(feld('Unterschrift', 'Titel Vorname Nachname'), { bold: true })], { keepNext: true, spacing: { after: 0 } }), P(feld('Funktion')), ];
  const brief = (kinder, folge) => ({ properties: { titlePage: true, page: seitenmass(30, 32) }, headers: { first: erstkopf(12), default: folgekopf(folge) }, footers: { first: fuss(), default: folgefuss() }, children: kinder });

  await speichern('Brief', [brief([
    adresse(angaben('2027-001')), luft(13),
    stil('Betreff', feld('Betreff', 'Betreff in einer Zeile', 'titel')),
    P('Sehr geehrte Damen und Herren,'),
    P('dieser Mustertext zeigt Schriftgröße, Zeilenabstand und Satzbreite des neuen Briefpapiers. Die grauen Felder lassen sich anklicken und direkt überschreiben, das Anschriftenfeld passt in ein Fensterkuvert.'),
    P('Für Aufzählungen gibt es eine eigene Formatvorlage:'),
    ...punkte('Lage des Vorhabens und betroffene Grundstücke', 'gewünschter Zeitplan', 'vorhandene Unterlagen und Bescheide'),
    P('Ab der zweiten Seite erscheint ein verkürzter Kopf mit Betreff und Seitenzahl.'),
    ...gruss, stil('Angabe', [T('Beilagen: ', { bold: true }), feld('Beilagen', 'Beilagen anführen oder Zeile löschen')]),
  ], [T(feld('Betreff', 'Betreff in einer Zeile', 'titel'))])], { titel: 'Betreff in einer Zeile', projekt: '', beschreibung: 'Briefpapier und allgemeine Geschäftskorrespondenz' });

  const positionen = [['Projektvorbereitung und Abstimmung mit der Behörde', 16, 120], ['Begehung der Trasse und Beweissicherung', 40, 120], ['Laufende forstliche Bauaufsicht', 120, 110], ['Zwischenberichte und Fotodokumentation', 24, 110], ['Abschlussbericht und Übergabe', 20, 120]];
  const geld = (n) => n.toLocaleString('de-DE', { minimumFractionDigits: 2 });
  const netto = positionen.reduce((s, [, h, p]) => s + h * p, 0);
  await speichern('Angebot', [brief([
    adresse(angaben('Angebot 2027-001')), luft(13),
    stil('Betreff', feld('Betreff', 'Angebot: Forstliche Bauaufsicht für ein Musterprojekt', 'titel')),
    P('Sehr geehrte Damen und Herren,'),
    P('vielen Dank für Ihre Anfrage. Für die angeführten Leistungen legen wir Ihnen folgendes Angebot. Alle Inhalte sind Mustertexte.'),
    H(1, 'Ausgangslage'), P('Beschreiben Sie das Vorhaben, den Standort und den Anlass in zwei bis drei Sätzen. Nennen Sie die Unterlagen, auf denen das Angebot beruht.'),
    H(1, 'Zielsetzung'), P('Welches Ergebnis liegt am Ende vor und wofür wird es verwendet?'),
    H(1, 'Leistungsumfang'), P('Das Angebot umfasst folgende Leistungen:'), ...punkte('Projektvorbereitung und Abstimmung mit der Behörde', 'Beweissicherung vor Baubeginn', 'laufende Bauaufsicht mit Protokollen', 'Abschlussbericht und Übergabe der Flächen'),
    P('Nicht enthalten sind Laborkosten, Gebühren und Leistungen Dritter. Sie werden nach Aufwand verrechnet.'),
    H(1, 'Kostenkalkulation'),
    tabelle([77, 22, 26, 30], ['Leistung', 'Stunden', 'Satz in €', 'Betrag in €'], [...positionen.map(([t, h, p]) => [t, String(h), geld(p), geld(h * p)]), ['Summe netto', '', '', geld(netto)], ['20 % Umsatzsteuer', '', '', geld(netto * 0.2)], ['Gesamtbetrag', '', '', geld(netto * 1.2)]], { rechts: [1, 2, 3], summe: 3 }),
    beschriftung('Tabelle', 'Kosten, Musterwerte'),
    H(1, 'Projektteam'), P('Projektleitung und Stellvertretung mit Qualifikation und Aufgabe anführen.'),
    H(1, 'Termine und Gültigkeit'), P('Beginn nach schriftlicher Beauftragung. An dieses Angebot halten wir uns 60 Tage ab Ausstellungsdatum gebunden.'),
    ...gruss,
    P([T('Auftrag erteilt', { bold: true })], { keepNext: true, spacing: { before: 400, after: 700 } }),
    stil('Angabe', 'Ort, Datum\tUnterschrift und Stempel des Auftraggebers', { tabStops: [{ type: D.TabStopType.LEFT, position: mm(60) }], border: { top: { style: D.BorderStyle.SINGLE, size: 6, color: TEXT, space: 4 } } }),
  ], [T(feld('Betreff', 'Angebot: Forstliche Bauaufsicht für ein Musterprojekt', 'titel'))])], { titel: 'Angebot: Forstliche Bauaufsicht für ein Musterprojekt', projekt: '', beschreibung: 'Angebot mit Kostenkalkulation' });

  // Bericht und Gutachten
  const umschlag = (hinter, art, titel, unter, angabenListe) => ({
    properties: { page: { ...seitenmass(56, 20), margin: { ...seitenmass(56, 20).margin, right: mm(25) } } },
    headers: { default: new D.Header({ children: [P([bild(hinter, 210, 297, 0, 0, 'Umschlaggrafik', { zIndex: 1 }), bild(g.quer, 92, 92 * g.querVerh, 25, 24, 'Logo Steinwender & Partner')])] }) },
    footers: { default: new D.Footer({ children: [P('')] }) },
    children: [
      P([T(art, { size: 26, bold: true, color: ROT })], { spacing: { after: 80 } }),
      P(feld('Titel', titel, 'titel'), { heading: D.HeadingLevel.TITLE }),
      stil('Untertitel', feld('Projekt', unter, 'projekt')),
      ...angabenListe.map(([a, b]) => stil('Angabe', [T(a + '\t', { bold: true }), T(b)], { tabStops: [{ type: D.TabStopType.LEFT, position: mm(32) }] })),
    ],
  });
  const innen = (titel, kinder) => ({
    properties: { type: D.SectionType.NEXT_PAGE, page: seitenmass(32, 26) },
    headers: { default: folgekopf([T(feld('Titel', titel, 'titel'))]) },
    footers: { default: folgefuss() },
    children: kinder,
  });
  const verzeichnis = (eintraege) => [stil('OhneNummer', 'Inhalt'), new D.TableOfContents('Inhalt', { hyperlink: true, headingStyleRange: '1-3', cachedEntries: eintraege.map(([level, title, page]) => ({ level, title, page })) }), P('Rechtsklick in das Verzeichnis und „Felder aktualisieren“ wählen, sobald der Text steht. Diesen Hinweis danach löschen.', { style: 'Hinweis' })];
  const daten = (zeilen) => raster([45, 110], zeilen.map(([a, b]) => [[stil('Tabellentext', T(a, { bold: true }))], [stil('Tabellentext', b)]]), { borders: { ...keine, top: { style: D.BorderStyle.SINGLE, size: 6, color: TEXT }, bottom: { style: D.BorderStyle.SINGLE, size: 6, color: TEXT }, insideHorizontal: { style: D.BorderStyle.SINGLE, size: 4, color: 'B9C0C0' } } });
  const projektdaten = [['Auftraggeber', feld('Auftraggeber', 'Name und Anschrift')], ['Verfasst von', firma.name], ['Bearbeitung', feld('Bearbeitung', 'Titel Vorname Nachname')], ['Geschäftszahl', feld('Geschäftszahl', '2027-001')], ['Fassung', feld('Fassung', 'Version 1.0, TT.MM.JJJJ')]];
  const profilbild = await png(profil({ bohrungen: false }), 1800);

  const tb = 'Hydrogeologische Untersuchung Musterfeld';
  await speichern('Technischer-Bericht', [
    umschlag(g.titelBericht, 'Technischer Bericht', tb, 'Musterprojekt, Gemeinde Musterdorf', [['Auftraggeber', feld('Auftraggeber', 'Name des Auftraggebers')], ['Geschäftszahl', feld('Geschäftszahl', '2027-001')], ['Datum', feld('Datum', 'Wien, TT.MM.JJJJ')]]),
    innen(tb, [
      stil('OhneNummer', 'Projektdaten'), daten(projektdaten), luft(12), ...verzeichnis([[1, '1\tZusammenfassung', 3], [1, '2\tAuftrag und Grundlagen', 3], [2, '2.1\tAnlass', 3], [2, '2.2\tVerwendete Unterlagen', 3], [1, '3\tUntersuchungsergebnisse', 3], [2, '3.1\tUntergrund', 3], [2, '3.2\tMesswerte', 4], [3, '3.2.1\tBeurteilung', 4], [1, '4\tSchlussfolgerungen', 4]]),
      P('Zusammenfassung', { heading: D.HeadingLevel.HEADING_1, pageBreakBefore: true, numbering: { reference: 'kapitel', level: 0 } }),
      P('Die Zusammenfassung steht am Anfang und kommt mit einer halben Seite aus: Auftrag, wichtigste Ergebnisse, Empfehlung. Alle Inhalte in dieser Vorlage sind Mustertexte.'),
      stil('Hinweis', [T('Empfehlung: ', { bold: true }), 'Mit der Formatvorlage „S+P Hinweis“ heben Sie Aussagen hervor, die niemand übersehen soll.']),
      H(1, 'Auftrag und Grundlagen'), H(2, 'Anlass'), P('Wer hat wann womit beauftragt? Welche Frage soll der Bericht beantworten?'),
      H(2, 'Verwendete Unterlagen'), ...punkte('Geologische Karte, Blatt Musterdorf', 'Bohrprofile B1 bis B5', 'Pegelmessungen aus dem Vorjahr'),
      H(1, 'Untersuchungsergebnisse'), H(2, 'Untergrund'), P('Unter dem Schotter folgt eine dichte Tonschicht. Der gespannte Grundwasserleiter liegt darunter in den Sanden.'),
      new D.Paragraph({ keepNext: true, spacing: { before: 160, after: 0 }, children: [new D.ImageRun({ type: 'png', data: profilbild, transformation: { width: px(155), height: (px(155) * 688) / 1920 }, altText: { name: 'Profilschnitt', title: 'Profilschnitt', description: 'Schematischer Profilschnitt durch Gelände und Untergrund' } })] }),
      beschriftung('Abbildung', 'Schematischer Profilschnitt, nicht maßstäblich'),
      H(2, 'Messwerte'), P('Tabellen übernehmen Kopfzeile und Linien aus dieser Vorlage. Zahlen stehen rechtsbündig.'),
      tabelle([35, 40, 40, 40], ['Messstelle', 'Tiefe in m', 'Wasserstand in m', 'Leitfähigkeit in µS/cm'], [['B1', '18,5', '4,20', '612'], ['B2', '22,0', '4,85', '598'], ['B3', '19,0', '5,10', '640'], ['B4', '25,5', '5,35', '1.120'], ['B5', '21,0', '4,95', '655']], { rechts: [1, 2, 3] }),
      beschriftung('Tabelle', 'Stichtagsmessung, Musterwerte'),
      H(3, 'Beurteilung'), P('Die dritte Überschriftenebene eignet sich für kurze Unterpunkte. Mehr als drei Ebenen braucht ein Bericht selten.'),
      H(1, 'Schlussfolgerungen'), P('Was folgt aus den Ergebnissen, was ist noch offen und was empfehlen Sie als nächsten Schritt?'), luft(18), ...gruss.slice(1),
    ]),
  ], { titel: tb, projekt: 'Musterprojekt, Gemeinde Musterdorf', beschreibung: 'Vorlage für technische Berichte' });

  const gt = 'Gefährdungsabschätzung Altstandort';
  await speichern('Gutachten', [
    umschlag(g.titelGutachten, 'Gutachten', gt, 'Altstandort Musterstadt, Grundstück 000/0', [['Auftraggeber', feld('Auftraggeber', 'Name des Auftraggebers')], ['Geschäftszahl', feld('Geschäftszahl', '2027-001')], ['Datum', feld('Datum', 'Wien, TT.MM.JJJJ')], ['Ausfertigung', feld('Ausfertigung', '1 von 3')]]),
    innen(gt, [
      stil('OhneNummer', 'Projektdaten'), daten(projektdaten), luft(12), ...verzeichnis([[1, '1\tAuftrag und Fragestellung', 3], [1, '2\tUnterlagen und Ortsaugenschein', 3], [1, '3\tBefund', 3], [1, '4\tGutachten', 3], [1, '5\tBeantwortung der Fragen', 4]]),
      P('Auftrag und Fragestellung', { heading: D.HeadingLevel.HEADING_1, pageBreakBefore: true, numbering: { reference: 'kapitel', level: 0 } }),
      P('Auftraggeber, Datum des Auftrags und die konkreten Beweisfragen im Wortlaut. Alle Inhalte in dieser Vorlage sind Mustertexte.'), ...punkte('Liegt eine erhebliche Verunreinigung vor?', 'Geht davon eine Gefahr für das Grundwasser aus?', 'Welche Maßnahmen sind erforderlich?'),
      H(1, 'Unterlagen und Ortsaugenschein'), P('Verwendete Unterlagen mit Datum und Verfasser, Zeitpunkt und Teilnehmende der Begehung.'),
      H(1, 'Befund'), P('Nur Tatsachen: Was wurde vorgefunden, gemessen und erhoben? Noch keine Wertung.'),
      tabelle([35, 40, 40, 40], ['Probe', 'Tiefe in m', 'Messwert in mg/kg', 'Prüfwert in mg/kg'], [['P1', '0,5 bis 1,0', '85', '100'], ['P2', '1,0 bis 2,0', '240', '100'], ['P3', '2,0 bis 3,0', '35', '100']], { rechts: [1, 2, 3] }), beschriftung('Tabelle', 'Untersuchte Bodenproben, Musterwerte'),
      H(1, 'Gutachten'), P('Schlussfolgerungen aus dem Befund, nachvollziehbar begründet. Annahmen und Unsicherheiten offen anführen.'),
      H(1, 'Beantwortung der Fragen'), P('Jede Frage aus Kapitel 1 einzeln und eindeutig beantworten.', { keepNext: true }),
      stil('Hinweis', [T('Ergebnis: ', { bold: true }), 'Kernaussage des Gutachtens in einem Satz.'], { keepNext: true }), // Unterschrift steht nie allein auf einer Seite
      P(['Wien, am ', feld('Datum', 'TT.MM.JJJJ')], { keepNext: true, spacing: { before: 500, after: 1300 } }), ...gruss.slice(1),
    ]),
  ], { titel: gt, projekt: 'Altstandort Musterstadt, Grundstück 000/0', beschreibung: 'Vorlage für Gutachten' });
}
