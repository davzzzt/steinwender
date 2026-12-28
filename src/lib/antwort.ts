import sharp from 'sharp';
export const svg = (s: string) => new Response(s, { headers: { 'Content-Type': 'image/svg+xml' } });
export const png = async (s: string, breite: number, hoehe: number) =>
  new Response(new Uint8Array(await sharp(Buffer.from(s), { density: 144 }).resize(breite, hoehe, { fit: 'cover' }).png({ palette: true }).toBuffer()), { headers: { 'Content-Type': 'image/png' } });
