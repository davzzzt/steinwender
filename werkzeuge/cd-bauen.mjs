// Erzeugt alle Dateien in corporate-design/ aus Marke, Firmendaten und Team.
// Aufruf: npm run cd            alles
//         npm run cd -- word    nur ein Teil (logos, word, powerpoint, vorschau, druck)
const teile = {
  logos: async () => (await import('./cd/logos.mjs')).logos(),
  word: async () => (await import('./cd/word.mjs')).word(),
  powerpoint: async () => (await import('./cd/powerpoint.mjs')).powerpoint(),
  vorschau: async () => (await import('./cd/vorschau.mjs')).vorschau(), // liest die Office-Dateien
  druck: async () => (await import('./cd/druck.mjs')).druck(), // liest die Vorschaubilder
};
const wunsch = process.argv.slice(2);
for (const w of wunsch) if (!teile[w]) throw new Error(`Unbekannter Teil „${w}“. Möglich: ${Object.keys(teile).join(', ')}`);
for (const stufe of [['logos', 'word', 'powerpoint'], ['vorschau'], ['druck']])
  await Promise.all(stufe.filter((t) => !wunsch.length || wunsch.includes(t)).map(async (t) => { await teile[t](); console.log('fertig:', t); }));
