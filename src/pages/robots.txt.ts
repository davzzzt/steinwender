import { firma } from '../lib/daten';
export const GET = async ({ site }: { site: URL }) =>
  new Response((await firma()).entwurf ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nDisallow: /admin/\n\nSitemap: ${new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/') + 'sitemap-index.xml', site)}\n`);
