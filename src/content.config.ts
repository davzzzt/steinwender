import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { bereiche, type BereichId } from './lib/marke';

const bereichIds = Object.keys(bereiche) as [BereichId, ...BereichId[]];
const md = (ordner: string) => glob({ pattern: '*.md', base: `./src/inhalte/${ordner}` });
const seite = (name: string) => glob({ pattern: `${name}.json`, base: './src/inhalte' });
const schicht = z.enum(['schotter', 'ton', 'sand', 'kalkstein', 'fels']);
const anschrift = z.object({ strasse: z.string(), plz: z.string(), ort: z.string() });

export const collections = {
  leistungen: defineCollection({
    loader: md('leistungen'),
    schema: z.object({
      titel: z.string(),
      reihenfolge: z.number(),
      kurz: z.string(),
      einleitung: z.string(),
      ansprechperson: reference('team').optional(),
      leistungen: z.array(z.string()).min(1),
    }),
  }),
  projekte: defineCollection({
    loader: md('projekte'),
    schema: ({ image }) =>
      z.object({
        titel: z.string(),
        ort: z.string(),
        zeitraum: z.string(),
        auftraggeber: z.string().optional(),
        bereiche: z.array(z.enum(bereichIds)).min(1),
        startseite: z.boolean().default(false),
        reihenfolge: z.number().default(100),
        kurz: z.string(),
        leistungen: z.array(z.string()).default([]),
        fakten: z.array(z.object({ bezeichnung: z.string(), wert: z.string() })).max(4).default([]),
        bild: image().optional(),
        bildtext: z.string().optional(),
      }),
  }),
  team: defineCollection({
    loader: md('team'),
    schema: ({ image }) =>
      z.object({
        name: z.string(),
        titelVor: z.string().default(''),
        titelNach: z.string().default(''),
        funktion: z.string(),
        gruppe: z.enum(['geschaeftsfuehrung', 'team']),
        bereich: z.enum(bereichIds).or(z.literal('')).default(''),
        reihenfolge: z.number().default(100),
        telefon: z.string().optional(),
        email: z.string().optional(),
        schwerpunkte: z.array(z.string()).default([]),
        foto: image().optional(),
        platzhalter: z.number().min(1).max(4).optional(), // Frisur der Platzhaltergrafik, bis ein Foto vorliegt
      }),
  }),
  rechtliches: defineCollection({ loader: md('rechtliches'), schema: z.object({ titel: z.string(), beschreibung: z.string() }) }),
  startseite: defineCollection({
    loader: seite('startseite'),
    schema: z.object({
      titel: z.string(),
      einleitung: z.string(),
      vorgehenTitel: z.string(),
      vorgehenText: z.string(),
      schritte: z.array(z.object({ titel: z.string(), text: z.string(), signatur: schicht })),
      referenzenTitel: z.string(),
      teamTitel: z.string(),
      teamText: z.string(),
      beschreibung: z.string().max(165),
    }),
  }),
  unternehmen: defineCollection({
    loader: seite('unternehmen'),
    schema: z.object({
      titel: z.string(),
      einleitung: z.string(),
      grundsaetze: z.array(z.object({ titel: z.string(), text: z.string() })),
      geschichteTitel: z.string(),
      geschichteHinweis: z.string().optional(),
      geschichte: z.array(z.object({ jahr: z.string(), text: z.string(), signatur: schicht })),
      beschreibung: z.string().max(165),
    }),
  }),
  firma: defineCollection({
    loader: seite('firma'),
    schema: z.object({
      entwurf: z.boolean(),
      name: z.string(),
      zusatz: z.string(),
      gegruendet: z.number(),
      domain: z.url(),
      email: z.string(),
      telefon: z.string(),
      buero: anschrift,
      sitz: anschrift,
      firmenbuch: z.string(),
      gericht: z.string(),
      uid: z.string(),
      zeiten: z.string(),
    }),
  }),
};
