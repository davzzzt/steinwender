import { readFileSync } from 'node:fs';
import { dateien, demo } from '../../../redaktion/demo';
export const getStaticPaths = () => (demo ? dateien().map((datei) => ({ params: { datei } })) : []);
export const GET = ({ params }: { params: { datei: string } }) => new Response(new Uint8Array(readFileSync(params.datei)));
