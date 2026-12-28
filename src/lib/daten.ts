import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

const nachReihenfolge = <T extends { data: { reihenfolge: number } }>(a: T, b: T) => a.data.reihenfolge - b.data.reihenfolge;

export const leistungen = async () => (await getCollection('leistungen')).sort(nachReihenfolge);
export const projekte = async () => (await getCollection('projekte')).sort(nachReihenfolge);
export const team = async () => (await getCollection('team')).sort(nachReihenfolge);
export const firma = async () => (await getEntry('firma', 'firma'))!.data;

export const vollerName = (p: CollectionEntry<'team'>['data']) =>
  [p.titelVor, p.name].filter(Boolean).join(' ') + (p.titelNach ? `, ${p.titelNach}` : '');
export const tel = (t: string) => 'tel:' + t.replace(/[^+\d]/g, '');

// Lange Fachwörter an der richtigen Fuge trennen, auch ohne Wörterbuch im Browser.
export const trennen = (t: string) =>
  t
    .replaceAll('Umweltverträglichkeit', 'Umwelt\u00ADverträglich\u00ADkeit')
    .replaceAll('keitsstudie', 'keits\u00ADstudie')
    .replaceAll('keitserklärung', 'keits\u00ADerklärung')
    .replaceAll('bodenkundliche', 'boden\u00ADkundliche')
    .replaceAll('Grundwassermodell', 'Grundwasser\u00ADmodell')
    .replaceAll('Waldwirtschaftsplan', 'Wald\u00ADwirtschafts\u00ADplan')
    .replaceAll('Schottergrube', 'Schotter\u00ADgrube')
    .replaceAll('Kalksteinbruch', 'Kalkstein\u00ADbruch');
