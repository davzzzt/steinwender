// E-Mail-Signaturen, Visitenkarten (Druck-PDF) und CD-Leitfaden (PDF).
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';
import { farben, bereiche, diagramm, cmyk, rgb } from '../../marke/farben.mjs';
import { logo, kuerzel, zeichen, flaeche } from '../../marke/logo.mjs';
import { profil, zone } from '../../marke/profil.mjs';
import { karte } from '../../marke/karte.mjs';
import { portrait } from '../../marke/portrait.mjs';
import { png } from './logos.mjs';
import { firma, team, leistungen, voll, web, wurzel, ziel, ordner } from './daten.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tel = (t) => t.replace(/[^+\d]/g, '');
const uri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
// Große Illustrationen gehen gerastert ins PDF, das hält die Dateien klein.
const scharf = async (svg, breiteMm, dpi = 300) => `data:image/png;base64,${(await png(svg, Math.round((breiteMm / 25.4) * dpi))).toString('base64')}`;
const schriften = [[400, 'normal', '400Regular'], [600, 'normal', '600SemiBold'], [700, 'normal', '700Bold']]
  .map(([g, s, n]) => `@font-face{font-family:"Hanken Grotesk";font-weight:${g};font-style:${s};src:url(data:font/ttf;base64,${readFileSync(`${wurzel}node_modules/@expo-google-fonts/hanken-grotesk/${n}/HankenGrotesk_${n}.ttf`).toString('base64')})}`)
  .join('');
const grund = `${schriften}*{box-sizing:border-box;margin:0;padding:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:"Hanken Grotesk";color:${farben.basalt};font-kerning:normal}img,svg{display:block}`;

