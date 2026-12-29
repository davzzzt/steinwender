// Für Browser ohne SVG-Favicon: ICO mit zwei PNG-Bildern
import sharp from 'sharp';
import { zeichen } from '../../marke/logo.mjs';
export const GET = async () => {
  const groessen = [16, 32];
  const bilder = await Promise.all(groessen.map((g) => sharp(Buffer.from(zeichen({ rand: 3 })), { density: 600 }).resize(g, g).png().toBuffer()));
  const kopf = Buffer.alloc(6 + 16 * bilder.length);
  kopf.writeUInt16LE(1, 2);
  kopf.writeUInt16LE(bilder.length, 4);
  let ort = kopf.length;
  bilder.forEach((b, i) => {
    const e = 6 + 16 * i;
    kopf.writeUInt8(groessen[i], e);
    kopf.writeUInt8(groessen[i], e + 1);
    kopf.writeUInt16LE(1, e + 4);
    kopf.writeUInt16LE(32, e + 6);
    kopf.writeUInt32LE(b.length, e + 8);
    kopf.writeUInt32LE(ort, e + 12);
    ort += b.length;
  });
  return new Response(new Uint8Array(Buffer.concat([kopf, ...bilder])), { headers: { 'Content-Type': 'image/x-icon' } });
};
