// Farbsystem. Einzige Quelle für Website, Vorlagen und Leitfaden.
// Leitfarbe ist das Steinrot des bestehenden Logos. Die sechs Fachbereichsfarben
// folgen der Logik einer geologischen Karte: jede Einheit hat Farbe und Signatur.
export const farben = {
  steinrot: '#85111F', // Leitfarbe: Logo, Flächen, Links, Schaltflächen
  steinrotTief: '#5E0A15', // Struktur im Steinrot, gedrückte Zustände
  basalt: '#1E2324', // Text
  schiefer: '#566063', // Text, zurückgenommen
  kalk: '#EEF1EE', // ruhige Flächen
  himmel: '#D5E6EA', // Bühne für den Profilschnitt
  wasser: '#0D5C7E', // Grundwasser, nur in Grafiken
  weiss: '#FFFFFF',
};

// Je Fachbereich eine Legendenfarbe mit Signatur. Rot bleibt der Marke vorbehalten.
export const bereiche = {
  'land-forstwirtschaft': { kurz: 'Land- und Forstwirtschaft', farbe: '#B4C77F', dunkel: '#4B6424', signatur: 'wiese' },
  'angewandte-oekologie': { kurz: 'Angewandte Ökologie', farbe: '#93C9B4', dunkel: '#1F6150', signatur: 'feucht' },
  'raum-umweltvertraeglichkeit': { kurz: 'Raum- und Umweltverträglichkeitsstudien', farbe: '#F0D480', dunkel: '#75590A', signatur: 'parzelle' },
  montangeologie: { kurz: 'Montangeologie', farbe: '#E5AE6B', dunkel: '#7F4A10', signatur: 'schotter' },
  'geologie-hydrogeologie': { kurz: 'Geologie und Hydrogeologie', farbe: '#93BEDD', dunkel: '#1B5A85', signatur: 'kalkstein' },
  'altlasten-sanierung': { kurz: 'Altlasten und Sanierungen', farbe: '#C5B2D8', dunkel: '#5B3E7C', signatur: 'anschuettung' },
};

// Diagrammfarben in fester Reihenfolge. Auf Unterscheidbarkeit bei Farbfehlsichtigkeit geprüft (benachbarte Paare),
// deshalb kräftiger als die Kartenfarben der Fachbereiche.
export const diagramm = ['#85111F', '#2F7FB8', '#B9821B', '#138F70', '#7F5BB0', '#6F8F2C'];

export const hex = (h) => h.replace('#', '');
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// Rechnerische Annäherung ohne Farbprofil. Druckerei muss gegen Proof abstimmen.
export const cmyk = (h) => {
  const [r, g, b] = rgb(h).map((v) => v / 255);
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return [0, 0, 0, 100];
  return [...[r, g, b].map((v) => Math.round(((1 - v - k) / (1 - k)) * 100)), Math.round(k * 100)];
};
const lum = (h) =>
  rgb(h)
    .map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
export const kontrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
