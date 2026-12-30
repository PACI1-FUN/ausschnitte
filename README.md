# Ausschnitte

Web-App, um Zeitungsartikel und Notizen zu fotografieren, nach Themen zu ordnen und nach einer Frist wieder loszuwerden. Teil der DAYEZO-Familie, App-Farbe Gelb.

- **Web-App (installierbar):** https://paci1-fun.github.io/ausschnitte/ – wird bei jedem Push auf `main` automatisch aktualisiert
- **Claude-Version (mit KI):** https://claude.ai/artifact/NF285DSF7ipoQFKKyeMaoQ (privat)

## Funktionen

- **Aufnehmen:** Fotos (bis 6 pro Artikel) oder Text, Texterkennung freiwillig. Fotos lassen sich zuschneiden und drehen, auch später. Mehrere Fotos verteilst du frei auf einen oder mehrere Artikel
- **Ordnen:** 8 Startthemen und 9 weitere zum Aufklappen, mehrere Themen und Unterthemen pro Artikel, von Hand oder als Vorschlag
- **Symbole:** Neue Themen bekommen ein passendes Emoji aus dem ganzen Verzeichnis. Gibt es keines, entsteht ein eigenes Symbol aus Buchstaben und Farbe. Mit KI lässt sich eines zeichnen
- **Nach Emoji sortieren:** unter **Themen** und in jedem Thema
- **Weiterleiten:** Artikel mit oder ohne Fotos an Mail, SMS, WhatsApp und andere Apps
- **Aufteilen:** aus einem Text mehrere Einträge machen, zum Beispiel Warenkunde und Rezept. Rezepte erkennt die App selbst
- **Zusammenfassung in zwei Teilen:** «Worum es geht» und «Was du mitnimmst»
- **Behalten:** Papier-Original, Bild(er), beides oder nur Text
- **Überblick:** Themenseite mit Suche, angehefteten Artikeln, Bündeln zum gleichen Gegenstand (ab 3 Artikeln, auch ohne KI) und kompakter Liste nach Datum, Quelle oder Jahr
- **Muster:** Schwerpunkte, wiederkehrende Schlagworte, wachsende Themen
- **Aufräumen:** Frage «Behalten oder löschen?» nach einer Frist, allgemein oder pro Artikel einstellbar
- **Notizen** zu jedem Artikel
- **Sicherung (nur Web-App):** unter **Mehr** alle Artikel mit Notizen, Fotos und Themen als Datei speichern und wieder laden, auch auf einem anderen Gerät
- **Sprache:** Auswahl beim ersten Start und unter **Mehr** (Deutsch, Englisch, Französisch, Italienisch). Übersetzt sind bisher nur die Sprachauswahl, der DAYEZO-Eintrag und der Name der App
- **Darstellung:** hell, dunkel oder wie das Gerät, unter **Mehr**. Ganz am Ende steht DAYEZO

## Datenschutz

Die Web-App speichert alles unverschlüsselt im Browser und verschickt nichts, solange kein API-Schlüssel hinterlegt ist. Keine vertraulichen Unterlagen und keine Angaben über andere Personen fotografieren. Zeitungsartikel sind meist urheberrechtlich geschützt. Alle Hinweise stehen in der App unter **Hilfe**.

## Unterschiede der zwei Versionen

| | Web-App (GitHub) | Claude-Version |
|---|---|---|
| Speicher | nur in diesem Browser (IndexedDB) | im Claude-Konto |
| Texterkennung | Tesseract im Browser, Deutsch | Claude |
| Zusammenfassung | erster Teil aus dem Text, zweiter von Hand | beide Teile von der KI |
| Themenvorschlag | nach Stichwörtern | KI |
| Zusammenhänge im Inhalt | mit eigenem Schlüssel | ja |

Unter **Mehr → Erweitert** lässt sich in der Web-App ein eigener Claude-API-Schlüssel eintragen. Er bleibt im Browser (`localStorage`). Fotos und Texte gehen dann direkt an Anthropic, die Kosten laufen über das eigene API-Konto. Verwendet wird `claude-opus-5-6`, das 30 Tage Datenaufbewahrung bei Anthropic voraussetzt.

## Sicherungsdatei

`Ausschnitte-Sicherung-JJJJ-MM-TT.ausschnitte`, unverschlüsselt, ohne API-Schlüssel. Aufbau: Kopfzeile `AUSSCHNITTE-SICHERUNG 1 <Länge>`, dann so viele Bytes JSON (Artikel, Einstellungen, Fotoliste mit Grösse), dann die Fotos in dieser Reihenfolge. Beim Laden kommen fehlende Artikel dazu. Vorhandene werden nur auf Wunsch ersetzt, gelöscht wird nie etwas.

## Texterkennung

Vor dem Lesen gleicht `lokal.js` Schatten aus, richtet schiefe Fotos gerade, vergrössert kleine Schrift und liest Spalten nacheinander. Gedruckter deutscher Text, keine Handschrift.

## Aufbau

- `webapp/` – die fertige Web-App, ohne Build-Schritt lesbar
  - `app.js`, `data.js`, `style.css` – App, Startthemen und Beispiele, Design. Beide Versionen nutzen dieselben Dateien
  - `emoji.js`, `symbole.js` – Emoji-Verzeichnis mit deutschen Suchwörtern, Suche und eigene Symbole
  - `dayezo.js` – Sprachauswahl und DAYEZO-Eintrag (gleicher Baustein wie in Medikamente, Ferienplaner und Garten)
  - `lokal.js` – Speicher, Texterkennung und API-Zugang ausserhalb von Claude
  - `vendor/` – Tesseract.js 7.0.0 mit deutschen Sprachdaten, Anthropic SDK 1.18.0 (mit esbuild gebündelt)
- `claude/index.html` – Startseite der Claude-Version, zusammen mit `app.js`, `data.js`, `emoji.js`, `symbole.js`, `dayezo.js`, `style.css` und `assets/icon.svg`
- `assets/` – App-Icon hell, dunkel und getönt
- `tools/build.py` – erneuert Icons, Manifest und Service Worker

## Ändern und testen

```bash
python3 tools/build.py                      # nach jeder Änderung in webapp/ (braucht Pillow)
python3 -m http.server 8765 -d webapp       # dann http://localhost:8765 öffnen
```

## Lizenzen

Schriften Fredoka und Nunito: SIL Open Font License (`webapp/fonts/`). Tesseract.js: Apache 2.0. Anthropic SDK: Apache 2.0. Emoji-Wörter: emojibase-data 18.0.0 (MIT, Copyright (c) 2017-2019 Miles Johnson) auf Grundlage von Unicode CLDR (Unicode-Lizenz).
