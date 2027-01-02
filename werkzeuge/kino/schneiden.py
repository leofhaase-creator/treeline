#!/usr/bin/env python3
"""Aufnahme aus dem Kino-Modus in einzelne Hochkant-Videos schneiden.

    python3 werkzeuge/kino/schneiden.py aufnahme.mp4 [--aus ordner]

Sucht die Markenbilder (weißer Rahmen, 16 Felder), schneidet den schwarzen Rand und die Marken weg
und legt je Szene eine Datei mit 1080×1920, H.264 und Ton ab, dazu szenen.json. Braucht ffmpeg und numpy.
"""
import argparse, json, os, subprocess, sys
import numpy as np

FPS = 30          # Abtastung zum Suchen der Marken (arbeitet mit Zeitstempeln, auch bei schwankender Bildrate)
BREITE = 480      # Suchbilder verkleinert
NAMEN = {1: 'flug', 2: 'fernglas', 3: 'nebelhirsch', 4: 'sauen', 5: 'damhirsch', 6: 'rehbock', 7: 'zielfernrohr',
         8: 'kugelflug', 9: 'roentgen', 10: 'trophaee', 11: 'lodge', 12: 'fahrt', 13: 'bau', 14: 'monate', 15: 'wildkamera'}


def probe(pfad):
    r = subprocess.run(['ffprobe', '-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', pfad],
                       capture_output=True, text=True, check=True)
    d = json.loads(r.stdout)
    v = next(s for s in d['streams'] if s['codec_type'] == 'video')
    w, h = int(v['width']), int(v['height'])
    dreh = 0
    for s in v.get('side_data_list', []):
        dreh = int(s.get('rotation', dreh))
    if abs(dreh) % 180 == 90:      # iPad-Aufnahmen tragen die Drehung oft nur als Vermerk
        w, h = h, w
    return w, h, any(s['codec_type'] == 'audio' for s in d['streams']), float(d['format'].get('duration', 0))


def bilder(pfad, w, h):
    kw = min(BREITE, w)
    kh = int(round(h * kw / w / 2)) * 2
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', pfad, '-map', '0:v:0', '-vf',
                          f'fps={FPS},scale={kw}:{kh}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    i = 0
    while True:
        roh = p.stdout.read(kw * kh)
        if len(roh) < kw * kh:
            break
        yield i / FPS, np.frombuffer(roh, np.uint8).reshape(kh, kw), w / kw
        i += 1
    p.wait()


