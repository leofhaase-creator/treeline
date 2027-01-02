"""Baut aus Kino-Szenen + Stimme fertige Hochkant-Videos.
Aufruf: python3 video/film.py <serie.json> <ordner_mit_szenen> <ordner_mit_stimmen> <ziel> [nur_dieses_video]
Szenen: beliebige mp4, deren Name mit 'szene' und der Nummer beginnt (szene-07-a.mp4). Mehrere Aufnahmen je Nummer sind gut."""
import difflib, json, pathlib, re, subprocess, sys, tempfile

serie, szdir, stdir, ziel = sys.argv[1], *map(pathlib.Path, sys.argv[2:5])
nur = sys.argv[5] if len(sys.argv) > 5 else None
hier = pathlib.Path(__file__).parent
W, H, FPS, ENDE = 1080, 1920, 30, 2.2
STIL = {  # längste Einstellung in s, Wörter je Einblendung, Farbe (BGR), Zoom je Sekunde
    "schnell": dict(lang=1.5, woerter=2, farbe="&H1E9BFF&", zoom=.05),
    "normal": dict(lang=2.4, woerter=3, farbe="&H1E9BFF&", zoom=.03),
    "ruhig": dict(lang=4.0, woerter=4, farbe="&H8FD3FF&", zoom=.015)}
ERSATZ = {1: [14, 12], 2: [3, 5], 3: [5, 2], 4: [3, 5], 5: [3, 6], 6: [5, 3], 7: [2, 8], 8: [7], 9: [10, 7], 10: [11, 3],
          11: [10, 13], 12: [1, 13], 13: [12, 1], 14: [1, 3], 15: [4, 2]}

def lauf(*a): subprocess.run([str(x) for x in a], check=True)
def dauer(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))
def hat_ton(p): return bool(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(p)]).strip())

szenen = {}
for p in sorted(szdir.rglob("*.mp4")):
    m = re.match(r"szene[-_ ]?(\d+)", p.stem, re.I)
    if m: szenen.setdefault(int(m[1]), []).append([p, dauer(p), 0.0])
assert szenen, "Keine Szenen gefunden"
fehlt = set()

def hole(nr, laenge, dreh):
    """Nächstes ungenutztes Stück der Szene, sonst Ersatzszene."""
    for n in [nr, *ERSATZ.get(nr, []), *szenen]:
        if n in szenen:
            if n != nr: fehlt.add(nr)
            auf = szenen[n]; auf = auf[dreh % len(auf):] + auf[:dreh % len(auf)]
            if n in (7, 8, 9): auf = auf[:1]  # Schuss, Flug und Röntgen gehören zur selben Aufnahme
            a = next((x for x in auf if x[2] + laenge <= x[1]), None)
            if a is None:
                a = max(auf, key=lambda x: x[1]); a[2] = 0.0
            start = a[2]; a[2] += laenge
            return a[0], start, a[1]

def glatt(w): return re.sub(r"[^a-z0-9äöüß]", "", w.lower())
def zeit(t): t = max(0, t); return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"

def wortzeiten(text, gehoert, ende):
    """Echter Text mit den Zeiten der Spracherkennung."""
    soll = text.split(); a = [glatt(w) for w in soll]; b = [glatt(x[0]) for x in gehoert]
    z = [None] * len(soll)
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal":
            for k in range(i2 - i1): z[i1 + k] = gehoert[j1 + k][1:]
        elif op == "replace":
            s, e = gehoert[j1][1], gehoert[j2 - 1][2]
            for k in range(i2 - i1): z[i1 + k] = [s + (e - s) * k / (i2 - i1), s + (e - s) * (k + 1) / (i2 - i1)]
    for k in range(len(z)):
        if z[k] is None:
            s = z[k - 1][1] if k else 0.0
            n = next((x[0] for x in z[k + 1:] if x), ende)
            z[k] = [s, max(s + .12, min(n, s + .5))]
    return [(w, *map(float, t)) for w, t in zip(soll, z)]

