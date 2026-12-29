// Gegenstück zur Live-Vorschau der Redaktion (Sveltia CMS, Protokollversion 1).
// Die Seite läuft im Vorschaufenster, bekommt bei jeder Eingabe die Werte des Eintrags und setzt sie ein.
//
// Markierungen in den Vorlagen:
//   data-cms-von="projekte/id"   Eintrag, zu dem alles darin gehört
//   data-cms="feld"              zeigt dieses Feld, data-cms-art legt die Darstellung fest
//   data-cms-liste="feld"        ein Kind je Listeneintrag, Felder darin sind relativ ("" ist der Eintrag selbst)
//   data-cms-wenn="feld feld"    nur sichtbar, wenn alle Felder gefüllt sind
//   data-cms-bild="feld"         ist oder enthält das Bild, data-cms-ersatz ist die Grafik ohne Foto
import { marked } from 'marked';
import { bereiche, type BereichId } from './marke';
import { schichtfarbe, tel, trennen, vollerName } from './text';

type Werte = Record<string, any>;
interface Nachricht { type: string; keyPath?: string; collection: string; file?: string; slug: string; isNew: boolean; data: Werte; assets: { url: string; file: Blob }[] }

const basis = import.meta.env.BASE_URL.replace(/\/$/, '');
const alle = (wurzel: ParentNode, auswahl: string) => [...wurzel.querySelectorAll<HTMLElement>(auswahl)];
const lies = (werte: any, pfad: string) => pfad.split('.').filter(Boolean).reduce((w, teil) => w?.[teil], werte);
const gefuellt = (wert: any) => (Array.isArray(wert) ? wert.length > 0 : !!wert);

const darstellung: Record<string, (el: HTMLElement, wert: any, daten: Werte) => void> = {
  tel: (el, wert) => { el.textContent = wert ?? ''; (el as HTMLAnchorElement).href = tel(wert ?? ''); },
  mail: (el, wert) => { el.textContent = wert ?? ''; (el as HTMLAnchorElement).href = `mailto:${wert}`; },
  person: (el, _, daten) => { el.textContent = vollerName({ ...daten, name: daten.name ?? '' }); },
  markdown: (el, wert) => { el.innerHTML = marked.parse(wert ?? '', { async: false }); },
  schicht: (el, wert) => { el.style.background = schichtfarbe[wert] ?? ''; },
  bereich: (el, wert: BereichId) => {
    if (!bereiche[wert]) return;
    el.querySelector<HTMLElement>('.farbpunkt')!.style.background = bereiche[wert].farbe;
    el.querySelector('a')!.textContent = trennen(bereiche[wert].kurz);
  },
};

// Fotos: neue Dateien schickt die Redaktion mit, bereits veröffentlichte zeigt die Seite ohnehin.
const neu = new Map<string, string>();
const original = new WeakMap<HTMLImageElement, { src: string; srcset: string }>();
const setzeBild = (halter: HTMLElement, wert: string | undefined, assets: Nachricht['assets']) => {
  const img = halter instanceof HTMLImageElement ? halter : halter.querySelector('img')!;
  if (!original.has(img)) original.set(img, { src: img.getAttribute('src')!, srcset: img.srcset });
  const datei = wert && assets.find((a) => a.url === wert)?.file;
  if (datei && !neu.has(wert)) neu.set(wert, URL.createObjectURL(datei));
  const alt = original.get(img)!;
  const ziel = datei ? { src: neu.get(wert!)!, srcset: '' } : wert ? alt : { src: basis + halter.dataset.cmsErsatz!.replace(basis, ''), srcset: '' };
  if (img.getAttribute('src') === ziel.src) return;
  img.srcset = ziel.srcset;
  img.src = ziel.src;
};

const fuelle = (wurzel: HTMLElement, m: Nachricht) => {
  const gehoert = (el: HTMLElement) => el.closest('[data-cms-von]') === wurzel;
  const pfad = (el: HTMLElement, feld: string) => [el.closest<HTMLElement>('[data-cms-pfad]')?.dataset.cmsPfad, feld].filter(Boolean).join('.');

  for (const liste of alle(wurzel, '[data-cms-liste]').filter(gehoert)) {
    const feld = liste.dataset.cmsListe!;
    const anzahl = m.data[feld]?.length ?? 0;
    while (liste.children.length > Math.max(anzahl, 1)) liste.lastElementChild!.remove(); // eines bleibt als Muster
    while (liste.children.length < anzahl) liste.append(liste.lastElementChild!.cloneNode(true));
    [...liste.children].forEach((kind, i) => ((kind as HTMLElement).dataset.cmsPfad = `${feld}.${i}`));
  }
  for (const el of alle(wurzel, '[data-cms]').filter(gehoert)) {
    const voll = pfad(el, el.dataset.cms!);
    el.dataset.cmsFeld = voll;
    const wert = lies(m.data, voll);
    const text = trennen(String(wert ?? ''));
    if (el.dataset.cmsArt) darstellung[el.dataset.cmsArt](el, wert, m.data);
    else if (el.textContent !== text) el.textContent = text;
  }
  for (const el of alle(wurzel, '[data-cms-wenn]').filter(gehoert)) el.hidden = !el.dataset.cmsWenn!.split(' ').every((f) => gefuellt(lies(m.data, f)));
  for (const el of alle(wurzel, '[data-cms-bild]').filter(gehoert)) {
    el.dataset.cmsFeld = el.dataset.cmsBild;
    setzeBild(el, m.data[el.dataset.cmsBild!], m.assets);
  }
  for (const el of alle(wurzel, '[data-cms-person]')) setzePerson(el, m.data[el.dataset.cmsPerson!]);
};

