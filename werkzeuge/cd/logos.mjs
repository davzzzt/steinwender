import { writeFileSync, copyFileSync } from 'node:fs';
import sharp from 'sharp';
import { logo, zeichen } from '../../marke/logo.mjs';
import { farben, bereiche } from '../../marke/farben.mjs';
import { kachel } from '../../marke/signaturen.mjs';
import { profil } from '../../marke/profil.mjs';
import { ordner, wurzel } from './daten.mjs';

export const png = (svg, breite) => {
  const [, , b] = svg.match(/viewBox="[\d.-]+ ([\d.-]+) ([\d.]+)/) ?? [];
  return sharp(Buffer.from(svg), { density: Math.min(2000, (72 * breite) / b) }).resize({ width: breite }).png({ compressionLevel: 9 }).toBuffer();
};
export const varianten = {
  'logo-farbe': logo(),
  'logo-farbe-ohne-struktur': logo({ textur: false }),
  'logo-hochkant': logo({ hochkant: true }),
  'logo-hochkant-ohne-struktur': logo({ hochkant: true, textur: false }),
  'logo-auf-rot': logo({ feld: farben.weiss, innen: farben.steinrot, partner: farben.weiss, textur: false }),
  'logo-schwarz': logo({ feld: '#000000', partner: '#000000', textur: false }),
  zeichen: zeichen(),
  'zeichen-ohne-struktur': zeichen({ textur: false }),
};
export async function logos() {
  const l = ordner('logo'), s = ordner('grafiken');
  const f = ordner('schriften');
  await Promise.all([
    ...Object.entries(varianten).map(async ([n, svg]) => {
      writeFileSync(l + n + '.svg', svg);
      writeFileSync(l + n + '.png', await png(svg, n.startsWith('zeichen') ? 1000 : n.includes('hochkant') ? 320 : 2400));
    }),
    ...Object.entries(bereiche).map(async ([n, b]) => {
      const svg = kachel(b.signatur, b.dunkel, b.farbe, 480, 320, 1.3);
      writeFileSync(`${s}signatur-${n}.svg`, svg);
      writeFileSync(`${s}signatur-${n}.png`, await png(svg, 1440));
    }),
    (async () => {
      const svg = profil({ bohrungen: false });
      writeFileSync(s + 'profilschnitt.svg', svg);
      writeFileSync(s + 'profilschnitt.png', await sharp(await png(svg, 3840)).png({ palette: true, quality: 95 }).toBuffer());
    })(),
  ]);
  for (const [o, n] of [['400Regular', '400Regular'], ['400Regular_Italic', '400Regular_Italic'], ['600SemiBold', '600SemiBold'], ['700Bold', '700Bold'], ['700Bold_Italic', '700Bold_Italic']])
    copyFileSync(`${wurzel}node_modules/@expo-google-fonts/source-sans-3/${o}/SourceSans3_${n}.ttf`, `${f}SourceSans3-${n.replace(/^\d+/, '').replace('_', '')}.ttf`);
  copyFileSync(wurzel + 'node_modules/@expo-google-fonts/source-sans-3/LICENSE_FONT', f + 'LIZENZ-OFL.txt');
}
