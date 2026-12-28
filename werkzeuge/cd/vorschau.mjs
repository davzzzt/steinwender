// Seitenbilder der Office-Vorlagen für den Leitfaden. Benötigt LibreOffice und Poppler (pdftoppm).
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtempSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ziel, ordner } from './daten.mjs';
const los = promisify(execFile);
export async function vorschau() {
  const o = ordner('leitfaden/vorschau');
  const t = mkdtempSync(join(tmpdir(), 'cd-'));
  const pdf = async (f) => {
    const name = f.replace(/\.\w+$/, '');
    await los('soffice', [`-env:UserInstallation=file://${t}/${name}`, '--headless', '--convert-to', 'pdf', '--outdir', t, `${ziel}vorlagen/${f}`], { timeout: 90000 });
    return join(t, name);
  };
  const bild = (p, seite, name, breite) => los('pdftoppm', ['-png', '-singlefile', '-f', seite, '-l', seite, '-scale-to-x', breite, '-scale-to-y', -1, `${p}.pdf`, join(t, 'b-' + name)].map(String)).then(() => renameSync(join(t, `b-${name}.png`), `${o}${name}.png`));
  await Promise.all([
    ...['Brief', 'Angebot', 'Technischer-Bericht', 'Gutachten'].map(async (n) => bild(await pdf(n + '.dotx'), 1, n, 640)),
    pdf('Musterpraesentation.pptx').then((p) => Promise.all([1, 2, 5, 6].map((s) => bild(p, s, `Folie-${s}`, 640)))),
  ]);
  rmSync(t, { recursive: true });
}
