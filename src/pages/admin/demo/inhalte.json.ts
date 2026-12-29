import { dateien, demo } from '../../../redaktion/demo';
export const GET = () => Response.json({ files: demo ? dateien() : [] });
