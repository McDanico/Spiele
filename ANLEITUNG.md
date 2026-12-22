# So kommen UPDRAFT, DRIFTLINE und ROLL RUN auf YouTube Playables

Stand: 25.11.2026. Alles, was hier über YouTube steht, kommt aus der offiziellen Doku. Wenn etwas dort nicht steht, sage ich es dir. Dann steht da **„Unsicher:“**.

## Checkliste

**JETZT** = kannst du heute machen. **SPÄTER** = geht erst, wenn YouTube dich freigeschaltet hat.

**Teil 1 · Spiele online stellen** (JETZT)
- [ ] 1–6 GitHub-Konto und Ablage anlegen
- [ ] 7–12 Spiele hochladen
- [ ] 13–19 Webseite einschalten und Link holen
- [ ] 20–23 Links am Computer und am Handy testen

**Teil 2 · Interest Form** (JETZT)
- [ ] 24–32 Formular ausfüllen und abschicken

**Teil 3 · Nach der Freischaltung** (SPÄTER)
- [ ] 33–35 Mit dem Partner Manager sprechen
- [ ] 36–38 SDK einschalten
- [ ] 39–41 Test Suite laufen lassen

**Teil 4 · Developer Portal** (SPÄTER, für jedes Spiel einmal)
- [ ] 42–46 Spiel anlegen und ZIP hochladen
- [ ] 47–55 Texte, Bilder, Sprache, Werbung
- [ ] 56–60 Testen
- [ ] 61–64 Altersfreigabe
- [ ] 65–69 Zur Prüfung einreichen und veröffentlichen

**Teil 5 · Wenn die Prüfung ablehnt** (SPÄTER)
- [ ] 70–76 Fehler beheben und neu einreichen

## Ein paar Wörter vorab

| Wort | Was es heißt |
|---|---|
| **Link** | Eine Internetadresse, die man anklickt, z. B. `https://…` |
| **Browser** | Das Programm fürs Internet, z. B. Chrome oder Safari |
| **Ordner `PLAYABLES-ABGABE`** | Liegt in Google Drive unter `Meine Ablage › EIGENKERN › SPIELSCHMIEDE`. Darin ist alles, was du brauchst. |
| **ZIP** | Eine gepackte Datei. Darin stecken viele Dateien auf einmal. |
| **Repository** | Eine Ablage für Dateien auf GitHub. Kurz: „Repo“. |
| **SDK** | Ein Stück Code von YouTube. Damit spricht dein Spiel mit YouTube (Pause, Ton, Speichern, Werbung). |
| **Partner Manager** | Eine Person bei YouTube, die dir hilft, sobald du freigeschaltet bist. |
| **Test Suite** | Ein Prüfprogramm von YouTube. Es testet, ob dein Spiel das SDK richtig benutzt. |
| **IARC** | Eine Stelle für Altersfreigaben von Spielen (wie „ab 12“). |

---

## Teil 1 · Spiele online stellen und Links testen (JETZT)

Wir nehmen **GitHub Pages**. Das ist kostenlos und der Link bleibt für immer. Du lädst einen einzigen Ordner hoch: `PLAYABLES-ABGABE/ONLINE-STELLEN`. Darin liegen eine Startseite und die fünf Spiele.

**Konto und Ablage**

1. Öffne https://github.com/signup und leg ein kostenloses Konto an. Das machst du selbst. Merk dir deinen Benutzernamen.
2. Öffne https://github.com/new
3. Tippe bei **„Repository name“**: `spiele`
4. Wähle **„Public“**. (Für die kostenlose Webseite muss die Ablage öffentlich sein.)
5. Stell **„Add README“** auf **„On“**.
6. Klick auf den grünen Knopf **„Create repository“**.

**Hochladen**

7. Klick auf **„Add file“** und dann auf **„Upload files“**.
8. Öffne im Finder den Ordner `PLAYABLES-ABGABE/ONLINE-STELLEN`.
9. Klick in den Ordner und drück **Cmd + A**. Jetzt sind alle 4 Sachen markiert: `index.html`, `updraft`, `driftline`, `roll-run`.
10. Zieh die markierten Sachen in das Browserfenster auf die große Fläche zum Ablegen.
11. Warte, bis unten alle Dateien in der Liste stehen. Es sind 16 Dateien.
12. Klick unten auf den grünen Knopf **„Commit changes“**.
    Unsicher: Bei manchen Konten heißt der Knopf **„Propose changes“**. Dann klick den.

