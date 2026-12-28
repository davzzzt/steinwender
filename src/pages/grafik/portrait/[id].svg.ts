import { team } from '../../../lib/daten';
import { svg } from '../../../lib/antwort';
import { portrait } from '../../../../marke/portrait.mjs';
export const getStaticPaths = async () => (await team()).map((e) => ({ params: { id: e.id }, props: { bereich: e.data.bereich, frisur: e.data.platzhalter } }));
export const GET = ({ params, props }: any) => svg(portrait(params.id, props.bereich, props.frisur));
