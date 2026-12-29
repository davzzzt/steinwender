# Steinwender & Partner: Website und Corporate Design

Entwurf mit Musterinhalten. Website, Office-Vorlagen und Drucksachen kommen aus einer gemeinsamen Quelle: Farben, Logo und Grafiken liegen in `marke/`, Firmendaten und Team in `src/inhalte/`.

## Loslegen

Voraussetzung ist Node.js 22.

```sh
npm install
npm run dev        # Website mit Live-Vorschau auf http://localhost:4321
npm run build      # fertige Website nach dist/
npm run preview    # fertigen Build ansehen
npm run check      # Typen prüfen
npm test           # Build prüfen: Links, SEO, Barrierefreiheit, Bedienung
npm run cd         # alle Dateien in corporate-design/ neu erzeugen
```

`npm run cd` benötigt für die Vorschaubilder im Leitfaden zusätzlich LibreOffice und Poppler sowie die installierten Schriften aus `corporate-design/schriften/`. Einzelne Teile gehen auch ohne, zum Beispiel `npm run cd -- druck`. Browser für Tests und PDFs einmalig installieren: `npx playwright install chromium`.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/inhalte/` | alle Texte, Projekte, Personen und Firmendaten |
| `src/pages/`, `src/components/` | Seiten und Bausteine der Website |
| `src/redaktion/` | Redaktionssystem (Sveltia CMS), erreichbar unter `/admin/` |
| `marke/` | Farben, Logo und Kürzel, Profilschnitt, Karten, Platzhalterporträts |
| `corporate-design/` | fertige Vorlagen, Logos, Visitenkarten, Signaturen, Leitfaden |
| `werkzeuge/` | Erzeugung des Corporate Designs und Prüfung der Website |

Anleitungen: [Inhalte pflegen](docs/redaktion.md) und [Corporate Design verwenden](corporate-design/LIESMICH.md).

## Was echt ist und was Muster

**Echt**, aus dem öffentlichen Impressum: Firmenname, Adressen, Firmenbuchnummer, UID, E-Mail-Adresse des Büros, Domain.

**Muster:** alle Projekte, Personen, Telefonnummern, Bürozeiten, Bankdaten, die Texte und die Jahreszahlen in der Geschichte nach 1995.

## Vorschau auf GitHub Pages

Jede Änderung auf `main` baut die Website neu und veröffentlicht sie unter `https://<konto>.github.io/<repository>/`. Dafür einmalig unter Settings, Pages, Source „GitHub Actions“ auswählen. Das Redaktionssystem läuft dort unter `/admin/` als Demo ohne Anmeldung: Man kann alles ausprobieren, die Website ändert sich dabei nicht.

## Vor dem Start

- [ ] Musterinhalte ersetzen, auch in `corporate-design/` (danach `npm run cd`)
- [ ] Impressum und Datenschutzerklärung rechtlich prüfen lassen
- [ ] Hosting wählen und die Anmeldung für die Redaktion einrichten, siehe [Inhalte pflegen](docs/redaktion.md#anmeldung-im-betrieb)
- [ ] In `src/inhalte/firma.json` `"entwurf": false` setzen. Bis dahin ist die Website für Suchmaschinen gesperrt und zeigt einen Hinweis.
- [ ] Weiterleitungen von den alten Adressen einrichten und die Sitemap bei der Google Search Console anmelden
- [ ] CMYK-Werte und einen Pantone-Ton für Steinrot mit der Druckerei festlegen