def baue(nr, name, v):
    st = STIL[v["stil"]]
    ton = next(stdir.glob(f"*_{name}.mp3")); info = json.load(open(ton.with_suffix(".json"), encoding="utf-8"))
    text = " ".join(t["text"] for t in v["teile"]); tl = dauer(ton)
    wz = wortzeiten(text, info["zeiten"], tl); ges = tl + .25 + ENDE
    # Schnittplan: jeder Satzteil bekommt seine Szenen, lange Stücke werden geteilt
    schnitte, i, t0 = [], 0, 0.0
    for n, teil in enumerate(v["teile"]):
        k = len(teil["text"].split()); i += k
        t1 = wz[i][1] - .06 if i < len(wz) else tl + .25
        d = t1 - t0; z = teil["szenen"]; anz = max(len(z), -(-d // st["lang"])); anz = int(max(1, min(anz, d // .7 or 1)))
        # Schnitte möglichst auf Wortanfänge legen
        kanten = [t0]
        for q in range(1, anz):
            soll = t0 + d * q / anz
            best = min((w[1] - .04 for w in wz), key=lambda x: abs(x - soll))
            kanten.append(best if abs(best - soll) < .35 and best - kanten[-1] > .6 else soll)
        kanten.append(t1)
        for q in range(anz):
            schnitte.append((z[q * len(z) // anz] if anz >= len(z) else z[q], kanten[q], kanten[q + 1]))
        t0 = t1
    for s in szenen.values():
        for a in s: a[2] = 0.0
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp); liste = []; bild0 = 0
        for q, (sz, a, b) in enumerate(schnitte):
            bild1 = round(b * FPS); n = bild1 - bild0; bild0 = bild1
            if n <= 0: continue
            p, s, voll = hole(sz, n / FPS, nr)
            z0 = 1.0 if q % 2 == 0 else 1.10  # abwechselnd nah und weit
            bew = f"{z0}+{st['zoom']}*on/{FPS}"
            vf = (f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},"
                  f"tpad=stop_mode=clone:stop_duration=6,scale=1620:2880,zoompan=z='{bew}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},setsar=1,format=yuv420p")
            out = tmp / f"s{q:02d}.mov"; args = ["ffmpeg", "-y", "-v", "error", "-ss", f"{s:.3f}", "-i", p]
            if not hat_ton(p): args += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
            args += ["-map", "0:v", "-map", "0:a" if hat_ton(p) else "1:a", "-vf", vf, "-af", "aresample=48000,apad,afade=t=in:d=0.03", "-frames:v", n, "-t", f"{n/FPS:.4f}",
                     "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-c:a", "pcm_s16le", "-ac", "2", out]
            lauf(*args); liste.append(out)
        letzt = tmp / "ende.mov"  # Endkarte: letztes Bild unscharf und dunkel, Logo darauf
        lauf("ffmpeg", "-y", "-v", "error", "-sseof", "-0.1", "-i", liste[-1], "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-i", hier / "logo.png",
             "-filter_complex", f"[0:v]trim=end_frame=1,loop=-1:1,setpts=N/{FPS}/TB,gblur=28,eq=brightness=-0.22:saturation=0.8[b];[2:v]scale=760:-1[l];[b][l]overlay=(W-w)/2:520,fps={FPS},format=yuv420p[v]",
             "-map", "[v]", "-map", "1:a", "-t", ENDE, "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-c:a", "pcm_s16le", letzt)
        liste.append(letzt); (tmp / "l.txt").write_text("".join(f"file '{p}'\n" for p in liste))
        # Einblendungen
        ev = []; g, f = st["woerter"], st["farbe"]
        haken_bis = min(wz[len(v["teile"][0]["text"].split()) - 1][2] + .1, 2.6)
        ev.append(f"Dialogue: 2,{zeit(0)},{zeit(haken_bis)},Haken,,0,0,0,,{{\\fscx115\\fscy115\\t(0,140,\\fscx100\\fscy100)}}{v['haken']}")
        ev.append(f"Dialogue: 1,{zeit(haken_bis)},{zeit(tl + .25)},Marke,,0,0,0,,{{\\fad(200,0)}}Gemacht fürs iPad")
        k = 0
        while k < len(wz):
            m = k + 1  # Gruppe endet bei Satzzeichen oder nach g Wörtern
            while m < len(wz) and m - k < g and not re.search(r"[.!?,:]$", wz[m - 1][0]): m += 1
            gr = wz[k:m]; bis = wz[m][1] if m < len(wz) and wz[m][1] - gr[-1][2] < .6 else gr[-1][2] + .2
            for x, w in enumerate(gr):
                e = gr[x + 1][1] if x + 1 < len(gr) else bis
                zeile = " ".join((f"{{\\c{f}}}{y[0]}{{\\c&HFFFFFF&}}" if y is w else y[0]) for y in gr).upper().replace("\\C&", "\\c&")
                if e > w[1]: ev.append(f"Dialogue: 3,{zeit(w[1])},{zeit(min(e, tl + .25))},Wort,,0,0,0,,{zeile}")
            k = m
        e0 = tl + .25
        ev.append(f"Dialogue: 4,{zeit(e0)},{zeit(ges)},Ende,,0,0,0,,{{\\fad(150,0)}}Gemacht fürs iPad\\N{{\\c{f}}}treeline-jagd.de{{\\c&HFFFFFF&}}\\N{{\\fs58}}Kostenlos im Browser spielen")
        (tmp / "t.ass").write_text(f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Haken,Montserrat Black,136,&H00FFFFFF,0,&H00101010,&H80000000,-1,0,0,0,100,100,0,0,1,9,3,8,90,90,330,1
Style: Wort,Montserrat Black,108,&H00FFFFFF,0,&H00101010,&H80000000,-1,0,0,0,100,100,0,0,1,8,2,2,110,110,640,1
Style: Marke,Montserrat SemiBold,74,&H00FFFFFF,0,&H50101010,&H50101010,0,0,0,0,100,100,1,0,3,14,0,8,90,90,290,1
Style: Ende,Montserrat ExtraBold,84,&H00FFFFFF,0,&H00101010,&H80000000,-1,0,0,0,100,100,0,0,1,6,2,8,70,70,1080,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
""" + "\n".join(ev) + "\n", encoding="utf-8")
        ziel.mkdir(parents=True, exist_ok=True); out = ziel / f"{name}.mp4"
        lauf("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", tmp / "l.txt", "-i", ton, "-filter_complex",
             f"[0:v]ass={tmp}/t.ass[v];[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={ges:.3f},asplit[s1][s2];"
             f"[0:a]volume=0.55,apad=whole_dur={ges:.3f}[g];[g][s1]sidechaincompress=threshold=0.03:ratio=8:attack=15:release=250[d];"
             f"[d][s2]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,afade=t=out:st={ges-.4:.3f}:d=0.4[a]",
             "-map", "[v]", "-map", "[a]", "-t", f"{ges:.3f}", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out)
    print(json.dumps({"video": name, "stil": v["stil"], "laenge_s": round(dauer(out), 1), "schnitte": len(schnitte), "mittel_s": round(sum(b - a for _, a, b in schnitte) / len(schnitte), 2)}, ensure_ascii=False), flush=True)

vs = json.load(open(serie, encoding="utf-8"))["videos"]
for nr, (name, v) in enumerate(vs.items()):
    if nur and nur != name: continue
    baue(nr, name, v)
if fehlt: print("Ersatz benutzt für Szenen:", sorted(fehlt))
