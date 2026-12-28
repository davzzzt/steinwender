import { svg } from '../../../lib/antwort';
import { schicht, schichtNamen } from '../../../../marke/signaturen.mjs';
export const getStaticPaths = () => schichtNamen.map((id: string) => ({ params: { id } }));
export const GET = ({ params }: any) => svg(schicht(params.id));
