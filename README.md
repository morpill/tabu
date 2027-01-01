# TABU — The Ultimate Party Game

Responsives lokales Tabu-Spiel mit HTML, CSS und Vanilla JavaScript.

## Starten
`index.html` direkt im Browser öffnen. Keine Build-Tools oder Frameworks erforderlich.

## Projektstruktur
- `index.html` — App-Struktur
- `styles.css` — Dark-Game-Design
- `cards.js` — 50 Standardkarten
- `app.js` — bestehende App-Oberfläche und Spielablauf
- `v2-engine.js` — isolierte TABU-2.0-Regel-Engine
- `tests.html` — browserbasierter Smoke-Test der Regel-Engine

## Engine-Upgrade
Die Engine enthält sieben Modusprofile, 15 zeitlich begrenzte Events, sechs Power-ups, tokenbasierte Event-Beendigung, pausierbare Zeitlogik, Spielstand-Serialisierung, Reverse-Kartenansicht und Duellwertung. Sie ist getrennt von der bestehenden UI gehalten, damit vorhandene Spielstände und Standardkarten unangetastet bleiben.

## Tests
`tests.html` im Browser öffnen. Die integrierten Smoke-Tests prüfen Modusregeln, Punkte, Schutzschild, Pause/Wiederherstellung, Event-Timeout-Tokens und Family-Regeln.
