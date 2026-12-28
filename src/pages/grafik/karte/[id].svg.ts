import { projekte } from '../../../lib/daten';
import { svg } from '../../../lib/antwort';
import { karte } from '../../../../marke/karte.mjs';
export const getStaticPaths = async () => (await projekte()).map((e) => ({ params: { id: e.id }, props: { bereiche: e.data.bereiche } }));
export const GET = ({ params, props }: any) => svg(karte(params.id, props.bereiche));
