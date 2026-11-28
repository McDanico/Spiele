# YouTube Playables: Regeln für UPDRAFT, DRIFTLINE und ROLL RUN

Nachgelesen am 25.11.2026 auf den offiziellen Seiten. Die Startseite zeigt „Last updated 2026-11-03“, die anderen Seiten zeigen kein Datum.

| Seite | Adresse |
|---|---|
| Startseite | https://developers.google.com/youtube/gaming/playables |
| Certification Requirements | https://developers.google.com/youtube/gaming/playables/certification/requirements (mit Unterseiten zu Stability, Privacy & Data, Integration, Design, Monetization, Sprachen, Trust & Safety, Barrierefreiheit) |
| Certification FAQ | https://developers.google.com/youtube/gaming/playables/certification/faq |
| Developer Portal | https://developers.google.com/youtube/gaming/playables/developer_portal |
| Publishing | Die Adresse `/playables/publishing` gibt es nicht (Fehler 404). Der Menüpunkt „Publishing“ führt zu den Certification Requirements. |

„MUST“ heißt: Pflicht. „SHOULD“ heißt: dringend empfohlen.

## Zugang

- Der Zugang für Entwickler ist in einer frühen Phase („early access“). Man meldet sich über das **Playables interest form** an.
- Das Developer Portal ist „Private Preview“: Man kommt nur mit Einladung hinein.
- Man braucht einen YouTube-Kanal, der für Playables freigeschaltet ist („onboarded“).
- Das Formular sagt: nur fertige oder spielbare Spiele einreichen, keine Ideen. Mit dem Absenden bestätigst du, dass dir alle Rechte gehören. Google antwortet nicht auf jede Einreichung.

## Paket (Stability)

- Startpaket (alles bis `gameReady`) MUST unter 30 MiB, SHOULD unter 15 MiB. **Unsere Spiele: je ca. 0,35 MB.**
- Gesamtpaket MUST unter 250 MiB. Jede Datei MUST unter 30 MiB, SHOULD unter 512 KiB. Höchstens 8000 Dateien.
- Nur relative Pfade. Dateinamen nur Buchstaben, Ziffern, `_`, `-`, `.`.
- Laden SHOULD unter 5 Sekunden. Kein Absturz, höchstens 512 MB JavaScript-Speicher.
- `index.html` liegt im obersten Ordner (Getting Started). Im Portal wählt man die Startdatei aus.

## Daten und Datenschutz (Privacy & Data)

- MUST NOT: Aufrufe an fremde Adressen oder Dienste. Ausnahme: Google-/YouTube-Schnittstellen, die für die Regeln nötig sind (also das SDK).
- Keine Namen, Alter, Wohnorte, Benutzernamen oder Passwörter abfragen. Kein Login, kein Konto anlegen.
- Code darf verkleinert, aber nicht verschleiert werden. Das Spiel muss eine einzige Seite sein (Single Page Application).
- Keine QR-Codes im Spiel.

## SDK (Integration)

- Das SDK-Skript MUST als Erstes geladen werden, vor allem Spielcode: `<script src="https://www.youtube.com/game_api/v1"></script>`.
- `firstFrameReady`, solange ein Ladebildschirm sichtbar ist. `gameReady` erst, wenn man das Spiel bedienen kann.
- Speichern nur über `saveData` (bis 3 MiB, besser unter 500 KiB), und erst nach `loadData`. Alte Spielstände müssen weiter lesbar sein.
- Ton: YouTube-Stummschaltung beachten (`isAudioEnabled`, `onAudioEnabledChange`). Kein eigener Gesamt-Stumm-Knopf. Getrennte Regler für Musik und Effekte sind erlaubt.
- Pause: Nach `onPause` MUST alles stehen (Spielschleife, Musik, Zeichnen), bis `onResume` kommt. Die Page Visibility API ist verboten.
- `sendScore` ist freiwillig. Wenn benutzt, muss der beste gesendete Wert zum Bestwert im Spielstand passen.

## Werbung (Monetization)

- Nur YouTube-Werbung über `ytgame.ads`. Keine Käufe, keine fremde Werbung, keine Belohnungen mit echtem Geldwert.
- Interstitial nur an natürlichen Pausen (nach Level oder Game Over), MUST NOT während des Spielens.
- Rewarded nur nach freiwilligem Klick, nie automatisch, und man kann immer ohne Werbung weiterspielen.
- Im Portal ist Pre-Roll-Werbung immer an. Interstitial und Rewarded sind voreingestellt an und erscheinen nur, wenn das Spiel sie über das SDK aufruft.

## Bedienung und Aussehen (Design)

- Muss in allen Seitenverhältnissen spielbar sein (Beispiele aus der Doku: 9:32 bis 32:9). Die Bildschirm-Ausrichtung darf nicht gesperrt werden.
- Beim Ändern der Fenstergröße darf nichts verloren gehen. Das FAQ empfiehlt: Größe nur setzen, wenn die Höhe nicht 0 ist.
- MUST: Alles muss mit **Touch** und mit **Maus** gehen. Tastatur SHOULD. Esc darf nie blockiert werden.
- Kein Exit-Knopf, keine klickbaren Links nach draußen, keine Teilen-Aufforderungen, keine Zusatz-Verträge.
- Vibration nur mit Schalter zum Ausschalten.

## Sprache, Inhalte, Rechte

- Englisch MUST. Sprache nur über `getLanguage`, nie über `navigator.language`.
- Inhalte für alle ab 13 Jahren, nicht „für Kinder gemacht“.
- Nur eigene Inhalte, auch die Musik. Keine fremden Marken. Kein Spiel, das einem anderen Playable fast gleicht.
- Test-Links aus dem Portal MUST NOT nach außen geteilt werden.

## Infos fürs Portal (Metadaten)

- Pflicht: Titel, Beschreibung, Genre, Publisher-/Entwickler-Angaben und **Vorschaubilder in mehreren Seitenverhältnissen**.
- Kein Branding und kein Logo in Titel, Beschreibung oder Vorschaubildern.
- **Genaue Bildgrößen: Auf keiner der gelesenen Seiten stehen Pixelmaße oder Seitenverhältnisse.** Ältere Notizen aus dem Oktober 2026 nennen 1:1, 5:7 und 16:9. Die Quelle dafür konnte ich heute nicht bestätigen. Die echten Maße zeigt dir das Portal beim Hochladen.
- Vor dem Einreichen ist eine **IARC-Altersfreigabe** Pflicht. Die bekommst du über einen Fragebogen im Portal.

## Was die Doku nicht sagt

- Wie lange die Prüfung dauert.
- Was nach dem Interest Form passiert und wie die Arbeit mit dem Partner Manager abläuft.
- Ob ein Spiel, das schon im Internet steht, erlaubt ist. Die Doku verbietet es nicht ausdrücklich.
- Seite 2 des Interest Forms. Seite 1 ließ sich lesen, Seite 2 erst nach dem Ausfüllen von Seite 1.
