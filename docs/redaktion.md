# Inhalte pflegen

Projekte, Team, Leistungen und Seitentexte lassen sich im Browser bearbeiten, ohne Programmierkenntnisse. Die Oberfläche liegt unter `/admin/`.

Links steht das Formular, rechts läuft die echte Seite mit und zeigt jede Eingabe sofort. Ein Klick auf einen Text in der Vorschau springt zum passenden Feld. Über die Symbole neben „Vorschau“ lässt sich die Seite auch in Handy- und Tabletbreite oder bildschirmfüllend ansehen.

## Demo ansehen

Auf der Vorschau bei GitHub Pages öffnet `/admin/` eine Demo mit einer Kopie der Inhalte. „Demo starten“ genügt, ein Konto ist nicht nötig. Änderungen bleiben im eigenen Browser, die Website ändert sich nicht. Neu beginnen: Konto-Symbol, Einstellungen, Datenverwaltung, „Alle Daten löschen“.

## Lokal bearbeiten

`npm run dev` starten, in Chrome oder Edge http://localhost:4321/admin/ öffnen, „Mit lokalem Repository arbeiten“ wählen und den Projektordner freigeben. Ein Konto ist nicht nötig. Gespeichert wird direkt in `src/inhalte/`.

## Häufige Aufgaben

**Referenzprojekt anlegen:** Referenzprojekte, „Neu“, Felder ausfüllen, speichern. Das Projekt erscheint automatisch in der Liste, bei seinen Fachbereichen und im Filter. „Auf der Startseite zeigen“ holt es zusätzlich nach vorne. Ohne Foto zeichnet die Website eine Kartengrafik. Die Vorschau zeigt bis zur Veröffentlichung die Grafik eines anderen Projekts.

**Reihenfolge ändern:** In der Liste „Anordnen“ wählen und die Einträge mit den Pfeilen verschieben, dann „Fertig“.

**Person anlegen oder entfernen:** Team, „Neu“ oder Eintrag löschen. Ohne Foto erscheint ein Platzhalterporträt. Vor dem Löschen prüfen, ob die Person bei einem Fachbereich als Ansprechperson eingetragen ist, und dort jemand anderen auswählen.

**Fotos:** Ins Bildfeld ziehen. Porträts im Hochformat 5:6, mindestens 1000 Pixel breit. Projektfotos im Querformat, mindestens 1600 Pixel breit. Die Website verkleinert sie selbst.

**Adresse, Telefon, Bürozeiten:** Seiten, Firmendaten. Die Angaben gelten für die ganze Website. Für Vorlagen, Visitenkarten und Signaturen danach `npm run cd` ausführen.

## Anmeldung im Betrieb

Das Redaktionssystem speichert jede Änderung im GitHub-Repository. Danach muss die Website neu gebaut werden. Zwei Wege sind üblich:

1. **Hosting bei Netlify:** Repository verbinden, Build-Befehl `npm run build`, Ordner `dist`. Netlify baut nach jeder Änderung neu und übernimmt die GitHub-Anmeldung.
2. **Eigener Webspace:** Eine GitHub Action baut die Website und lädt `dist/` hoch. Für die Anmeldung braucht es zusätzlich einen kleinen OAuth-Dienst, dessen Adresse als `base_url` in `src/redaktion/config.yml` steht. Die Live-Vorschau braucht vom Webserver den Header `Access-Control-Allow-Origin: *`, bei Netlify erledigt das `public/_headers`.

In beiden Fällen braucht jede Person in der Redaktion ein GitHub-Konto mit Schreibrecht auf dieses Repository. Wenn das nicht gewünscht ist, lässt sich die Website auch an ein anderes Redaktionssystem anschließen, die Inhalte liegen in einfachen Textdateien.

## Technik

Das Redaktionssystem ist [Sveltia CMS](https://sveltiacms.app/), der Nachfolger von Netlify CMS und Decap CMS. Es wird mit der Website gebaut. Schriften, Symbole und Programm kommen vom eigenen Server, Verbindungen gibt es nur zu GitHub.

| Datei | Inhalt |
|---|---|
| `src/redaktion/config.yml` | Felder, Farben, Anmeldung |
| `src/redaktion/listen.ts` | Aussehen der Einträge in den Listen |
| `src/lib/vorschau.ts` | Live-Vorschau. Neue Felder in den Vorlagen mit `data-cms="feldname"` markieren. |

## Fehler beim Bauen

Fehlt ein Pflichtfeld, bricht `npm run build` ab und nennt die Datei und das Feld. Die bisherige Website bleibt dann online.

Verweist ein Fachbereich auf eine gelöschte Person, läuft der Build durch und meldet nur `Invalid content reference`. Die Seite erscheint dann ohne Ansprechperson.
