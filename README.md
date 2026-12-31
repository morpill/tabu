# TABU — The Ultimate Party Game

Ein lokales, responsives Tabu-Partyspiel mit HTML, CSS und Vanilla JavaScript.

## Starten
Einfach `index.html` im Browser öffnen. Es werden keine Build-Tools oder Server benötigt. Google Fonts sind optional; bei fehlender Internetverbindung greifen Systemschriften.

## Projektstruktur
- `index.html` — App-Struktur und Ansichten
- `styles.css` — responsives Dark-Game-Design, Animationen
- `cards.js` — 50 vorbereitete Karten
- `app.js` — Spielzustand, Rundenlogik, Timer, Statistik, Editor und Persistenz

## Enthalten
- 7 Modi: Classic, Chaos, Speed, Hardcore, Reverse, Duel und Kids & Family
- 50 offline verfügbare Karten mit Kategorie, Schwierigkeit und fünf Tabuwörtern
- 2–6 Teams, Farben, Teamnamen, Zeitlimit, Zielpunkte, Skip-Limit und Kategorienfilter
- Timer, Punkte, Tabuverstöße, Skip, Streaks, Power-ups und Chaos-Events
- Lokale Statistiken, Achievements und Wiederaufnahme einer Partie
- Eigener Karteneditor sowie JSON-Import/-Export
- Tastatursteuerung: ← Tabu, ↓ Skip, → Richtig, Leertaste Pause

## Daten
Einstellungen, eigene Karten, Statistiken und aktiver Spielstand werden im LocalStorage des Browsers gespeichert.

## Lizenz
Private Partyspiel-Implementierung. Karteninhalte sind eigens für dieses Projekt formuliert.