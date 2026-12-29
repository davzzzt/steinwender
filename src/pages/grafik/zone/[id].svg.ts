// Ausschnitt des Profilschnitts je Fachbereich
import { bereiche } from '../../../lib/marke';
import { svg } from '../../../lib/antwort';
import { zone } from '../../../../marke/profil.mjs';
export const getStaticPaths = () => Object.keys(bereiche).map((id) => ({ params: { id } }));
export const GET = ({ params }: any) => svg(zone(params.id));
