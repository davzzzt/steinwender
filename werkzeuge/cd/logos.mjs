import { writeFileSync, copyFileSync } from 'node:fs';
import sharp from 'sharp';
import { logo, kuerzel, zeichen } from '../../marke/logo.mjs';
import { farben, bereiche } from '../../marke/farben.mjs';
import { profil, zone } from '../../marke/profil.mjs';
import { ordner, wurzel } from './daten.mjs';

export const png = (svg, breite) => {
  const [, , b] = svg.match(/viewBox="[\d.-]+ ([\d.-]+) ([\d.]+)/) ?? [];
  return sharp(Buffer.from(svg), { density: Math.min(2000, (72 * breite) / b) }).resize({ width: breite }).png({ compressionLevel: 9 }).toBuffer();
};
// Grafik in fester Größe mit runden Ecken, als PNG für Office
export const rund = async (svg, b, h, radius) => {
  const maske = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}"><rect width="${b}" height="${h}" rx="${radius}"/></svg>`);
  const roh = await sharp(Buffer.from(svg), { density: 300 }).resize(b, h, { fit: 'cover' }).png().toBuffer();
  return sharp(roh).composite([{ input: maske, blend: 'dest-in' }]).png({ palette: true, quality: 92 }).toBuffer();
};
export const varianten = {
  'logo-farbe': logo(),
  'logo-auf-dunkel': logo({ partner: farben.weiss }),
  'logo-auf-rot': logo({ feld: farben.weiss, innen: farben.steinrot, partner: farben.weiss }),
  'logo-schwarz': logo({ feld: '#000000', partner: '#000000' }),
  'kuerzel-farbe': kuerzel(),
  'kuerzel-auf-rot': kuerzel({ feld: farben.weiss, innen: farben.steinrot }),
  'kuerzel-schwarz': kuerzel({ feld: '#000000' }),
  zeichen: zeichen(),
};
export async function logos() {
  const l = ordner('logo'), s = ordner('grafiken');
  const f = ordner('schriften');
  await Promise.all([
    ...Object.entries(varianten).map(async ([n, svg]) => {
      writeFileSync(l + n + '.svg', svg);
      writeFileSync(l + n + '.png', await png(svg, n === 'zeichen' ? 1000 : n.startsWith('kuerzel') ? 1200 : 2400));
    }),
    ...Object.keys(bereiche).map(async (n) => {
      const svg = zone(n);
      writeFileSync(`${s}bereich-${n}.svg`, svg);
      writeFileSync(`${s}bereich-${n}.png`, await sharp(await png(svg, 1600)).png({ palette: true, quality: 95 }).toBuffer());
    }),
    (async () => {
      const svg = profil({ bohrungen: false });
      writeFileSync(s + 'profilschnitt.svg', svg);
      writeFileSync(s + 'profilschnitt.png', await sharp(await png(svg, 3840)).png({ palette: true, quality: 95 }).toBuffer());
    })(),
  ]);
  for (const [o, n] of [['400Regular', '400Regular'], ['400Regular_Italic', '400Regular_Italic'], ['600SemiBold', '600SemiBold'], ['700Bold', '700Bold'], ['700Bold_Italic', '700Bold_Italic']])
    copyFileSync(`${wurzel}node_modules/@expo-google-fonts/hanken-grotesk/${o}/HankenGrotesk_${n}.ttf`, `${f}HankenGrotesk-${n.replace(/^\d+/, '').replace('_', '')}.ttf`);
  copyFileSync(wurzel + 'node_modules/@expo-google-fonts/hanken-grotesk/LICENSE_FONT', f + 'LIZENZ-OFL.txt');
}