// Ansprechperson: Die Angaben stehen auf der Teamseite.
const hole = async (adresse: string) => new DOMParser().parseFromString(await (await fetch(adresse)).text(), 'text/html');
let teamseite: Promise<Document> | undefined;
const setzePerson = async (halter: HTMLElement, id: string | undefined) => {
  halter.hidden = !id;
  const karte = halter.querySelector<HTMLElement>('[data-cms-von]')!;
  if (!id || karte.dataset.cmsVon === `team/${id}`) return;
  teamseite ??= hole(`${basis}/team/`);
  const person = (await teamseite).querySelector<HTMLElement>(`[data-cms-von="team/${id}"]`);
  if (!person) return;
  karte.dataset.cmsVon = `team/${id}`;
  for (const teil of ['.bild', '.text']) karte.querySelector(teil)!.innerHTML = person.querySelector(teil)!.innerHTML;
  karte.querySelector('.mehr')?.remove();
};

// Eine neue Person hat noch keinen Platz auf der Teamseite und bekommt eine Kopie.
const legeAn = (von: string, gruppe: string) => {
  const muster = alle(document, `${gruppe === 'geschaeftsfuehrung' ? '.leitung >' : '.raster >'} [data-cms-von^="team/"]`).at(-1);
  if (!muster) return [];
  const kopie = muster.cloneNode(true) as HTMLElement;
  kopie.dataset.cmsVon = von;
  kopie.querySelector('.mehr')?.addEventListener('click', () => kopie.querySelector('dialog')!.showModal());
  muster.after(kopie);
  return [kopie];
};

// Ein neues Projekt hat noch keine Seite, geladen ist die Fehlerseite. Sie wird durch eine vorhandene Projektseite ersetzt.
const baueProjektseite = async (von: string) => {
  const muster = (await hole(`${basis}/referenzen/`)).querySelector('[data-cms-von^="projekte/"] a')!.getAttribute('href')!;
  const seite = await hole(muster);
  for (const el of seite.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"], style'))
    if (el.localName === 'style' || !document.querySelector(`link[href="${el.getAttribute('href')}"]`)) document.head.append(document.importNode(el, true));
  const inhalt = document.importNode(seite.getElementById('inhalt')!, true);
  inhalt.dataset.cmsVon = von;
  inhalt.querySelector('.weiter')?.remove();
  document.getElementById('inhalt')!.replaceWith(inhalt);
};

let bau: Promise<void> | undefined;
let letzte: Nachricht;
let aktiv: HTMLElement | undefined;
const zeige = (m: Nachricht) => {
  letzte = m;
  const von = `${m.collection}/${m.isNew ? 'neu' : (m.file ?? m.slug)}`;
  let wurzeln = alle(document, `[data-cms-von="${CSS.escape(von)}"]`);
  if (!wurzeln.length && m.collection === 'team') wurzeln = legeAn(von, m.data.gruppe);
  if (!wurzeln.length && m.collection === 'projekte') {
    bau ??= baueProjektseite(von).then(() => zeige(letzte));
    return;
  }
  for (const w of wurzeln) fuelle(w, m);
  if (!aktiv && wurzeln[0] && wurzeln[0].id !== 'inhalt') wurzeln[0].scrollIntoView({ block: 'center' });
  aktiv = wurzeln[0];
};

const zeigeFeld = (feld: string) => {
  const treffer = alle(aktiv ?? document, '[data-cms-feld]').filter((el) => feld === el.dataset.cmsFeld || feld.startsWith(el.dataset.cmsFeld + '.') || el.dataset.cmsFeld!.startsWith(feld + '.'));
  const el = treffer.find((e) => !e.closest('dialog')) ?? treffer[0];
  if (!el) return;
  const dialog = el.closest('dialog');
  for (const d of document.querySelectorAll('dialog[open]')) if (d !== dialog && d.id !== 'navigation') (d as HTMLDialogElement).close();
  if (dialog && !dialog.open) dialog.showModal();
  el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  el.animate([{ outlineColor: 'var(--steinrot)' }, { outlineColor: 'transparent' }], { duration: 1400 });
};

const kanal = new MessageChannel();
const cms = kanal.port1;
cms.onmessage = ({ data }: MessageEvent<Nachricht>) => {
  if (data.type === 'sveltia-cms:ping') cms.postMessage({ type: 'sveltia-cms:pong' });
  else if (data.type === 'sveltia-cms:entry') zeige(data);
  else if (data.type === 'sveltia-cms:scroll-to' && data.keyPath) zeigeFeld(data.keyPath);
};

// Klick auf einen Text springt in der Redaktion zum passenden Feld. Links führen in der Vorschau nirgendwohin.
addEventListener('click', (e) => {
  const ziel = e.target as HTMLElement;
  if (ziel.closest('a, [type="submit"]') && !ziel.closest('form[method="dialog"]')) e.preventDefault();
  const el = ziel.closest<HTMLElement>('[data-cms-feld]');
  if (el && aktiv?.contains(el)) cms.postMessage({ type: 'sveltia-cms:focus', keyPath: el.dataset.cmsFeld });
}, true);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) cms.postMessage({ type: 'sveltia-cms:escape' }); });

const stil = document.createElement('style');
stil.textContent = '[data-cms-feld]{cursor:pointer;outline:2px solid transparent;outline-offset:6px;border-radius:4px;transition:outline-color .15s}[data-cms-feld]:hover{outline-color:var(--steinrot)}.auf{animation:none!important}html{scroll-behavior:auto!important}';
document.head.append(stil);

parent.postMessage({ type: 'sveltia-cms:ready', version: 1 }, '*', [kanal.port2]);
