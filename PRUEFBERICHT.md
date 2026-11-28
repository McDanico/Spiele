# Prüfbericht: UPDRAFT, DRIFTLINE, ROLL RUN

Stand 25.11.2026. Geprüft wurden die Kopien in `PLAYABLES-ABGABE/`. Die Originale in `SPIELSCHMIEDE/UPDRAFT`, `DRIFTLINE` und `ROLL_RUN` sind unverändert (geprüft mit `git status`).

## Wo die Spiele liegen

Alle drei liegen in `Google Drive › Meine Ablage › EIGENKERN › SPIELSCHMIEDE`.

| Spiel | Original-Ordner | Woraus es besteht |
|---|---|---|
| UPDRAFT | `SPIELSCHMIEDE/UPDRAFT` | `index.html`, `css/style.css`, 45 JavaScript-Dateien in `src/` (audio, core, input, platform, render, systems, ui). Dazu Tests, Start-Skripte, README. Keine Bilder und keine Tondateien: Grafik und Musik entstehen im Code. |
| DRIFTLINE | `SPIELSCHMIEDE/DRIFTLINE` | `index.html`, `css/style.css`, `fonts/` (2 Schriften), 51 JavaScript-Dateien in `src/`. Dazu `dist/` (älteres Upload-Paket), `tools/`, `tests/`, `outputs/`. Eigener WebGL-3D-Renderer, Musik im Code. |
| ROLL RUN | `SPIELSCHMIEDE/ROLL_RUN` | `index.html`, `css/style.css`, `fonts/` (2 Schriften), 38 JavaScript-Dateien in `src/`. Dazu `dist/`, `legacy/` (alter Prototyp), `tools/`, `tests/`, `outputs/`. Eigener WebGL-Renderer, Musik im Code. |

## Was ich in den Kopien geändert habe

| Problem im Original | Spiel | Lösung in der Kopie |
|---|---|---|
| Läuft nicht per Doppelklick auf `index.html`. Die Spiele bestehen aus JavaScript-Modulen, und Browser blockieren Module bei `file://`. | alle | Alle Module zu **einer Datei `game.js`** zusammengefasst (mit `deno bundle`, lesbar, nicht verschleiert). |
| Schriften kamen von Google Fonts (fremde Adresse, braucht Internet). | UPDRAFT | Schriften Fredoka und Lilita One lokal in `fonts/` (dieselben Dateien wie bei DRIFTLINE). |
| SDK-Skript von `youtube.com` wird geladen (fremde Adresse). | DRIFTLINE, ROLL RUN | Zeile auskommentiert und mit `TODO SDK` markiert. Nach der Freischaltung wieder einschalten (siehe ANLEITUNG, Schritte 36–38). |
| SDK-Skript fehlte ganz. | UPDRAFT | Stelle in `index.html` mit `TODO SDK` markiert. |
| Test-Helfer (SDK-Ersatz mit Debug-Feld, Test-Bestenlisten) im Code. | alle | Nicht in die Kopie übernommen. Ohne YouTube läuft das Spiel jetzt ohne Speichern. |

## TODO-SDK-Stellen

Alle Stellen stehen in `spiel/game.js` (Suche nach `TODO SDK`) und in `spiel/index.html`.

| | UPDRAFT | DRIFTLINE | ROLL RUN |
|---|---|---|---|
| SDK-Skript laden (`index.html`) | ✔ | ✔ | ✔ |
| Spiel bereit (`firstFrameReady`, `gameReady`) | ✔ | ✔ | ✔ |
| Pause / Weiter (`onPause`, `onResume`) | ✔ | ✔ | ✔ |
| Spielstand senden (`sendScore`) | ✔ (Bestenliste) | ✔ | ✔ |
| Speichern / Laden (`saveData`, `loadData`) | ✔ | ✔ | ✔ |
| Ton (`isAudioEnabled`, `onAudioEnabledChange`) | ✔ | ✔ | ✔ |
| Sprache (`getLanguage`) | ✔ | ✔ | ✔ |
| Werbung (`ytgame.ads`) | – (UPDRAFT hat noch keine Werbung) | ✔ | ✔ |
| Adapter zum SDK (`youtube.js`) | ✔ | ✔ | ✔ |

