# TABU — The Ultimate Party Game

Responsives, lokal spielbares Tabu-Spiel mit HTML, CSS und Vanilla JavaScript. Keine Frameworks, keine Build-Tools, keine externen Laufzeitdienste.

## Starten
`index.html` direkt im Browser öffnen. Die Anwendung funktioniert offline, sobald die Dateien lokal vorliegen.

## Funktionen in TABU 2.0
- **Sieben Spielmodi:** Classic, Chaos, Speed, Hardcore, Reverse, Duel und Kids & Family.
- **Teams:** 2 bis 6 Teams, eigene Namen/Farben und optionale Spielernamen.
- **Spielregeln:** konfigurierbare Rundenzeit, Zielpunktzahl, Skip-Limit, Schwierigkeitsgrad und Kategorien.
- **Power-ups:** Peek, Double, Second Chance, Freeze, Shield und Extra Skip.
- **Überraschungskarten:** seltene Mystery-Karten mit Bonuspunkten.
- **Chaos-Events:** 15 Eventtypen, darunter Whisper Mode, No E, Reverse Explanation, Double Trouble, Sudden Death, Blind Card, Time Warp, Category Switch, Mime Time, One Word, Rhyme Time, Left Hand, Fast Lane, Silent Round und Golden Card.
- **Kartenstudio:** Karten anlegen, bearbeiten, duplizieren, löschen, durchsuchen sowie JSON importieren/exportieren. Importdaten werden geprüft.
- **Fortsetzen:** laufende Partie wird lokal gespeichert und kann nach einem Neuladen fortgesetzt werden.
- **Statistik:** Runden, Punkte, Tabuverstöße, Skips, Serien, Modi, Verlauf und 15 Achievements.
- **Bedienung:** Touch-/Maussteuerung und Tastaturkürzel (← Tabu, ↓ Skip, → Richtig, Leertaste Pause).
- **Responsive UI:** Desktop und schmale Mobilbildschirme.

## Dateien
- `index.html` — App-Struktur
- `styles.css` — Design und responsive Layouts
- `cards.js` — 50 Standardkarten
- `app.js` — Spielablauf, Editor, Events, Statistiken und Speicherung
- `v2-engine.js` — eigenständige Regel-Engine und Regeldefinitionen
- `tests.html` — Engine-Smoke-Tests

## Tests
`tests.html` im Browser öffnen. Die Tests prüfen Kernregeln der separaten Regel-Engine. Zusätzlich sollte die komplette Oberfläche in einem aktuellen Browser manuell durchgespielt werden; insbesondere Touch-Verhalten und Browser-Speicher hängen von der jeweiligen Umgebung ab.
