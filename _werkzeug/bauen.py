"""Baut die Abgabe-Kopien von UPDRAFT, DRIFTLINE und ROLL RUN.

    python3 PLAYABLES-ABGABE/_werkzeug/bauen.py

Die Originalordner werden nur GELESEN, nie verändert.

Pro Spiel:
  1. Kopie von index.html, css/, fonts/, src/ in einen Arbeitsordner (ohne lokale
     Test-Helfer: SDK-Mock, Mock-Bestenliste, claude.ai-Bestenliste).
  2. Schriften lokal (UPDRAFT lud sie von Google Fonts).
  3. Stellen für das YouTube SDK mit "TODO SDK" markiert, nichts eingebaut.
     Das SDK-Skript von youtube.com ist in index.html auskommentiert.
  4. Alle JavaScript-Module mit `deno bundle` zu EINER Datei game.js zusammengefasst
     (nicht verschleiert, nicht minifiziert). So läuft das Spiel per Doppelklick auf
     index.html, ohne lokalen Server (Browser blockieren Module bei file://).
  5. Ergebnis in PLAYABLES-ABGABE/<SPIEL>/spiel/ und <SPIEL>.zip (index.html direkt
     in der ZIP), dazu eine Kopie für den öffentlichen Link in ONLINE-STELLEN/.
  6. Prüfungen: fremde Adressen, Dateinamen, Dateigrößen, navigator.language.
"""
import os
import re
import shutil
import subprocess
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ABGABE = os.path.dirname(HERE)
ROOT = os.path.dirname(ABGABE)          # SPIELSCHMIEDE
WORK = os.path.join(HERE, '_arbeit')    # Zwischenstand, wird jedes Mal neu angelegt
ONLINE = os.path.join(ABGABE, 'ONLINE-STELLEN')

GAMES = [
    # (Ordner im Original, Name in der Abgabe, Ordner online)
    ('UPDRAFT', 'UPDRAFT', 'updraft'),
    ('DRIFTLINE', 'DRIFTLINE', 'driftline'),
    ('ROLL_RUN', 'ROLL_RUN', 'roll-run'),
]
SKIP_FILES = {'mock.js', 'mock-board.js', 'artifact-board.js'}
NAME_OK = re.compile(r'^[A-Za-z0-9_.\-]+$')
SOFT_FILE_LIMIT = 512 * 1024

SDK_TAG = '<script src="https://www.youtube.com/game_api/v1"></script>'
SDK_HTML_TODO = (
    '<!-- TODO SDK: Hier muss das YouTube-Playables-SDK als ERSTES Skript geladen werden,\n'
    '       vor allem Spielcode. Laut Doku (developers.google.com/youtube/gaming/playables/reference/getting_started):\n'
    '       <script src="https://www.youtube.com/game_api/v1"></script>\n'
    '       Für die Offline-/Web-Version ist es absichtlich ausgeschaltet. Erst nach der Freischaltung einschalten. -->'
)

# Stellen im Spielcode: (Regex auf den Zeilenanfang nach Einrückung, Text des Markers)
MARKERS = [
    (r'.*platform\.firstFrameReady\(', 'Spiel bereit (1/2): firstFrameReady – erstes Bild mit Ladebildschirm ist sichtbar'),
    (r'.*platform\.gameReady\(', 'Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist'),
    (r'.*platform\.onPause\(', 'Pause: YouTube pausiert – Spielschleife, Musik und Zeichnen anhalten'),
    (r'.*platform\.onResume\(', 'Weiter: YouTube setzt fort – Spiel wieder starten'),
    (r'.*platform\.sendScore\(', 'Spielstand senden: Bestwert an YouTube (sendScore)'),
    (r'.*platform\.saveData\(', 'Speichern: Spielstand in die YouTube-Cloud (saveData), erst nach loadData'),
    (r'.*platform\.loadData\(', 'Laden: Spielstand aus der YouTube-Cloud (loadData)'),
    (r'.*platform\.getLanguage\(', 'Sprache: kommt von YouTube (getLanguage), nie navigator.language'),
    (r'.*platform\.isAudioEnabled\(', 'Ton: YouTube-Stummschaltung beachten (isAudioEnabled)'),
    (r'.*platform\.onAudioEnabledChange\(', 'Ton: auf YouTube-Stummschaltung reagieren (onAudioEnabledChange)'),
    (r'.*platform\.showInterstitial\(', 'Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)'),
    (r'.*platform\.showRewarded\(', 'Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)'),
]
FILE_HEAD_MARKERS = {
    'youtube.js': 'Adapter zum YouTube-SDK (ytgame). Nach der Freischaltung mit der offiziellen Test Suite prüfen.',
    'youtube-board.js': 'Bestenliste auf YouTube: Bestwert per sendScore senden.',
    'platform.js': 'Hier wird entschieden: echtes YouTube-SDK (ytgame) oder Spiel ohne YouTube.',
}

