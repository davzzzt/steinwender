// Transparente Musterkachel, nahtlos wiederholbar
import { bereiche, type BereichId } from '../../../lib/marke';
import { svg } from '../../../lib/antwort';
import { nahtlos } from '../../../../marke/signaturen.mjs';
export const getStaticPaths = () => Object.keys(bereiche).map((id) => ({ params: { id } }));
export const GET = ({ params }: any) => { const b = bereiche[params.id as BereichId]; return svg(nahtlos(b.signatur, b.dunkel)); };
