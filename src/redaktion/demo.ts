import { readdirSync } from 'node:fs';
import { join } from 'node:path';

// Die Vorschau auf GitHub Pages hat keinen Anmeldedienst. Dort läuft die Redaktion als Demo ohne Konto:
// Sie startet mit einer Kopie der Inhalte und speichert nur im Browser.
export const demo = !!process.env.BASIS;

export const dateien = () =>
  ['src/inhalte', 'src/bilder'].flatMap((ordner) =>
    readdirSync(ordner, { recursive: true, withFileTypes: true }).filter((d) => d.isFile() && !d.name.startsWith('.')).map((d) => join(d.parentPath, d.name)));