STANDALONE = '''
function createStandalonePlatform() {
  const none = () => () => {};
  return {
    name: 'standalone', isPlayables: false,
    firstFrameReady() {}, gameReady() {},
    loadData: async () => null, saveData: async () => {},
    isAudioEnabled: () => true, onAudioEnabledChange: none, onPause: none, onResume: none,
    getLanguage: async () => 'en',
    sendScore: async () => {}, showInterstitial: async () => {}, showRewarded: async () => false,
    logError() {}, logWarning() {},
  };
}
'''


def copy_sources(src_game, dst):
    if os.path.isdir(dst):
        shutil.rmtree(dst)
    os.makedirs(dst)
    shutil.copy2(os.path.join(src_game, 'index.html'), dst)
    for folder in ('css', 'fonts', 'src'):
        s = os.path.join(src_game, folder)
        if not os.path.isdir(s):
            continue
        for dirpath, _, names in os.walk(s):
            for n in names:
                if n in SKIP_FILES or n.startswith('.'):
                    continue
                rel = os.path.relpath(os.path.join(dirpath, n), src_game)
                os.makedirs(os.path.dirname(os.path.join(dst, rel)), exist_ok=True)
                shutil.copy2(os.path.join(src_game, rel), os.path.join(dst, rel))


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def write(p, text):
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text)


def patch_updraft(dst):
    # Schriften lokal statt Google Fonts (gleiche Schriften wie DRIFTLINE/ROLL RUN).
    os.makedirs(os.path.join(dst, 'fonts'), exist_ok=True)
    for f in ('Fredoka-latin.woff2', 'LilitaOne-latin.woff2'):
        shutil.copy2(os.path.join(ROOT, 'DRIFTLINE', 'fonts', f), os.path.join(dst, 'fonts', f))
    html = read(os.path.join(dst, 'index.html'))
    html = re.sub(r'\s*<link rel="preconnect"[^>]*>', '', html)
    html = re.sub(r'\s*<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>', '', html)
    write(os.path.join(dst, 'index.html'), html)
    css_p = os.path.join(dst, 'css', 'style.css')
    css = read(css_p)
    css = ("@font-face { font-family: 'Lilita One'; src: url('../fonts/LilitaOne-latin.woff2') format('woff2'); font-display: swap; }\n"
           "@font-face { font-family: 'Fredoka'; src: url('../fonts/Fredoka-latin.woff2') format('woff2'); font-weight: 300 700; font-display: swap; }\n"
           + css)
    write(css_p, css)
    # Plattform: ohne Mock (Test-Helfer) – außerhalb von YouTube läuft das Spiel ohne Speichern.
    p = os.path.join(dst, 'src', 'platform', 'platform.js')
    t = read(p)
    t = t.replace("import { createMockPlatform } from './mock.js';\n", '')
    t = t.replace('return createMockPlatform();', 'return createStandalonePlatform();')
    t += STANDALONE
    write(p, t)


def patch_dynamic_imports(dst):
    """Entfernte Test-Helfer werden nicht mehr nachgeladen (sie liegen nicht im Paket)."""
    for dirpath, _, names in os.walk(os.path.join(dst, 'src')):
        for n in names:
            if not n.endswith('.js'):
                continue
            p = os.path.join(dirpath, n)
            t = read(p)
            t2 = re.sub(r"import\('\./(?:platform/)?(?:mock|mock-board|artifact-board)\.js'\)",
                        "Promise.reject(new Error('not in this package'))", t)
            if t2 != t:
                write(p, t2)


def add_markers(dst):
    count = 0
    for dirpath, _, names in os.walk(os.path.join(dst, 'src')):
        for n in names:
            if not n.endswith('.js'):
                continue
            p = os.path.join(dirpath, n)
            lines = read(p).split('\n')
            out = []
            in_platform_dir = os.path.basename(dirpath) == 'platform'
            head_marker = FILE_HEAD_MARKERS.get(n) if in_platform_dir else None
            for line in lines:
                if head_marker and re.match(r'^export (async )?function \w+\(.*\{\s*$', line):
                    # Marker als String-Anweisung im Funktionskörper: überlebt das Bündeln
                    # und wird danach zum Kommentar.
                    out.append(line)
                    out.append(f"  'TODO_SDK: {head_marker}';")
                    head_marker = None
                    count += 1
                    continue
                if not in_platform_dir:
                    for rx, text in MARKERS:
                        if re.match(rx, line) and not line.lstrip().startswith(('//', '*')):
                            indent = re.match(r'\s*', line).group(0)
                            out.append(f"{indent}'TODO_SDK: {text}';")
                            count += 1
                            break
                out.append(line)
            write(p, '\n'.join(out))
    return count


