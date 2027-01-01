"""Malt ruhige Platzhalter-Hintergründe (bis echte Gemälde unter denselben Namen hochgeladen sind)."""
import math, random, pathlib
from PIL import Image, ImageDraw, ImageFilter

ZIEL = pathlib.Path(__file__).resolve().parents[2] / 'leopold-os' / 'bilder'
B = H = 1600

def mische(a, b, t): return tuple(int(x + (y - x) * t) for x, y in zip(a, b))

def verlauf(stufen):
    bild = Image.new('RGB', (1, H))
    for y in range(H):
        t = y / (H - 1)
        for (t0, f0), (t1, f1) in zip(stufen, stufen[1:]):
            if t0 <= t <= t1:
                bild.putpixel((0, y), mische(f0, f1, (t - t0) / (t1 - t0)))
                break
    return bild.resize((B, H))

def weich(bild, farbe, form, unschaerfe, deckung):
    """Legt eine Form weich und halbdurchsichtig auf."""
    maske = Image.new('L', (B, H), 0)
    form(ImageDraw.Draw(maske))
    maske = maske.filter(ImageFilter.GaussianBlur(unschaerfe)).point(lambda v: int(v * deckung))
    bild.paste(Image.new('RGB', (B, H), farbe), (0, 0), maske)

def pinsel(bild, n, laenge, dicke, streuung, winkel):
    """Pinselstriche in der Farbe des Untergrunds, leicht abgewandelt."""
    quelle = bild.copy(); d = ImageDraw.Draw(bild)
    for _ in range(n):
        x, y = random.randrange(B), random.randrange(H)
        f = quelle.getpixel((x, y)); k = random.uniform(-streuung, streuung)
        f = tuple(max(0, min(255, int(c + k))) for c in f)
        w = winkel(x, y) + random.uniform(-0.25, 0.25); l = laenge * random.uniform(0.5, 1.4)
        d.line([x, y, x + math.cos(w) * l, y + math.sin(w) * l], fill=f, width=max(1, int(dicke * random.uniform(0.6, 1.3))))

def wolken(bild, farbe, n, y0, y1, rx, ry, deckung):
    def form(d):
        for _ in range(n):
            x, y = random.uniform(-200, B), random.uniform(y0, y1); a = random.uniform(.4, 1)
            d.ellipse([x, y, x + rx * a, y + ry * a], fill=random.randint(90, 255))
    weich(bild, farbe, form, 38, deckung)

def kamm(y, hoehe, zacken, phase):
    return [(x, y + math.sin(x / zacken + phase) * hoehe + math.sin(x / (zacken * .37) + phase * 2) * hoehe * .35) for x in range(0, B + 20, 20)] + [(B, H), (0, H)]

def stadt():
    b = verlauf([(0, (58, 66, 88)), (.35, (176, 134, 92)), (.52, (222, 176, 112)), (.7, (130, 92, 62)), (1, (44, 30, 24))])
    wolken(b, (238, 204, 150), 60, 80, 620, 420, 140, .55)
    weich(b, (255, 224, 160), lambda d: d.ellipse([980, 520, 1240, 780], fill=255), 90, .8)
    weich(b, (120, 94, 88), lambda d: d.polygon(kamm(760, 40, 210, 1), fill=255), 5, .75)
    def bauten(d):
        for x, y, w in [(90, 690, 380), (640, 760, 270), (1060, 660, 430)]:
            d.polygon([(x - 20, y), (x + w / 2, y - 80), (x + w + 20, y)], fill=255)
            d.rectangle([x, y, x + w, y + 30], fill=255)
            for i in range(6): d.rectangle([x + 12 + i * (w - 50) / 5, y + 30, x + 38 + i * (w - 50) / 5, y + 290], fill=255)
            d.rectangle([x - 30, y + 290, x + w + 30, y + 340], fill=255)
        d.pieslice([470, 640, 650, 820], 180, 360, fill=255); d.rectangle([470, 730, 650, 1000], fill=255)
        d.rectangle([0, 990, B, H], fill=255)
    weich(b, (92, 62, 46), bauten, 2.5, .92)
    for _ in range(2600):
        y = random.triangular(1000, 1560, 1120); x = random.randrange(B); g = (y - 980) / 600
        f = random.choice([(196, 150, 100), (150, 72, 52), (88, 96, 120), (222, 196, 150), (52, 34, 28)])
        d = ImageDraw.Draw(b); r = 4 + g * 9
        d.ellipse([x - r, y - r * 2.4, x + r, y + r * 1.2], fill=mische(f, (40, 26, 20), random.uniform(.2, .6)))
    pinsel(b, 26000, 22, 6, 16, lambda x, y: .1 if y < 640 else 1.5)
    return b

