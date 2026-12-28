import { projekte } from '../../lib/daten';
import { png } from '../../lib/antwort';
import { karte } from '../../../marke/karte.mjs';
import { profil } from '../../../marke/profil.mjs';
import { logo } from '../../../marke/logo.mjs';
import { farben } from '../../lib/marke';

export const getStaticPaths = async () => [{ params: { id: 'start' }, props: {} }, ...(await projekte()).map((e) => ({ params: { id: e.id }, props: { bereiche: e.data.bereiche } }))];
const innen = (s: string, x: number, y: number, b: number, h: number) => s.replace('<svg ', `<svg x="${x}" y="${y}" width="${b}" height="${h}" `);
export const GET = ({ params, props }: any) =>
  png(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="${farben.himmel}"/>` +
      (props.bereiche
        ? innen(karte(params.id, props.bereiche), 0, 0, 1200, 800) + `<rect x="48" y="500" width="610" height="98" fill="#fff"/>` + innen(logo(), 68, 512, 570, 74)
        : innen(profil({ bohrungen: false }), -120, 110, 1500, 538) + innen(logo(), 60, 48, 600, 78)) +
      '</svg>',
    1200,
    630,
  );
