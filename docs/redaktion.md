# Inhalte pflegen

Projekte, Team, Leistungen und Seitentexte lassen sich im Browser bearbeiten, ohne Programmierkenntnisse. Die Oberfläche liegt unter `/admin/`.

## Demo ansehen

Auf der Vorschau bei GitHub Pages öffnet `/admin/` eine Demo mit den aktuellen Inhalten. Ein Konto ist nicht nötig. Änderungen bleiben nur im eigenen Browserfenster, die Website ändert sich nicht. Ein neues Fenster beginnt wieder mit dem Stand der Website.

## Lokal ausprobieren

In zwei Terminals:

```sh
npm run cms    # Schreibzugriff auf die lokalen Dateien
npm run dev    # Website
```

Danach http://localhost:4321/admin/ öffnen und auf „Login“ klicken. Ein Konto ist lokal nicht nötig. Gespeichert wird direkt in `src/inhalte/`.

## Häufige Aufgaben

**Referenzprojekt anlegen:** Referenzprojekte, „Neu“, Felder ausfüllen, veröffentlichen. Das Projekt erscheint automatisch in der Liste, bei seinen Fachbereichen und im Filter. „Auf der Startseite zeigen“ holt es zusätzlich nach vorne. Ohne Foto zeichnet die Website eine Kartengrafik.

**Person anlegen oder entfernen:** Team, „Neu“ oder Eintrag löschen. Die Zahl unter „Reihenfolge“ bestimmt die Position. Ohne Foto erscheint ein Platzhalterporträt. Vor dem Löschen prüfen, ob die Person bei einem Fachbereich als Ansprechperson eingetragen ist, und dort jemand anderen auswählen.

**Fotos:** Porträts quadratisch oder im Hochformat, mindestens 800 Pixel breit. Projektfotos im Querformat, mindestens 1600 Pixel breit. Die Website verkleinert sie selbst.

**Adresse, Telefon, Bürozeiten:** Seiten, Firmendaten. Die Angaben gelten für die ganze Website. Für Vorlagen, Visitenkarten und Signaturen danach `npm run cd` ausführen.

## Anmeldung im Betrieb

Das Redaktionssystem speichert jede Änderung im GitHub-Repository. Danach muss die Website neu gebaut werden. Zwei Wege sind üblich:

1. **Hosting bei Netlify:** Repository verbinden, Build-Befehl `npm run build`, Ordner `dist`. Netlify baut nach jeder Änderung neu und übernimmt die GitHub-Anmeldung.
2. **Eigener Webspace:** Eine GitHub Action baut die Website und lädt `dist/` hoch. Für die Anmeldung braucht es zusätzlich einen kleinen OAuth-Dienst, dessen Adresse als `base_url` in `public/admin/config.yml` steht.

In beiden Fällen braucht jede Person in der Redaktion ein GitHub-Konto mit Schreibrecht auf dieses Repository. Wenn das nicht gewünscht ist, lässt sich die Website auch an ein anderes Redaktionssystem anschließen, die Inhalte liegen in einfachen Textdateien.

Die Zeile `local_backend: true` in `config.yml` wirkt nur auf `localhost` und kann bleiben.

## Fehler beim Bauen

Fehlt ein Pflichtfeld, bricht `npm run build` ab und nennt die Datei und das Feld. Die bisherige Website bleibt dann online.

Verweist ein Fachbereich auf eine gelöschte Person, läuft der Build durch und meldet nur `Invalid content reference`. Die Seite erscheint dann ohne Ansprechperson.
