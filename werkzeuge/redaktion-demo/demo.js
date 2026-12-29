// Läuft nur in der Vorschau, im Browser. Hält Änderungen im Browserfenster fest (sessionStorage), nie auf dem Server.
// „start“ und „ordner“ setzt bauen.mjs davor.
{
  const platz = 'redaktion-demo';
  // Zu einem anderen Stand der Website gehörende Änderungen verwerfen
  let kennung = 0;
  for (const z of JSON.stringify(start)) kennung = (kennung * 31 + z.charCodeAt(0)) | 0;
  const laden = (k) => {
    if (typeof k !== 'object' || k === null) return k;
    if (k.bild) {
      const roh = atob(k.bild.split(',')[1]);
      const fileObj = new File([Uint8Array.from(roh, (z) => z.charCodeAt(0))], k.name, { type: k.typ });
      return { path: k.pfad, fileObj, url: URL.createObjectURL(fileObj) };
    }
    return Object.fromEntries(Object.entries(k).map(([n, w]) => [n, laden(w)]));
  };
  const alsText = (datei) => new Promise((ja, nein) => {
    const l = new FileReader();
    l.onload = () => ja(l.result);
    l.onerror = () => nein(l.error);
    l.readAsDataURL(datei);
  });
  const packen = async (k) => {
    if (typeof k !== 'object' || k === null) return k;
    if (k.fileObj) return { bild: await alsText(k.fileObj), name: k.fileObj.name, typ: k.fileObj.type, pfad: k.path };
    return Object.fromEntries(await Promise.all(Object.entries(k).map(async ([n, w]) => [n, await packen(w)])));
  };

  let alt;
  try { alt = JSON.parse(sessionStorage.getItem(platz)); } catch { /* ohne Speicher beginnt die Demo neu */ }
  window.repoFiles = alt?.kennung === kennung ? laden(alt.dateien) : start;
  // Decap liest Listen über den ganzen Pfad als Schlüssel, einzelne Einträge dagegen verschachtelt. Beides zeigt auf dieselben Daten.
  for (const o of ordner) Object.defineProperty(window.repoFiles, o, { get: () => o.split('/').reduce((x, t) => x?.[t], window.repoFiles) });

  // Decap lädt eine Liste nur einmal. Nach dem Speichern deshalb neu laden, sobald jemand zur Liste zurückgeht.
  let gesichert = null;
  addEventListener('DOMContentLoaded', () => {
    window.CMS.registerEventListener({
      name: 'postSave',
      handler: () => {
        gesichert = packen(window.repoFiles)
          .then((dateien) => { sessionStorage.setItem(platz, JSON.stringify({ kennung, dateien })); return true; })
          .catch(() => false); // zum Beispiel zu große Fotos: Die Änderung gilt dann bis zum Neuladen
      },
    });
  });
  addEventListener('hashchange', async () => {
    const liste = /^#\/collections\/[^/]+\/?$/;
    if (gesichert && liste.test(location.hash) && (await gesichert) && liste.test(location.hash)) location.reload();
  });
}
