# TABU 2.0

Responsives, offline spielbares Tabu-Spiel mit HTML, CSS und Vanilla JavaScript. Keine Frameworks, keine Build-Tools und keine externen Laufzeitdienste.

## Starten
`index.html` in einem aktuellen Browser öffnen. Für die Tests einen lokalen HTTP-Server starten:

```bash
python -m http.server 8000
```

Danach `http://localhost:8000/` für das Spiel und `http://localhost:8000/tests.html` für die Tests öffnen. Die Anwendung benötigt zur Laufzeit keine Internetverbindung.

## Spielmodi
- **Classic:** Standardregeln, 5 Tabuwörter pro Karte.
- **Chaos:** Classic mit zufälligen zeitlich begrenzten Events. Soziale Regeln werden durch die Gruppe kontrolliert; ein Event-Verstoß lässt sich über die Schaltfläche melden.
- **Speed:** 30 Sekunden pro Runde und zusätzlicher Punkt für sehr schnelle Treffer.
- **Hardcore:** 7 Tabuwörter und 2 Punkte für einen richtigen Begriff; Tabuverstöße kosten 2 Punkte.
- **Reverse:** Rollenwechsel: Das Team sieht den Begriff und erklärt ihn; eine Person rät mit abgewandtem Blick. Die Karte lässt sich zum Schutz vor Mitlesen verdecken und wieder einblenden.
- **Duel:** Genau zwei Teams spielen abwechselnde, zeitgleiche Runden. Eine Runde gewinnt das Team mit mehr richtigen Begriffen; Gleichstand ist eine unentschiedene Runde. Das erste Team mit drei Rundensiegen gewinnt.
- **Kids & Family:** Leichte Karten und 3 Tabuwörter.

## Regeln und Zusatzfunktionen
- 2 bis 6 Teams (Duel: genau 2), Teamnamen, Farben und optionale Spielernamen.
- Konfigurierbare Rundenzeit, Zielpunktzahl, Skip-Limit, Schwierigkeitsgrad und Kategorien.
- Sechs Power-ups: Peek, Double, Second Chance, Freeze, Shield und Extra Skip. Jedes Power-up ist pro Team und Partie einmal verwendbar.
- 15 Chaos-Events. Zeit-, Punkte-, Karten- und Sichtbarkeits-Effekte werden von der Engine ausgeführt. Sprach- und Gestenregeln sind Gruppenregeln und werden nicht automatisch akustisch überwacht.
- Seltene Mystery-Karten mit Bonuspunkten.
- Kartenstudio: eigene Karten erstellen, bearbeiten, duplizieren, löschen, suchen und JSON importieren/exportieren. Importdaten werden validiert.
- Spielstand wird nach Aktionen und regelmäßig während der Runde gespeichert; Pause, Event-Restzeit und Rundenabschluss werden berücksichtigt.
- Statistiken, Verlauf und 15 Achievements.
- Tastatur: Pfeil rechts = richtig, Pfeil links = Tabu, Pfeil unten = Skip, Leertaste = Pause. Kartenenthüllung im Reverse-Modus funktioniert per Klick, Enter oder Leertaste.
- Vollbildmodus, Touch-taugliche Schaltflächen, sichtbare Tastaturfokusse und Unterstützung für reduzierte Animationen.

## Architektur
- `index.html` — App-Struktur
- `styles.css` — Design und responsive Layout; ausschließlich lokale/System-Schriften
- `cards.js` — 50 unveränderte Standardkarten
- `v2-engine.js` — zentrale, zustandsbasierte Spiel-Engine (Regeln, Events, Timer, Power-ups, Speicherung)
- `app.js` — UI-Adapter, Kartenstudio, Darstellung und Statistiken; Spielregeln werden über `TabuV2` ausgeführt
- `tests.html` — Engine-Regressionstests und Browser-Integrationstests

## Tests
`tests.html` führt zuerst Engine-Tests und anschließend UI-Tests in einem iframe aus. Die UI-Tests prüfen unter anderem Reverse, Punktvergabe, Pause/Fortsetzen, Duel-Rundenwertung, Kartenimport/-export und Statistik. Ein vollständiger manueller Test auf unterschiedlichen Mobilgeräten und Browsern bleibt ergänzend sinnvoll.