**Webseite einschalten**

13. Klick oben in deinem Repo auf **„Settings“** (Zahnrad).
14. Klick links im Bereich „Code, planning, and automation“ auf **„Pages“**.
15. Wähle unter **„Source“**: **„Deploy from a branch“**.
16. Wähle unter **„Branch“** im ersten Feld: **„main“**.
17. Lass im zweiten Feld **„/ (root)“** stehen und klick auf **„Save“**.
18. Warte bis zu 10 Minuten. Lade die Seite dann neu (Cmd + R).
19. Oben erscheint **„Visit site“**. Klick drauf. Deine Adresse ist dann:
    `https://DEINNAME.github.io/spiele/`
    Statt `DEINNAME` steht dort dein GitHub-Benutzername.

**Deine echten Links (online seit 28.11.2026, getestet):** Du hast den ganzen Ordner `PLAYABLES-ABGABE` hochgeladen. Darum liegen die Spiele im Unterordner `ONLINE-STELLEN`. Achte auf das große S in `Spiele`.

| Seite | Link |
|---|---|
| Startseite | https://mcdanico.github.io/Spiele/ONLINE-STELLEN/ |
| UPDRAFT | https://mcdanico.github.io/Spiele/ONLINE-STELLEN/updraft/ |
| DRIFTLINE | https://mcdanico.github.io/Spiele/ONLINE-STELLEN/driftline/ |
| ROLL RUN | https://mcdanico.github.io/Spiele/ONLINE-STELLEN/roll-run/ |
| BOOMRIDGE | https://mcdanico.github.io/Spiele/ONLINE-STELLEN/boomridge/ |
| GATEBURST | https://mcdanico.github.io/Spiele/ONLINE-STELLEN/gateburst/ |

So hätte es mit nur dem Inhalt von `ONLINE-STELLEN` ausgesehen:

| Spiel | Link |
|---|---|
| UPDRAFT | `https://DEINNAME.github.io/spiele/updraft/` |
| DRIFTLINE | `https://DEINNAME.github.io/spiele/driftline/` |
| ROLL RUN | `https://DEINNAME.github.io/spiele/roll-run/` |

**Testen**

20. Klick am Computer auf jedes der fünf Spiele und spiel eine Runde.
21. Schick dir den Link aufs Handy, zum Beispiel per Nachricht an dich selbst.
22. Öffne den Link auf dem Handy und spiel jedes Spiel eine Runde im Hochformat.
23. Dreh das Handy quer und spiel weiter. Das Spiel muss sich anpassen und darf nicht abstürzen.

Gut zu wissen:
- Ohne YouTube speichern die Spiele nichts. Jeder Besuch fängt neu an. Das ist so gewollt.
- Ein Spiel geht nicht? Schreib Claude, welches Spiel, welches Gerät und was passiert.
- Ein Spiel geändert? `python3 PLAYABLES-ABGABE/_werkzeug/bauen.py` baut alles neu. Danach lädst du `ONLINE-STELLEN` noch einmal hoch (Schritte 7–12).

