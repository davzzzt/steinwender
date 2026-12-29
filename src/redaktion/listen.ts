// Einträge in den Listen der Redaktion: Bild, Titel und eine Zeile dazu, als Liste oder als Kacheln.
import CMS, { type CustomEntrySummaryProps } from '@sveltia/cms';
import { bereiche, type BereichId } from '../lib/marke';
import { vollerName } from '../lib/text';

const basis = import.meta.env.BASE_URL.replace(/\/$/, '');
const { createElement: h } = CMS.React;

interface Eintrag { bild?: string; grafik: string; titel: string; zeile: string; marke?: string }
const listen: Record<string, (d: any, slug: string) => Eintrag> = {
  projekte: (d, slug) => ({ bild: d.bild, grafik: `karte/${slug}`, titel: d.titel, zeile: [d.ort, d.zeitraum].filter(Boolean).join(' · '), marke: d.startseite ? 'Startseite' : undefined }),
  team: (d, slug) => ({ bild: d.foto, grafik: `portrait/${slug}`, titel: vollerName(d), zeile: d.funktion, marke: bereiche[d.bereich as BereichId]?.kurz }),
  leistungen: (d, slug) => ({ grafik: `zone/${slug}`, titel: d.titel, zeile: d.kurz }),
};

for (const [collection, lies] of Object.entries(listen))
  CMS.registerEntrySummary({
    collection,
    component: ({ data, slug, viewType, getAsset }: CustomEntrySummaryProps) => {
      const e = lies(data, slug);
      const foto = e.bild && getAsset(e.bild)?.toString();
      return h('div', { className: `eintrag ${viewType} ${collection}` },
        h('span', { className: 'eintrag-bild' },
          // Neue Einträge haben bis zur nächsten Veröffentlichung noch keine Grafik
          h('img', { key: foto || slug, src: foto || `${basis}/grafik/${e.grafik}.svg`, alt: '', loading: 'lazy', onError: (x: any) => { x.currentTarget.hidden = true; } })),
        h('span', { className: 'eintrag-text' }, h('strong', null, e.titel), h('span', null, e.zeile)),
        e.marke && h('span', { className: 'eintrag-marke' }, e.marke));
    },
  });
