import { defineMiddleware } from 'astro:middleware';

// Liegt die Website in einem Unterordner (GitHub Pages: /steinwendner/), bekommen alle internen Adressen
// diesen Ordner vorangestellt. Das gilt auch für Links, die in der Redaktion geschrieben wurden.
const basis = import.meta.env.BASE_URL.replace(/\/$/, '');
export const onRequest = defineMiddleware(async (_, weiter) => {
  const antwort = await weiter();
  if (!basis || !antwort.headers.get('content-type')?.includes('text/html')) return antwort;
  const schon = `(?!/|${basis.slice(1)}/)`; // weder //fremd noch bereits umgeschrieben
  const html = (await antwort.text())
    .replace(new RegExp(`((?:href|src)=")/${schon}`, 'g'), `$1${basis}/`)
    .replace(new RegExp(`(url\\()/${schon}`, 'g'), `$1${basis}/`);
  return new Response(html, { status: antwort.status, headers: antwort.headers });
});
