// Platzhalter, bis echte Porträtfotos vorliegen.
import { farben, bereiche } from './farben.mjs';
import { pattern } from './signaturen.mjs';
import { zufall } from './zufall.mjs';

export function portrait(name, bereichId, frisurNr) {
  const rnd = zufall(`${name}-p`);
  const b = bereiche[bereichId] ?? { farbe: '#D9DDD3', dunkel: '#6D7A70', signatur: 'sand' };
  const haar = frisurNr ? frisurNr - 1 : Math.floor(rnd() * 4);
  const k = farben.basalt, haut = farben.weiss;
  const frisur = [
    // kurz
    `<path d="M308 292c-8-96 40-146 96-146 62 0 104 50 92 146-8-44-28-70-58-78-46 14-98 14-116 24-8 12-12 32-14 54z" fill="${k}"/>`,
    // schulterlang
    `<path d="M292 420c-18-150-16-280 108-280s128 130 110 280c-16 10-36 12-52 8V250c-40-2-80-12-104-32-6 14-10 22-10 40v170c-18 4-36 2-52-8z" fill="${k}"/>`,
    // zurückgebunden
    `<path d="M306 300c-14-104 36-158 94-158s108 54 94 158c-10-46-34-82-94-82s-84 36-94 82z" fill="${k}"/><circle cx="400" cy="128" r="34" fill="${k}"/>`,
    // Seitenscheitel
    `<path d="M304 300c-20-100 30-162 104-158 70 4 100 62 88 158-6-30-14-52-26-68-52 4-104-10-128-34-6 34-30 60-38 102z" fill="${k}"/>`,
  ][haar];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 960"><defs>${pattern(b.signatur, 'p', b.dunkel, 1.7)}<clipPath id="c"><path d="M96 960c0-190 76-292 214-330h180c138 38 214 140 214 330z"/></clipPath></defs><rect width="800" height="960" fill="${b.farbe}"/><rect width="800" height="960" fill="url(#p)" opacity=".5"/><g transform="translate(-60 40) scale(1.15)"><path d="M96 960c0-190 76-292 214-330h180c138 38 214 140 214 330z" fill="${k}"/><path d="M348 420h104v190c0 34-104 34-104 0z" fill="${haut}"/><path d="M348 480c26 26 74 28 104 4v42c-34 22-78 14-104-14z" fill="${farben.basalt}" opacity=".16"/><path d="M306 640l42-52 52 74 52-74 42 52-60 96-34-60-34 60z" fill="${farben.weiss}"/><g transform="translate(0 78)"><path d="M308 290c0-92 40-136 92-136s92 44 92 136c0 104-42 172-92 172s-92-68-92-172z" fill="${haut}"/>${frisur}</g></g></svg>`;
}
