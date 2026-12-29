import { getCollection, getEntry } from 'astro:content';
export { tel, trennen, vollerName } from './text';

const nachReihenfolge = <T extends { data: { reihenfolge: number } }>(a: T, b: T) => a.data.reihenfolge - b.data.reihenfolge;

export const leistungen = async () => (await getCollection('leistungen')).sort(nachReihenfolge);
export const projekte = async () => (await getCollection('projekte')).sort(nachReihenfolge);
export const team = async () => (await getCollection('team')).sort(nachReihenfolge);
export const firma = async () => (await getEntry('firma', 'firma'))!.data;