// E-Mail-Signaturen -----------------------------------------------------------
// Tabellen und Inline-Stile, weil Outlook mit der Word-Darstellung arbeitet. Arial, weil Empfänger die Hausschrift nicht haben.
const marke = { h: 44, b: Math.round((44 * +kuerzel().match(/viewBox="0 0 (\d+) /)[1]) / 100) };
const signaturHtml = (p, bild) => {
  const s = `font-family:Arial,Helvetica,sans-serif;font-size:10pt;line-height:15pt;color:${farben.basalt};`;
  const a = `color:${farben.basalt};text-decoration:none;`;
  return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
<tr><td valign="top" style="padding:3px 20px 0 0;"><a href="${firma.domain}/"><img src="${bild}" width="${marke.b}" height="${marke.h}" alt="Steinwender &amp; Partner" style="display:block;border:0;"></a></td>
<td valign="top" style="${s}"><strong style="font-size:12pt;">${esc(voll(p))}</strong><br>${esc(p.funktion)}<br><br><a href="tel:${tel(p.telefon)}" style="${a}">${p.telefon}</a><br><a href="mailto:${p.email}" style="${a}">${p.email}</a><br><a href="${firma.domain}/" style="${a}">${web}</a></td></tr>
<tr><td colspan="2" style="${s}padding:16px 0 0 0;font-size:8pt;line-height:12pt;color:${farben.schiefer};">${esc(firma.name)}, ${esc(firma.zusatz)}<br>Büro: ${firma.buero.strasse}, ${firma.buero.plz} ${firma.buero.ort}<br>Sitz: ${firma.sitz.strasse}, ${firma.sitz.plz} ${firma.sitz.ort}<br>${firma.firmenbuch}, ${firma.gericht}, UID ${firma.uid}</td></tr>
</table>`;
};
async function signaturen() {
  const l = await sharp(await png(kuerzel(), marke.b * 3)).resize(marke.b * 3, marke.h * 3, { fit: 'fill' }).png().toBuffer();
  const o = ordner('e-mail-signaturen');
  for (const p of team) {
    mkdirSync(`${o}${p.id}-Dateien`, { recursive: true });
    writeFileSync(`${o}${p.id}-Dateien/logo.png`, l);
    writeFileSync(`${o}${p.id}.htm`, `<!DOCTYPE html>\n<html lang="de"><head><meta charset="utf-8"><title>Signatur ${esc(voll(p))}</title></head><body>\n${signaturHtml(p, `${p.id}-Dateien/logo.png`)}\n</body></html>\n`);
    writeFileSync(`${o}${p.id}.txt`, ['\uFEFF' + voll(p), p.funktion, '', p.telefon, p.email, web, '', `${firma.name}, ${firma.zusatz}`, `Büro: ${firma.buero.strasse}, ${firma.buero.plz} ${firma.buero.ort}`, `Sitz: ${firma.sitz.strasse}, ${firma.sitz.plz} ${firma.sitz.ort}`, `${firma.firmenbuch}, ${firma.gericht}, UID ${firma.uid}`, ''].join('\r\n'));
  }
}

// Visitenkarten: 85 x 55 mm, 3 mm Anschnitt -----------------------------------
const kartenStil = `
.karte{position:relative;width:91mm;height:61mm;overflow:hidden;background:#fff}
.karte .kurz{position:absolute;right:9mm;top:9mm;width:21mm}
.karte .wer{position:absolute;left:9mm;top:9mm;width:49mm}
.karte .wer b{display:block;font-size:13.5pt;line-height:14.5pt;font-weight:600;letter-spacing:-.025em;margin-top:-.7mm}
.karte .wer span{display:block;font-size:8pt;line-height:10.5pt;margin-top:1.4mm}
.karte .wie{position:absolute;left:9mm;right:9mm;bottom:9mm;display:grid;grid-template-columns:1fr auto;gap:3mm;align-items:end;white-space:nowrap;font-size:7pt;line-height:10pt;margin-bottom:-.8mm}
.karte .wie b{font-weight:600}
.karte.rueck img{position:absolute;inset:0;width:100%;height:100%}`;
const vorne = (p) => `<div class="karte"><img class="kurz" src="${uri(kuerzel())}">
<div class="wer"><b>${esc(voll(p))}</b><span>${esc(p.funktion)}</span></div>
<div class="wie"><div>${p.telefon}<br>${p.email}<br>${web}</div><div><b>${esc(firma.name).replace(' &amp;', '<br>&amp;')}</b><br>${firma.buero.strasse}<br>${firma.buero.plz} ${firma.buero.ort}</div></div></div>`;
// Rückseite: Steinrot, Kürzel über die ganze Breite, Logo in der Mitte
const hinten = `<div class="karte rueck" style="background:${farben.steinrot}"><img src="${uri(flaeche(910, 610, { anschnitt: 30, mittig: true }))}"><img class="name" style="inset:0;margin:auto;width:52mm;height:auto" src="${uri(logo({ feld: farben.weiss, innen: farben.steinrot, partner: farben.weiss }))}"></div>`;
const inMm = (v) => (v * 72) / 25.4;
async function visitenkarten(seite) {
  const o = ordner('visitenkarten');
  for (const p of team) {
    await seite.setContent(`<style>${grund}${kartenStil}@page{size:91mm 61mm;margin:0}.karte{break-after:page}.karte:last-child{break-after:auto}</style>${vorne(p)}${hinten}`);
    await seite.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
    const zuLang = await seite.evaluate(() => [...document.querySelectorAll('.wer *, .wie, .wie div')].some((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display === 'block'));
    if (zuLang) throw new Error(`Visitenkarte ${p.name}: Text läuft über`);
    const d = await PDFDocument.load(await seite.pdf({ width: '91mm', height: '61mm', printBackground: true, preferCSSPageSize: true }));
    if (d.getPageCount() !== 2) throw new Error(`Visitenkarte ${p.name}: ${d.getPageCount()} Seiten statt 2`);
    for (const s of d.getPages()) {
      const { width, height } = s.getSize();
      s.setBleedBox(0, 0, width, height);
      s.setTrimBox(inMm(3), inMm(3), inMm(85), inMm(55));
    }
    d.setTitle(`Visitenkarte ${voll(p)}`);
    d.setCreator('Steinwender & Partner');
    writeFileSync(`${o}${p.id}.pdf`, await d.save());
  }
}

// CD-Leitfaden: A4 quer -------------------------------------------------------
const vorschau = (n) => {
  const f = `${ziel}leitfaden/vorschau/${n}.png`;
  if (!existsSync(f)) throw new Error(`${f} fehlt. Zuerst „npm run cd -- vorschau“ ausführen (benötigt LibreOffice).`);
  return `data:image/png;base64,${readFileSync(f).toString('base64')}`;
};
const leitfadenStil = `
@page{size:297mm 210mm;margin:0}
.s{position:relative;width:297mm;height:210mm;overflow:hidden;break-after:page;padding:16mm 18mm;font-size:11pt;line-height:15.5pt;background:#fff}
.s:last-child{break-after:auto}
.s h2{font-size:34pt;line-height:36pt;margin-bottom:4mm;font-weight:600;letter-spacing:-.03em}
.s>p{max-width:170mm}
.s h3{font-weight:600;font-size:12pt;line-height:15pt;margin-bottom:1mm}
.f{position:absolute;left:18mm;right:18mm;bottom:9mm;display:flex;justify-content:space-between;align-items:center;font-size:8.5pt;line-height:11pt}
.f img{height:6mm}
.g{display:grid;gap:7mm;margin-top:9mm}.g>*{min-width:0}
.klein{font-size:9.5pt;line-height:13pt}
.feld{display:grid;place-items:center;background:${farben.kalk};height:52mm;border-radius:4mm}
.tab{border-collapse:collapse;width:100%;font-size:9.5pt;line-height:13pt}.tab td,.tab th{text-align:left;padding:1.8mm 3mm 1.8mm 0;border-bottom:.25mm solid #B9C0C0;vertical-align:top}.tab th{font-weight:700}
.v{width:100%;outline:.25mm solid #D3D8D8;border-radius:1mm}
.r{width:100%;border-radius:4mm;object-fit:cover}`;
async function leitfadenHtml() {
  const schnitt = await scharf(profil({ bohrungen: false }), 297);
  const flaechen = Object.fromEntries(await Promise.all(leistungen.map(async (l) => [l.id, await scharf(zone(l.id, { breite: 493, hoehe: 250, oben: 185 }), 82)])));
  const elemente = await Promise.all([[karte('leitfaden', ['montangeologie', 'land-forstwirtschaft'], { breite: 900, hoehe: 640 }), '<b>Karte.</b> Vertritt ein Projekt, solange es kein Foto gibt.'], [portrait('Muster', 'angewandte-oekologie', 2), '<b>Platzhalterporträt.</b> Vertritt eine Person bis zum Fototermin.'], [flaeche(900, 640), '<b>Rote Fläche.</b> Mit großem Kürzel Ton in Ton, für Kapitel, Umschläge und Kartenrückseiten.'], [zone('montangeologie', { breite: 420, hoehe: 299, oben: 120 }), '<b>Ausschnitt.</b> Ein Fachbereich aus dem Profilschnitt. Bilder haben runde Ecken.']].map(async ([g, t]) => [await scharf(g, 60), t]));
  const kartenBeispiel = [vorne(team[2]), hinten];
  let nr = 1;
  const s = (titel, inhalt) => `<section class="s"><h2>${titel}</h2>${inhalt}<div class="f"><span>CD-Leitfaden, Entwurf&emsp;${++nr}</span><img src="${uri(kuerzel())}"></div></section>`;
  const logos = (svg, text, bg = farben.kalk, breite = 50) => `<div><div class="feld" style="background:${bg}"><img src="${uri(svg)}" style="width:${breite}mm"></div><p class="klein" style="margin-top:2mm">${text}</p></div>`;
  const wert = (f) => `<span class="klein">${f.toUpperCase()}<br>RGB ${rgb(f).join(' ')}<br>CMYK ${cmyk(f).join(' ')}</span>`;
  const [, lb] = logo().match(/viewBox="0 0 (\d+) /);
  return `<style>${grund}${leitfadenStil}${kartenStil}</style>
<section class="s" style="background:${farben.himmel}"><img src="${uri(logo())}" style="width:84mm"><h1 style="font-size:64pt;line-height:64pt;font-weight:600;letter-spacing:-.04em;margin-top:14mm">CD-Leitfaden</h1><p style="font-size:15pt;line-height:20pt;margin-top:3mm">Logo, Farben, Schrift und Gestaltungselemente auf einen Blick. Entwurf.</p><img src="${schnitt}" style="position:absolute;left:0;bottom:-6mm;width:297mm"></section>
${s('Logo', `<p>Das rote Namensfeld bleibt, jetzt als ruhige, einfarbige Fläche. Dazu kommt das Kürzel S&amp;P mit großen Initialen. Es ersetzt die gedrehte Fassung am Seitenrand.</p>
<div class="g" style="grid-template-columns:repeat(4,1fr);gap:6mm">${logos(logo(), '<b>Logo.</b> Website, Titelseiten, Erstkontakt. Datei logo-farbe')}${logos(kuerzel(), '<b>Kürzel.</b> Briefpapier, Visitenkarte, E-Mail, Folien. Datei kuerzel-farbe', farben.kalk, 38)}${logos(logo({ feld: farben.weiss, innen: farben.steinrot, partner: farben.weiss }), '<b>Auf Rot.</b> Nur auf Steinrot. Dateien logo-auf-rot und kuerzel-auf-rot', farben.steinrot)}${logos(logo({ partner: farben.weiss }), '<b>Auf Dunkel.</b> Nur auf Basalt. Datei logo-auf-dunkel', farben.basalt)}</div>
<div class="g" style="grid-template-columns:1fr 1fr 1fr 1fr;gap:6mm;margin-top:9mm">
<div><h3>Schutzraum</h3><div style="display:inline-block;padding:6mm;outline:.25mm dashed ${farben.schiefer};margin-top:1mm"><img src="${uri(logo())}" style="width:${(6 * lb) / 100}mm;height:6mm"></div><p class="klein" style="margin-top:2mm">Rundum bleibt die Höhe des roten Feldes frei.</p></div>
<div><h3>Mindestgröße</h3><div style="display:flex;gap:6mm;align-items:center;height:18mm"><img src="${uri(logo())}" style="width:28mm"><img src="${uri(kuerzel())}" style="width:10mm"><img src="${uri(zeichen())}" style="width:6mm"></div><p class="klein">Logo 28 mm, Kürzel 10 mm. Das quadratische Zeichen ist für Profilbilder und Browser-Tabs.</p></div>
<div><h3>Einfarbig</h3><div style="display:flex;gap:6mm;align-items:center;height:18mm"><img src="${uri(logo({ feld: '#000', partner: '#000' }))}" style="width:36mm"><img src="${uri(kuerzel({ feld: '#000' }))}" style="width:13mm"></div><p class="klein">Für Stempel, Gravur und Schwarz-Weiß-Druck.</p></div>
<div><h3>Bitte nicht</h3><p class="klein" style="margin-top:3mm">Farben ändern, verzerren, drehen, Schatten oder Rahmen ergänzen, auf unruhige Bilder setzen oder den Namen in einer anderen Schrift nachbauen.</p></div></div>`)}
${s('Hausfarben', `<p>Steinrot gehört der Marke: Logo, Kürzel, Links, Schaltflächen und einzelne ganze Flächen. Rundherum bleibt viel Weiß, Titelflächen sind himmelblau.</p>
<div class="g" style="grid-template-columns:2.2fr 1fr 1fr 1fr 1fr 1fr;gap:4mm">${[['Steinrot', farben.steinrot, 'Marke'], ['Tiefrot', farben.steinrotTief, 'Schichten im Fels'], ['Basalt', farben.basalt, 'Text'], ['Schiefer', farben.schiefer, 'Nebentext'], ['Himmel', farben.himmel, 'Titelflächen'], ['Kalk', farben.kalk, 'Hinweisfelder']].map(([n, f, z]) => `<div><div style="background:${f};height:50mm;border-radius:4mm"></div><h3 style="margin-top:2mm">${n}</h3><p class="klein" style="margin-bottom:1.5mm">${z}</p>${wert(f)}</div>`).join('')}</div>
<h3 style="margin-top:8mm">Diagrammfarben, immer in dieser Reihenfolge</h3><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4mm;margin-top:2mm">${diagramm.map((f, i) => `<div><div style="background:${f};height:10mm;border-radius:2mm"></div><span class="klein">${i + 1}: ${f.toUpperCase()}</span></div>`).join('')}</div>
<p class="klein" style="margin-top:4mm;max-width:none">Die CMYK-Werte sind aus RGB umgerechnet. Stimmen Sie sie vor dem ersten Druck mit der Druckerei ab, am besten zusammen mit einem Pantone-Ton für Steinrot. In Word und PowerPoint sind die Diagrammfarben voreingestellt.</p>`)}
${s('Fachbereiche', `<p>Jeder Fachbereich hat eine feste Farbe und einen eigenen Ausschnitt aus dem Profilschnitt. Der Name steht immer dabei, denn die Farbe allein reicht im Schwarz-Weiß-Druck nicht. Rot kommt als Fachbereichsfarbe nicht vor.</p>
<div class="g" style="grid-template-columns:repeat(3,1fr);gap:5mm 8mm;margin-top:6mm">${leistungen.map((l) => { const b = bereiche[l.id]; return `<div><img class="r" src="${flaechen[l.id]}" style="height:41mm"><div style="display:flex;gap:3mm;margin-top:2.5mm"><span style="flex:none;width:9mm;height:9mm;border-radius:50%;background:${b.farbe}"></span><div><h3 style="margin:0">${l.titel}</h3><p class="klein">${b.farbe.toUpperCase()}, CMYK ${cmyk(b.farbe).join(' ')}</p></div></div></div>`; }).join('')}</div><p class="klein" style="margin-top:4mm;max-width:none">Text auf diesen Farben steht immer in Basalt.</p>`)}
${s('Schrift', `<div style="display:grid;grid-template-columns:1.15fr 1fr;gap:14mm"><div><p style="font-size:58pt;line-height:58pt;font-weight:600;letter-spacing:-.04em">Hanken Grotesk</p><p style="font-size:17pt;line-height:24pt;margin-top:5mm">ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ<br>abcdefghijklmnopqrstuvwxyzäöüß<br>0123456789 € % § µ ² ³ °</p><p style="margin-top:6mm">Eine Schrift für alles: gut lesbar in langen Berichten, mit klaren Ziffern für Tabellen. Sie ist frei lizenziert und darf auf jedem Arbeitsplatz installiert werden. Die Dateien liegen im Ordner „schriften“.</p><p style="margin-top:3mm">Ersatz ist Arial: in E-Mails und auf Rechnern ohne Hausschrift. Dokumente für Externe am besten als PDF weitergeben.</p></div>
<table class="tab"><tr><th>Einsatz</th><th>Schnitt</th><th>Größe</th></tr><tr><td>Titel Bericht</td><td>Bold</td><td>36 pt</td></tr><tr><td>Überschrift 1</td><td>Bold</td><td>20 pt</td></tr><tr><td>Überschrift 2</td><td>Bold</td><td>13 pt</td></tr><tr><td>Überschrift 3</td><td>Bold</td><td>11 pt</td></tr><tr><td>Fließtext Word</td><td>Regular</td><td>11 pt, Zeilenabstand 1,2</td></tr><tr><td>Tabelle</td><td>Regular</td><td>10 pt</td></tr><tr><td>Beschriftung</td><td>Regular, Schiefer</td><td>9 pt</td></tr><tr><td>Folientitel</td><td>Bold</td><td>32 pt</td></tr><tr><td>Folientext</td><td>Regular</td><td>18 bis 20 pt</td></tr></table></div>
<p style="margin-top:9mm;max-width:none"><b>Ausrichtung:</b> Text steht linksbündig, Zahlen in Tabellen rechtsbündig. Hervorgehoben wird mit Bold, nicht mit Unterstreichung oder Versalien.</p>`)}
${s('Gestaltungselemente', `<p>Flächige Illustrationen ohne Konturen, viel Weißraum und eine kräftige rote Fläche tragen das Erscheinungsbild.</p>
<div class="g" style="grid-template-columns:1fr"><div><img class="r" src="${schnitt}" style="height:66mm;object-position:50% 0;background:${farben.himmel}"><p class="klein" style="margin-top:2mm;max-width:none"><b>Profilschnitt.</b> Zeigt alle sechs Fachbereiche in einem Bild. Für Titelseiten und Startseite. Ausschnitte sind erlaubt, Verzerren nicht.</p></div></div>
<div class="g" style="grid-template-columns:repeat(4,1fr);margin-top:5mm">${elemente.map(([g, t]) => `<div><img src="${g}" class="r" style="height:40mm;${t.includes('porträt') ? 'width:33mm' : ''}"><p class="klein" style="margin-top:2mm">${t}</p></div>`).join('')}</div>`)}
${s('Word-Vorlagen', `<p>Vier Vorlagen mit denselben Formatvorlagen. Graue Felder anklicken und überschreiben. Der Titel erscheint automatisch in der Kopfzeile.</p>
<div class="g" style="grid-template-columns:repeat(4,1fr)">${[['Brief', 'Briefpapier und Korrespondenz, passend für Fensterkuverts'], ['Angebot', 'Mit Kostentabelle und Auftragsbestätigung'], ['Technischer-Bericht', 'Titelseite mit Profilschnitt, Verzeichnis, Tabellen, Abbildungen'], ['Gutachten', 'Titelseite in Steinrot, Aufbau mit Befund und Gutachten']].map(([n, t]) => `<div><img class="v" src="${vorschau(n)}"><h3 style="margin-top:2mm">${n.replace('-', ' ')}</h3><p class="klein">${t}</p></div>`).join('')}</div>`)}
${s('Präsentation, Visitenkarte, E-Mail', `<div class="g" style="grid-template-columns:repeat(4,1fr);margin-top:4mm;gap:5mm">${[1, 2, 5, 6].map((n) => `<img class="v" src="${vorschau(`Folie-${n}`)}">`).join('')}</div><p class="klein" style="margin-top:2mm;max-width:none"><b>PowerPoint.</b> Acht Layouts: Titelfolie, Kapitel, Titel und Text, Text und Bild, Vergleich, Diagramm und Kommentar, Nur Titel, Abschluss.</p>
<div style="display:grid;grid-template-columns:85mm 85mm 1fr;gap:9mm;margin-top:7mm;align-items:start">${kartenBeispiel.map((k, i) => `<div><div style="width:85mm;height:55mm;overflow:hidden;outline:.25mm solid #B9C0C0"><div style="margin:-3mm">${k}</div></div><p class="klein" style="margin-top:2mm">${i ? 'Rückseite: Kürzel über die ganze Breite, Logo in der Mitte, für alle gleich.' : '<b>Visitenkarte.</b> 85 × 55 mm, Abbildung in Originalgröße.'}</p></div>`).join('')}<div style="zoom:.78">${signaturHtml(team[2], uri(kuerzel()))}<p class="klein" style="margin-top:4mm;font-size:12pt;line-height:16pt"><b>E-Mail-Signatur.</b> Mit Firmenbuchnummer, Sitz und UID.</p></div></div>`)}`;
}
async function leitfaden(seite) {
  await seite.setContent(await leitfadenHtml());
  await seite.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  // Kein Inhalt darf in die Fußzeile oder aus der Seite laufen
  const eng = await seite.evaluate(() => [...document.querySelectorAll('.s')].slice(1).flatMap((s) => {
    const r = s.getBoundingClientRect(), f = s.querySelector('.f').getBoundingClientRect();
    return [...s.querySelectorAll(':scope > *:not(.f), :scope > * > *')].filter((e) => !e.closest('.f') && (e.getBoundingClientRect().bottom > f.top - 4 || e.getBoundingClientRect().right > r.right - 40)).map((e) => `${s.querySelector('h2').textContent}: ${e.tagName} ${Math.round(e.getBoundingClientRect().bottom - f.top)}px`);
  }));
  if (eng.length) console.warn('Leitfaden zu eng:\n  ' + eng.join('\n  '));
  const d = await PDFDocument.load(await seite.pdf({ width: '297mm', height: '210mm', printBackground: true, preferCSSPageSize: true }));
  d.setTitle('CD-Leitfaden Steinwender & Partner');
  d.setLanguage('de-AT');
  writeFileSync(ordner('leitfaden') + 'CD-Leitfaden.pdf', await d.save());
  if (d.getPageCount() !== 8) throw new Error(`Leitfaden hat ${d.getPageCount()} Seiten statt 8`);
}

export async function druck() {
  const browser = await chromium.launch();
  const [a, b] = await Promise.all([browser.newPage(), browser.newPage()]);
  try { await Promise.all([signaturen(), visitenkarten(a), leitfaden(b)]); } finally { await browser.close(); }
}