**Andere Möglichkeit: Netlify Drop** (https://app.netlify.com/drop). Dort ziehst du den Ordner `ONLINE-STELLEN` einfach ins Fenster, ohne Konto. Aber: Ohne Konto ist der Link mit einem Passwort geschützt, bis du ihn „beanspruchst“ (englisch „claim“). Laut Netlify-Doku werden unbeanspruchte Seiten nach einer Stunde gelöscht. Unsicher: Ob diese Stunde auch für Drop gilt, steht dort nicht genau. Darum lieber GitHub Pages.

---

## Teil 2 · Das Playables Interest Form ausfüllen (JETZT)

Mit diesem Formular sagst du YouTube: „Ich habe Spiele und möchte mitmachen.“ Das Formular ist auf Englisch.

Das Formular sagt selbst:
- Nur **fertige oder spielbare** Spiele einreichen, keine Ideen.
- Du bestätigst: **Dir gehören alle Rechte** am Spiel.
- YouTube antwortet **nicht auf jede** Einreichung. Wenn sie Interesse haben, melden sie sich.

24. Öffne https://developers.google.com/youtube/gaming/playables
25. Klick oben im Hinweis auf den Link **„Playables interest form“**. Er öffnet das Formular „Public Playables Interest Form“.
    (Direkter Link: https://docs.google.com/forms/d/e/1FAIpQLSdvdQ0lgIq2369aemj1O6w8R8FwGn9O5ARRGODDDUbVINCRJQ/viewform)
26. Feld **„E-Mail“**: Tippe deine E-Mail-Adresse. Auf diese Adresse kommt später die Antwort.
27. Feld **„Please acknowledge the following:“**: Setz den Haken bei **„I understand the bullet points listed above.“**
28. Feld **„How did you hear about YouTube Playables?“**: Wähle die Antwort, die für dich stimmt. Wenn nichts passt: **„Sonstiges:“** und kurz dazuschreiben.
29. Klick auf **„Weiter“**.
30. Jetzt kommt Seite 2.
    **Unsicher:** Seite 2 konnte ich nicht lesen. Sie erscheint erst, wenn Seite 1 ausgefüllt ist. Nimm für die Felder dort die passenden Texte aus der Tabelle unten.
31. Lies alles noch einmal durch.
32. Klick auf **„Senden“**. Das machst du selbst.

**Fertige Texte zum Einfügen** (Englisch, weil das Formular englisch ist). Stand 22.12.2026, fünf Spiele. Nimm nur die, zu denen es auf Seite 2 ein Feld gibt. **Lies jeden Text vorher durch: Du gibst die Angaben in deinem Namen ab.**

| Wenn das Feld fragt nach … | Text zum Einfügen |
|---|---|
| Name | *(dein Name)* |
| Company | `N/A` *(wenn du ohne Firma einreichst)* |
| Country | *(dein Land)* |
| Role | `Solo developer` |
| Kontakt / YouTube-Kanal | *(deine E-Mail und der Link zu deinem Kanal)* |
| Game title(s) | `UPDRAFT, DRIFTLINE, ROLL RUN, BOOMRIDGE, GATEBURST` |
| Number of games | `5` |
| Link zum Spiel | `https://mcdanico.github.io/Spiele/ONLINE-STELLEN/` |
| Genre | UPDRAFT: `Arcade, Platformer` · DRIFTLINE: `Racing, Arcade` · ROLL RUN: `Arcade, Racing` · BOOMRIDGE: `Strategy, Action` · GATEBURST: `Arcade, Strategy` |
| Description | `Five original HTML5 games built for short mobile sessions. UPDRAFT: an endless climbing jumper with combos. DRIFTLINE: 3D surfing on floating ramps above the clouds. ROLL RUN: a neon ball runner that keeps getting faster. BOOMRIDGE: turn-based tank duels on destructible cliffs. GATEBURST: steer a cannon, multiply your soldiers through gates and hold your neon wall against an endless horde.` |
| Development status | `All five games are playable in the browser today. Each one is about 0.4 MB or less, makes no external requests and works with touch, mouse and keyboard in portrait and landscape. English and German. A YouTube Playables SDK adapter (pause/resume, audio, cloud save, score) is prepared in each game and still has to be verified with the official test suite.` |
| Engine / Technology | `HTML5, JavaScript and Canvas/WebGL. No game engine.` |
| Rights / Ownership | `The games are my own projects, developed with AI-assisted coding tools. Graphics, music and sound effects are generated in code. The only third-party assets are two open-source fonts (Lilita One and Fredoka, SIL Open Font License). No brands or licensed characters.` |
| Monthly players | `New games, no player statistics yet.` *(nur, wenn das stimmt)* |
| Where published | `GitHub Pages only (link above).` *(ergänzen, falls du sie noch woanders veröffentlicht hast)* |
| Monetization | `YouTube ads only (interstitials between rounds, opt-in rewarded ads). No in-app purchases.` |
| Why Playables / Anything else | `The games are small, load fast and are easy to pick up with one finger. I would love to bring them to YouTube Playables.` |

ZOMBASTION ist nicht dabei, weil es noch nicht fertig ist.

---

## Teil 3 · Was nach der Freischaltung passiert (SPÄTER)

**Unsicher:** Die Doku sagt nicht genau, wie es nach dem Formular weitergeht. Sie sagt nur: Für die Veröffentlichung „sprich mit deinem Partner Manager“.

**Partner Manager**

33. Warte auf eine E-Mail von YouTube oder Google. Unsicher: Wie lange das dauert, steht nirgends.
34. Antworte deinem Partner Manager. Frag ihn: „Ist mein YouTube-Kanal für Playables freigeschaltet (onboarded)?“ Ohne das kommst du nicht ins Developer Portal.
35. Frag ihn auch, ob er besondere Regeln oder Verträge für dich hat. Die Doku sagt: Es kann zusätzliche Vereinbarungen geben.

**SDK einschalten**

Das SDK ist in den Spielen schon vorbereitet. Es ist aber ausgeschaltet, damit die Spiele offline laufen. Alle Stellen sind im Code mit `TODO SDK` markiert.

36. Öffne Claude Code im Ordner `SPIELSCHMIEDE`.
37. Schreib: „Schalte in PLAYABLES-ABGABE das YouTube SDK ein (die TODO-SDK-Zeile in index.html) und bau die ZIPs neu.“
38. Prüf danach, dass die fünf ZIP-Dateien ein neues Datum haben.

**Test Suite**

39. Öffne https://developers.google.com/youtube/gaming/playables/reference/test_suite_guide und lies die Anleitung.
40. Öffne die Test Suite: https://developers.google.com/youtube/gaming/playables/test_suite (sie ist auch im Developer Portal im Schritt „Test“ verlinkt, siehe Schritt 57).
41. Lass jedes Spiel durch die Test Suite laufen. Schick Claude alle Fehlermeldungen.

---

## Teil 4 · Das Developer Portal (SPÄTER)

Mach die Schritte 42 bis 69 für jedes Spiel einmal. Fang mit ROLL RUN an. Es ist am weitesten.

Du brauchst: Chrome, Edge oder Firefox, und einen YouTube-Kanal, der für Playables freigeschaltet ist.

**Spiel anlegen**

42. Öffne https://www.youtube.com/playables_portal
43. Melde dich mit dem Google-Konto deines YouTube-Kanals an. Das machst du selbst.
44. Klick auf **„Add a new game“**.
45. Du bist jetzt im Schritt **„Details“**. Lade die ZIP-Datei hoch, z. B. `PLAYABLES-ABGABE/ROLL_RUN/ROLL_RUN.zip`.
46. Wähle als Startdatei (englisch „entry point“): **`index.html`**.

**Texte, Bilder, Sprache, Werbung** (alles noch im Schritt „Details“)

47. **Titel:** aus `BESCHREIBUNG.txt`, Zeile „SPIELNAME“.
48. **Beschreibung:** aus `BESCHREIBUNG.txt`, Zeile „SHORT DESCRIPTION (English)“.
49. **Genre:** wie in der Tabelle in Teil 2.
50. **Publisher und Developer:** dein Name oder dein Kanalname.
51. **Vorschaubilder:** Lade für jedes verlangte Seitenverhältnis ein Bild hoch. Sie liegen in `PLAYABLES-ABGABE/<SPIEL>/vorschaubilder/`.
    - Nimm bei DRIFTLINE und ROLL RUN die Bilder `AUS_DEM_SPIEL_…`. Die sind echt aus dem Spiel.
    - Bei UPDRAFT gibt es bisher nur Platzhalter (`PLATZHALTER_…`). Lass von Claude vorher echte Bilder machen.
    - **Unsicher:** Die Doku nennt keine Bildgrößen. Ich habe 1:1 (1080×1080), 5:7 (1080×1512) und 16:9 (1920×1080) gemacht. Das Portal zeigt dir die echten Größen. Weichen sie ab, sag Claude die Zahlen.
    - Regel: kein Logo und kein Schriftzug auf den Bildern.
52. **Sprache:** Wähle **English**. Füge **German** als Übersetzung hinzu. Den deutschen Text findest du in `BESCHREIBUNG.txt`.
53. **Werbung (ad monetization):** Pre-Roll ist immer an und lässt sich nicht ausschalten. Lass **Interstitial** und **Rewarded** an. (Bei UPDRAFT erscheint diese Werbung nicht, weil das Spiel sie noch nicht aufruft. Du darfst sie trotzdem anlassen.)
54. **Accessibility (Barrierefreiheit):** Wähle nur, was wirklich stimmt. Falsche Angaben sind verboten. Wenn du unsicher bist, lass es leer.
55. Klick auf **„Next“**.
    Tipp: Mit **„Save and exit“** kannst du jederzeit speichern und später weitermachen.

**Testen** (Schritt „Test“)

56. Öffne den Vorschau-Link oder scanne den QR-Code mit dem Handy.
57. Klick auf den Link zur **Playables Test Suite** und lass sie laufen.
58. Teste das Spiel auf vier Arten: Computer-Browser, Handy-Browser, YouTube-App auf Android, YouTube-App auf iPhone.
59. Gib den Vorschau-Link niemandem weiter. Das verbieten die Regeln.
60. Klick auf **„Next“**.

**Altersfreigabe** (Schritt „Age rating“)

61. Tippe eine Kontakt-E-Mail-Adresse ein.
62. Wähle, dass du den **IARC-Fragebogen** ausfüllst. (Du hast noch keine Freigabe zum Importieren.)
63. Beantworte jede Frage ehrlich. In unseren Spielen gibt es keine Gewalt, kein Blut, keine Käufe und keinen Chat.
64. Klick auf **„Next“**.

**Einreichen und veröffentlichen** (Schritt „Review & publish“)

65. Lies die Liste der Bedingungen und bestätige sie.
66. Klick auf **„Submit for review“**.
    **Unsicher:** Du hast nach „Create release“ und „Submit for Certification“ gefragt. Diese Knöpfe stehen nicht in der Doku. Dort heißt der Knopf „Submit for review“. Falls du „Create release“ siehst, klick zuerst darauf.
67. Warte auf eine E-Mail. Sie kommt, wenn die Prüfung fertig ist. Unsicher: Wie lange das dauert, steht nicht in der Doku.
68. Steht im Portal **„Ready to publish“**, klick auf **„Publish“**. Jetzt ist dein Spiel auf YouTube.
69. Fang mit dem nächsten Spiel wieder bei Schritt 42 an. Pro Kanal dürfen höchstens 10 Spiele gleichzeitig in der Prüfung sein.

---

## Teil 5 · Was du tun kannst, wenn die Prüfung ablehnt (SPÄTER)

70. Schau im Portal, welches Ergebnis da steht:
    - **„Ready to publish, changes recommended“**: Du darfst veröffentlichen. YouTube empfiehlt aber Verbesserungen. Mach weiter mit Schritt 71, wenn du sie umsetzen willst.
    - **„Changes needed“**: Du musst etwas ändern. Weiter mit Schritt 71.
    - **Werbung „failed“**: Dann ist die Werbung für diese Version aus. Weiter mit Schritt 71.
71. Kopier die Begründung aus der E-Mail oder dem Portal.
72. Gib sie Claude mit dem Satz: „Die Prüfung hat [SPIEL] abgelehnt. Behebe das in PLAYABLES-ABGABE und bau die ZIP neu.“
73. Öffne im Portal dein Spiel und geh zum Schritt **„Details“**.
74. Lade die neue ZIP-Datei hoch.
75. Geh mit **„Next“** bis **„Review & publish“** und klick wieder auf **„Submit for review“**.
76. Wenn du nicht weiterkommst, frag hier nach:
    - Support: https://developers.google.com/youtube/gaming/playables/support/contact
    - Discord-Gruppe für Playables-Entwickler: https://discord.gg/eEFBtMswKT
    - deinen Partner Manager

Gut zu wissen:
- Willst du ein Spiel ändern, während es geprüft wird? Klick auf **„Cancel review“**. Dann ändern und neu einreichen.
- Jede Änderung wird wieder geprüft, auch wenn du nur den Text änderst.
- Spiele, die einem anderen Playable fast gleichen, können abgelehnt werden. Deine Spiele hast du selbst gebaut. Das ist gut.
