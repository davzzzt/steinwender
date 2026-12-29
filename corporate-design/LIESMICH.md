# Corporate Design verwenden

Alle Dateien hier werden mit `npm run cd` erzeugt. Dauerhafte Änderungen deshalb in `marke/`, `src/inhalte/` oder `werkzeuge/cd/` vornehmen, sonst gehen sie beim nächsten Lauf verloren.

## Zuerst die Schrift installieren

Alle Dateien aus `schriften/` markieren, Rechtsklick, „Für alle Benutzer installieren“. Ohne Hanken Grotesk weicht Office auf eine andere Schrift aus, und Umbrüche verschieben sich.

## Word und PowerPoint (`vorlagen/`)

| Datei | Zweck |
|---|---|
| `Brief.dotx` | Briefpapier und Korrespondenz |
| `Angebot.dotx` | Angebot mit Kostentabelle und Auftragsbestätigung |
| `Technischer-Bericht.dotx` | Bericht mit Titelseite und Verzeichnis |
| `Gutachten.dotx` | Gutachten mit Befund, Gutachten und Beantwortung der Fragen |
| `Praesentation.potx` | leere Präsentation mit acht Layouts |
| `Musterpraesentation.pptx` | ausgefülltes Beispiel |

Doppelklick auf eine Vorlage legt ein neues Dokument an, die Vorlage bleibt unverändert. Graue Felder anklicken und überschreiben. Titel und Betreff erscheinen automatisch in der Kopfzeile der Folgeseiten. Die Formatvorlagen des Büros beginnen mit „S+P“. In der Kostentabelle sind die Summen fester Text, sie rechnen nicht mit.

Vor dem ersten Einsatz in den Fußzeilen von Brief und Angebot die Bankverbindung eintragen. Sie ist hier absichtlich ein Platzhalter.

## E-Mail-Signaturen (`e-mail-signaturen/`)

- **Outlook für Windows (klassisch):** `name.htm`, `name.txt` und den Ordner `name-Dateien` nach `%APPDATA%\Microsoft\Signatures` kopieren und in den Signatureinstellungen auswählen.
- **Neues Outlook, Outlook im Web, Apple Mail:** `name.htm` im Browser öffnen, alles markieren, kopieren und in die Signatureinstellungen einfügen.

## Visitenkarten (`visitenkarten/`)

Druck-PDF je Person, 85 × 55 mm mit 3 mm Anschnitt, Endformat als TrimBox hinterlegt. Die Farben liegen in RGB vor. Die Druckerei muss sie in ihr Profil umwandeln, vor der Auflage bitte einen Andruck verlangen.

## Logo und Grafiken

`logo/` enthält alle Fassungen als SVG für Druck und Web und als PNG für Office: das Logo mit Namensfeld, das Kürzel S&P und das quadratische Zeichen für Profilbilder. `grafiken/` enthält den Profilschnitt und je Fachbereich einen Ausschnitt daraus. Regeln und Farbwerte stehen in `leitfaden/CD-Leitfaden.pdf`.