def marke(b):
    """Ist das ein Markenbild? Dann (szene, zahl, (x0, y0, x1, y1)), sonst None."""
    hell = b > 170
    if hell.mean() < 0.02:
        return None
    # Rahmen: Spalten, die fast auf ganzer Höhe hell sind (eine Statusleiste reicht dafür nicht)
    spalten = np.where(hell.mean(axis=0) > 0.5)[0]
    if len(spalten) < 4:
        return None
    x0, x1 = int(spalten[0]), int(spalten[-1]) + 1
    if x1 - x0 < b.shape[1] * 0.25:
        return None
    zeilen = np.where(hell[:, x0:x1].mean(axis=1) > 0.85)[0]
    if len(zeilen) < 4:
        return None
    y0, y1 = int(zeilen[0]), int(zeilen[-1]) + 1
    w, h = x1 - x0, y1 - y0
    if not 1.5 < h / w < 2.05:
        return None

    def feld(fx, fy, r):
        cx, cy = x0 + fx, y0 + fy
        return float(b[int(cy - r):int(cy + r) + 1, int(cx - r):int(cx + r) + 1].mean())

    # innen neben dem Rahmen muss es schwarz sein
    for fx, fy in ((w * .07, h * .1), (w * .93, h * .1), (w * .07, h * .5), (w * .93, h * .5), (w * .5, h * .06)):
        if feld(fx, fy, w * .015) > 70:
            return None
    bits = 0
    for i in range(16):
        v = feld(w * (.12 + (i % 4) * .195 + .0875), h * .22 + (i // 4) * w * .195 + w * .0875, w * .04)
        if 80 < v < 170:
            return None
        bits = (bits << 1) | (1 if v >= 170 else 0)
    n, z, pruef = bits >> 12, (bits >> 4) & 255, bits & 15
    if pruef != (n + (z >> 4) + (z & 15) + 5) & 15 or z == 0:
        return None
    return n, z, (x0, y0, x1, y1)


def suchen(pfad, w, h):
    """Liste der Marken-Blöcke: Anfang, Ende (Zeit nach dem letzten Bild), Szene, Zahl, Rechteck in Originalpixeln."""
    bloecke, ende = [], 0.0
    for t, b, mass in bilder(pfad, w, h):
        ende = t + 1 / FPS
        m = marke(b)
        if not m:
            continue
        n, z, r = m
        r = tuple(v * mass for v in r)
        l = bloecke[-1] if bloecke else None
        if l and l['n'] == n and l['z'] == z and t - l['bis'] < 0.2:
            l['bis'] = t + 1 / FPS
            l['r'].append(r)
        else:
            bloecke.append({'von': t, 'bis': t + 1 / FPS, 'n': n, 'z': z, 'r': [r]})
    return [k for k in bloecke if k['bis'] - k['von'] >= 0.15], ende


def schneiden(pfad, aus):
    w, h, ton, dauer = probe(pfad)
    bloecke, ende = suchen(pfad, w, h)
    if not bloecke:
        sys.exit('Keine Marke gefunden. Ist das eine Aufnahme aus dem Kino-Modus?')
    os.makedirs(aus, exist_ok=True)
    liste = []
    for i, k in enumerate(bloecke):
        if k['n'] == 0:
            continue
        von = k['bis'] + 0.05                       # ein Hauch Abstand, damit kein Markenbild mitkommt
        bis = (bloecke[i + 1]['von'] - 0.05) if i + 1 < len(bloecke) else ende
        if i + 1 >= len(bloecke):
            print(f'Szene {k["n"]}: Aufnahme endet ohne Endmarke – bis zum Schluss genommen')
        if bis - von < 1.0:
            print(f'Szene {k["n"]} (Zahl {k["z"]}): zu kurz oder abgebrochen – übersprungen')
            continue
        x0, y0, x1, y1 = np.median(np.array(k['r']), axis=0)
        x0, y0 = int(np.ceil(x0)), int(np.ceil(y0))
        cw, ch = int(x1) - x0, int(y1) - y0
        cw -= cw % 2
        ch -= ch % 2
        name = f'{len(liste) + 1:02d}_szene{k["n"]:02d}_{NAMEN.get(k["n"], "szene")}_{k["z"]}.mp4'
        cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', f'{von:.3f}', '-i', pfad, '-t', f'{bis - von:.3f}', '-map', '0:v:0',
               '-vf', f'crop={cw}:{ch}:{x0}:{y0},scale=1080:1920:flags=lanczos,setsar=1,fps=60',
               '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p']
        if ton:
            cmd += ['-map', '0:a:0', '-c:a', 'aac', '-b:a', '160k']
        cmd += ['-movflags', '+faststart', os.path.join(aus, name)]
        subprocess.run(cmd, check=True)
        liste.append({'datei': name, 'szene': k['n'], 'name': NAMEN.get(k['n']), 'startzahl': k['z'],
                      'von': round(von, 3), 'dauer': round(bis - von, 3)})
        print(f'{name}  {bis - von:.1f} s')
    with open(os.path.join(aus, 'szenen.json'), 'w', encoding='utf-8') as f:
        json.dump({'quelle': os.path.basename(pfad), 'ton': ton, 'szenen': liste}, f, ensure_ascii=False, indent=2)
    print(f'{len(liste)} Szenen in {aus}')
    return liste


if __name__ == '__main__':
    a = argparse.ArgumentParser(description='Kino-Aufnahme in Szenen schneiden')
    a.add_argument('video')
    a.add_argument('--aus', help='Ausgabeordner (Standard: <video>_szenen)')
    o = a.parse_args()
    schneiden(o.video, o.aus or os.path.splitext(o.video)[0] + '_szenen')
