import type { APIContext } from 'astro';
import { parse, stringify } from 'yaml';
import roh from '../../redaktion/config.yml?raw';
import { demo } from '../../redaktion/demo';

const basis = import.meta.env.BASE_URL.replace(/\/$/, '');
const mitBasis = (pfad: string) => basis + pfad;

export const GET = ({ url, site }: APIContext) => {
  const config = parse(roh, { merge: true });
  if (demo) config.backend = { name: 'test-repo' };
  config.site_url = (import.meta.env.DEV ? url.origin : site!.origin) + mitBasis('/');
  config.logo.src = mitBasis(config.logo.src);
  for (const sammlung of config.collections)
    for (const ziel of [sammlung, ...(sammlung.files ?? [])]) if (ziel.preview_path) ziel.preview_path = mitBasis(ziel.preview_path);
  return new Response(stringify(config, { aliasDuplicateObjects: false }), { headers: { 'Content-Type': 'text/yaml; charset=utf-8' } });
};