def bundle(dst):
    out = os.path.join(dst, 'game.js')
    r = subprocess.run(['deno', 'bundle', '--no-config', '--format', 'iife', '--platform', 'browser',
                        os.path.join(dst, 'src', 'main.js'), '-o', out],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stdout, r.stderr)
        sys.exit('Bündeln fehlgeschlagen')
    js = read(out)
    def unescape(m):
        text = re.sub(r'\\u([0-9a-fA-F]{4})', lambda u: chr(int(u.group(1), 16)), m.group(1))
        text = re.sub(r'\\x([0-9a-fA-F]{2})', lambda u: chr(int(u.group(1), 16)), text)
        return '// TODO SDK: ' + text
    js = re.sub(r'"TODO_SDK: ([^"]*)";', unescape, js)
    head = ('// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).\n'
            '// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.\n'
            '"use strict";\n')
    write(out, head + js)
    shutil.rmtree(os.path.join(dst, 'src'))
    return js.count('// TODO SDK')


def patch_html(dst):
    p = os.path.join(dst, 'index.html')
    html = read(p)
    if SDK_TAG in html:
        html = re.sub(r'\s*<!-- YouTube Playables SDK[^>]*-->', '', html)
        html = html.replace(SDK_TAG, SDK_HTML_TODO)
    else:  # UPDRAFT hatte das SDK-Skript noch nicht
        html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  ' + SDK_HTML_TODO, 1)
    html = html.replace('<script type="module" src="src/main.js"></script>', '<script src="game.js"></script>')
    write(p, html)


def check(dst):
    problems, total, files = [], 0, []
    for dirpath, _, names in os.walk(dst):
        for n in names:
            p = os.path.join(dirpath, n)
            rel = os.path.relpath(p, dst)
            files.append(rel)
            size = os.path.getsize(p)
            total += size
            for part in rel.split(os.sep):
                if not NAME_OK.match(part):
                    problems.append(f'Dateiname nicht erlaubt: {rel}')
            if size > SOFT_FILE_LIMIT:
                problems.append(f'Datei über 512 KiB (Empfehlung): {rel} ({size // 1024} KiB)')
            if rel.endswith(('.js', '.html', '.css')):
                text = read(p)
                code = re.sub(r'<!--.*?-->', '', text, flags=re.S)
                code = '\n'.join(l for l in code.split('\n') if not l.lstrip().startswith('//'))
                for url in re.findall(r'https?://[^\s"\'`)<>]+', code):
                    if 'www.w3.org' in url:  # SVG-Namensraum, kein Netzaufruf
                        continue
                    problems.append(f'Fremde Adresse in {rel}: {url}')
                if 'navigator.language' in code:
                    problems.append(f'navigator.language in {rel}')
                if re.search(r'(src|href)=["\']/', code):
                    problems.append(f'Absoluter Pfad in {rel}')
    return problems, total, sorted(files)


def make_zip(dst, zip_path, files):
    if os.path.exists(zip_path):
        os.remove(zip_path)
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
        for rel in files:
            z.write(os.path.join(dst, rel), rel)


def main():
    os.makedirs(WORK, exist_ok=True)
    all_ok = True
    report = []
    for orig, name, online in GAMES:
        src_game = os.path.join(ROOT, orig)
        work = os.path.join(WORK, name)
        copy_sources(src_game, work)
        if name == 'UPDRAFT':
            patch_updraft(work)
        patch_dynamic_imports(work)
        add_markers(work)
        n_markers = bundle(work)
        patch_html(work)
        problems, total, files = check(work)

        target = os.path.join(ABGABE, name, 'spiel')
        if os.path.isdir(target):
            shutil.rmtree(target)
        shutil.copytree(work, target)
        zip_path = os.path.join(ABGABE, name, f'{name}.zip')
        make_zip(target, zip_path, files)
        web = os.path.join(ONLINE, online)
        if os.path.isdir(web):
            shutil.rmtree(web)
        shutil.copytree(work, web)

        line = (f'{name}: {len(files)} Dateien, Ordner {total / 1024 / 1024:.2f} MB, '
                f'ZIP {os.path.getsize(zip_path) / 1024 / 1024:.2f} MB, {n_markers} TODO-SDK-Stellen in game.js')
        print(line)
        report.append(line)
        for p in problems:
            print('   PROBLEM:', p)
            all_ok = False
    shutil.rmtree(WORK)
    print('Alle Prüfungen bestanden.' if all_ok else 'Es gibt Probleme (siehe oben).')


if __name__ == '__main__':
    main()
