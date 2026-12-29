// Office-Design: Farben und Schriften für Word und PowerPoint
import { farben, diagramm, hex } from '../../marke/farben.mjs';
export const SCHRIFT = 'Hanken Grotesk';
const satz = {
  dk1: farben.basalt, lt1: farben.weiss, dk2: farben.steinrot, lt2: farben.kalk,
  ...Object.fromEntries(diagramm.map((f, i) => [`accent${i + 1}`, f])),
  hlink: farben.steinrot, folHlink: farben.schiefer,
};
export const thema = (x) => {
  for (const [k, v] of Object.entries(satz)) {
    if (!new RegExp(`<a:${k}>`).test(x)) throw new Error(`Designfarbe ${k} fehlt`);
    x = x.replace(new RegExp(`<a:${k}>.*?</a:${k}>`, 's'), `<a:${k}><a:srgbClr val="${hex(v)}"/></a:${k}>`);
  }
  return x
    .replace(/(<a:(?:major|minor)Font>\s*<a:latin typeface=")[^"]*/g, `$1${SCHRIFT}`)
    .replace(/(<a:theme [^>]*name=")[^"]*/, '$1Steinwender und Partner')
    .replace(/(<a:clrScheme name=")[^"]*/, '$1Steinwender und Partner');
};
