// Legendenkästchen: Farbe und Signatur in kleiner Darstellung
import { bereiche, type BereichId } from '../../../lib/marke';
import { svg } from '../../../lib/antwort';
import { kachel } from '../../../../marke/signaturen.mjs';
export const getStaticPaths = () => Object.keys(bereiche).map((id) => ({ params: { id } }));
export const GET = ({ params }: any) => { const b = bereiche[params.id as BereichId]; return svg(kachel(b.signatur, b.dunkel, b.farbe, 84, 56, 0.82)); };