Wichtig: In allen drei Spielen gab es schon einen fertigen Adapter zum SDK (`src/platform/youtube.js`). Er ist nicht neu gebaut, nur markiert. Ob er richtig funktioniert, zeigt erst die offizielle Test Suite nach der Freischaltung.

## Prüfergebnisse

Getestet am Mac in Chrome ohne Fenster (headless), direkt aus `index.html` per `file://`, mit **ausgeschaltetem Internet**.

| Prüfung | UPDRAFT | DRIFTLINE | ROLL RUN |
|---|---|---|---|
| Startet ohne Internet und ohne Server | ✔ | ✔ | ✔ |
| Netzwerk-Zugriffe nach draußen | 0 | 0 | 0 |
| Fehler in der Konsole | 0 | 0 | 0 |
| Schriften lokal geladen | ✔ | ✔ | ✔ |
| Touch: Start, Lenken, Springen (Handy 390×844) | ✔ laufen, springen, Etage 1 erreicht | ✔ lenken, Strecke gefahren | ✔ lenken, Punkte steigen |
| Maus und Tastatur (1280×720) | ✔ Menü | ✔ Klick startet, Esc pausiert | ✔ Klick startet, Leertaste, Esc pausiert |
| Hochformat, Querformat, 280×1000, 1600×300 | ✔ (mittig mit Rand links/rechts) | ✔ füllt das Bild | ✔ füllt das Bild |
| Fensterhöhe 0 (Tipp aus dem FAQ) | ✔ kein Absturz | ✔ | ✔ |
| Dateinamen, relative Pfade, kein `navigator.language`, keine Page Visibility API | ✔ | ✔ | ✔ |
| Größe Spielordner | 0,35 MB | 0,38 MB | 0,34 MB |
| Größe ZIP | 0,12 MB | 0,12 MB | 0,11 MB |
| Login nötig? | nein | nein | nein |

## Offene Punkte

1. **SDK und Test Suite:** Erst nach der Freischaltung möglich. Dann das SDK-Skript einschalten, die Test Suite laufen lassen und in der YouTube-App testen.
2. **Ohne YouTube kein Speichern:** In der Web-Version (öffentlicher Link) fängt jeder Besuch neu an. Der tägliche Bonus erscheint deshalb bei jedem Start. Auf YouTube speichert das SDK.
3. **UPDRAFT hat noch keine Werbung.** Das ist erlaubt. Ohne Werbung verdienst du an UPDRAFT aber nur mit der Pre-Roll-Werbung, die YouTube selbst zeigt.
4. **Vorschaubilder:** Die Doku nennt keine Größen. Die Platzhalter sind 1:1, 5:7 und 16:9. Bei DRIFTLINE und ROLL RUN liegen dazu echte Bilder aus dem Spiel (`AUS_DEM_SPIEL_…`). Für UPDRAFT fehlen echte Bilder noch.
5. **Kurzbeschreibung:** Frühere Notizen nennen höchstens 150 Zeichen. Die englischen Texte in `BESCHREIBUNG.txt` sind etwas länger. Das Portal zeigt dir die echte Grenze.
6. **Nicht geprüft:** echtes Handy, Safari/iPhone, langsame Geräte, Ton. Ich habe nur im Chrome am Mac getestet.

## Neu bauen

Wenn sich ein Original ändert:

```bash
python3 PLAYABLES-ABGABE/_werkzeug/bauen.py
```

Das Skript braucht `deno` (ist installiert). Es baut `spiel/`, die ZIP und `ONLINE-STELLEN/` neu und prüft alles.