def jagd():
    b = verlauf([(0, (74, 88, 104)), (.3, (168, 158, 128)), (.48, (214, 180, 118)), (.62, (108, 106, 66)), (1, (30, 30, 18))])
    wolken(b, (232, 214, 170), 55, 60, 560, 460, 150, .6)
    for y, f, h, z in [(760, (112, 118, 104), 60, 240), (880, (84, 90, 58), 55, 170), (1060, (58, 60, 34), 45, 260)]:
        weich(b, f, lambda d: d.polygon(kamm(y, h, z, y), fill=255), 3, .95)
        weich(b, (220, 200, 150), lambda d: d.rectangle([0, y + 60, B, y + 120], fill=255), 45, .22)
    def baum(d, x, y, g):
        d.rectangle([x - g * .04, y - g * .2, x + g * .04, y], fill=255)
        for i in range(6):
            w = g * (.34 - i * .045); o = y - g * .15 - i * g * .14
            d.polygon([(x - w, o), (x, o - g * .25), (x + w, o)], fill=255)
    def wald(d):
        for _ in range(70):
            x = random.choice([random.uniform(-40, 420), random.uniform(1200, 1640)]); baum(d, x, random.uniform(950, 1340), random.uniform(180, 430))
        for _ in range(60): baum(d, random.uniform(0, B), random.uniform(840, 930), random.uniform(50, 110))
    weich(b, (28, 36, 24), wald, 1.6, .93)
    pinsel(b, 30000, 20, 5, 18, lambda x, y: 0 if y < 700 else -1.4)
    return b

def sturm():
    b = verlauf([(0, (22, 30, 46)), (.25, (60, 76, 96)), (.45, (146, 158, 160)), (.55, (46, 76, 90)), (1, (8, 20, 32))])
    wolken(b, (20, 28, 42), 80, -60, 560, 520, 220, .75)
    wolken(b, (184, 190, 184), 26, 420, 700, 380, 110, .55)
    weich(b, (226, 222, 196), lambda d: d.polygon([(900, 300), (1080, 300), (1330, 860), (940, 860)], fill=255), 70, .38)
    for i in range(12):
        y = 860 + i * i * 5.4 + i * 14
        f = mische((62, 104, 112), (8, 24, 38), i / 12)
        punkte = kamm(y, 16 + i * 6, 70 + i * 16, i * 1.9)
        weich(b, f, lambda d: d.polygon(punkte, fill=255), 2, .93)
        weich(b, (186, 208, 206), lambda d: d.line(punkte[:-2], fill=255, width=5 + i), 5, .38)
    def schiff(d):
        d.polygon([(470, 880), (650, 905), (625, 945), (500, 935)], fill=255)
        for x in (520, 590):
            d.line([x, 900, x + 18, 720], fill=255, width=7)
            d.polygon([(x + 14, 735), (x + 70, 790), (x + 8, 850)], fill=200)
    weich(b, (16, 18, 24), schiff, 1.2, .95)
    pinsel(b, 30000, 28, 5, 15, lambda x, y: .35 if y < 860 else math.sin(x / 90) * .35)
    return b

def nacht():
    b = verlauf([(0, (6, 10, 28)), (.5, (20, 34, 70)), (.74, (52, 72, 108)), (.8, (18, 28, 46)), (1, (4, 8, 16))])
    for f, deck in [((92, 104, 160), .34), ((150, 150, 190), .2)]:
        def band(d):
            for _ in range(240):
                t = random.random(); x = t * B + random.gauss(0, 70); y = 1000 - t * 900 + random.gauss(0, 90); r = random.uniform(20, 90)
                d.ellipse([x - r, y - r, x + r, y + r], fill=random.randint(60, 200))
        weich(b, f, band, 42, deck)
    pinsel(b, 16000, 24, 6, 8, lambda x, y: math.sin(x / 210) * .8 + math.cos(y / 170) * .6)
    d = ImageDraw.Draw(b)
    for _ in range(1500):
        x, y = random.randrange(B), random.triangular(0, 1150, 0); r = random.choice([.6, .8, 1, 1, 1.4, 2.2])
        d.ellipse([x - r, y - r, x + r, y + r], fill=mische((120, 140, 190), (255, 248, 230), random.random()))
    weich(b, (255, 240, 205), lambda d: d.ellipse([1230, 180, 1350, 300], fill=255), 30, .45)
    weich(b, (244, 234, 206), lambda d: d.ellipse([1262, 212, 1318, 268], fill=255), 2, 1)
    weich(b, (6, 12, 22), lambda d: d.polygon(kamm(1250, 70, 260, 2), fill=255), 2.5, 1)
    return b

if __name__ == '__main__':
    ZIEL.mkdir(parents=True, exist_ok=True)
    for name, mal in [('stadt', stadt), ('jagd', jagd), ('sturm', sturm), ('nacht', nacht)]:
        random.seed(name)
        pfad = ZIEL / f'{name}.jpg'
        mal().filter(ImageFilter.GaussianBlur(.8)).save(pfad, quality=78, optimize=True, progressive=True)
        print(name, pfad.stat().st_size // 1024, 'KB')
