// Helfer für Texte, auf dem Server und in der Vorschau der Redaktion benutzt.
export const vollerName = (p: { name: string; titelVor?: string; titelNach?: string }) =>
  [p.titelVor, p.name].filter(Boolean).join(' ') + (p.titelNach ? `, ${p.titelNach}` : '');
export const tel = (t: string) => 'tel:' + t.replace(/[^+\d]/g, '');

// Lange Fachwörter an der richtigen Fuge trennen, auch ohne Wörterbuch im Browser.
export const trennen = (t: string) =>
  t
    .replaceAll('Umweltverträglichkeit', 'Umwelt\u00ADverträglich\u00ADkeit')
    .replaceAll('keitsstudie', 'keits\u00ADstudie')
    .replaceAll('keitserklärung', 'keits\u00ADerklärung')
    .replaceAll('bodenkundliche', 'boden\u00ADkundliche')
    .replaceAll('Grundwassermodell', 'Grundwasser\u00ADmodell')
    .replaceAll('Waldwirtschaftsplan', 'Wald\u00ADwirtschafts\u00ADplan')
    .replaceAll('Schottergrube', 'Schotter\u00ADgrube')
    .replaceAll('Kalksteinbruch', 'Kalkstein\u00ADbruch');

export const schichtfarbe: Record<string, string> = { schotter: '#F3E6C4', ton: '#C9D1B4', sand: '#93BEDD', kalkstein: '#CFD8D8', fels: 'var(--steinrot)' };
