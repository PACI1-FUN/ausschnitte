# Ausschnitte

Web-App, um Zeitungsartikel und Notizen zu fotografieren, nach Themen zu ordnen und nach einer Frist wieder loszuwerden. Teil der SIMPX-Familie, App-Farbe Gelb.

- **Web-App (installierbar):** https://paci1-fun.github.io/ausschnitte/ – wird bei jedem Push auf `main` automatisch aktualisiert
- **Claude-Version (mit KI):** https://claude.ai/artifact/NF285DSF7ipoQFKKyeMaoQ (privat)

## Funktionen

- **Aufnehmen:** Fotos (bis 6 pro Artikel) oder Text, mit Texterkennung
- **Ordnen:** Themen und Unterthemen, von Hand oder als Vorschlag
- **Abstract in zwei Teilen:** «Worum es geht» und «Was du mitnimmst»
- **Behalten:** Papier-Original, Bild(er), beides oder nur Text
- **Muster:** Schwerpunkte, wiederkehrende Schlagworte, Ungelesenes
- **Aufräumen:** Frage «Behalten oder löschen?» nach einer Frist, allgemein oder pro Artikel einstellbar
- **Notizen** zu jedem Artikel

## Unterschiede der zwei Versionen

| | Web-App (GitHub) | Claude-Version |
|---|---|---|
| Speicher | nur in diesem Browser (IndexedDB) | im Claude-Konto |
| Texterkennung | Tesseract im Browser, Deutsch | Claude |
| Abstract | erster Teil aus dem Text, zweiter von Hand | beide Teile von der KI |
| Themenvorschlag | nach Stichwörtern | KI |
| Zusammenhänge im Inhalt | mit eigenem Schlüssel | ja |

Unter **Mehr → Erweitert** lässt sich in der Web-App ein eigener Claude-API-Schlüssel eintragen. Er bleibt im Browser (`localStorage`). Fotos und Texte gehen dann direkt an Anthropic, die Kosten laufen über das eigene API-Konto. Verwendet wird `claude-opus-5-6`, das 30 Tage Datenaufbewahrung bei Anthropic voraussetzt.

## Aufbau

- `webapp/` – die fertige Web-App, ohne Build-Schritt lesbar
  - `app.js`, `data.js`, `style.css` – App, Startthemen und Beispiele, Design. Beide Versionen nutzen dieselben Dateien
  - `lokal.js` – Speicher, Texterkennung und API-Zugang ausserhalb von Claude
  - `vendor/` – Tesseract.js 7.0.0 mit deutschen Sprachdaten, Anthropic SDK 1.18.0 (mit esbuild gebündelt)
- `claude/index.html` – Startseite der Claude-Version, zusammen mit `app.js`, `data.js`, `style.css` und `assets/icon.svg`
- `assets/` – App-Icon hell, dunkel und getönt
- `tools/build.py` – erneuert Icons, Manifest und Service Worker

## Ändern und testen

```bash
python3 tools/build.py                      # nach jeder Änderung in webapp/ (braucht Pillow)
python3 -m http.server 8765 -d webapp       # dann http://localhost:8765 öffnen
```

## Lizenzen

Schriften Fredoka und Nunito: SIL Open Font License (`webapp/fonts/`). Tesseract.js: Apache 2.0. Anthropic SDK: Apache 2.0.
