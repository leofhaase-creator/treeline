#!/usr/bin/env python3
"""Bilder für den Bericht: Raster aus Einzelbildern, JPG, jede Datei unter 150 KB.
Aufruf: bildpaar.py <ausgabe.jpg> <spalten> <beschriftung|-> <bild1> [<bild2> …]   (Beschriftungen mit | getrennt, eine je Bild, oder -)
Schneidet bei Prüfseiten-Bildern die Leiste oben und den Lizenztext unten weg (--roh lässt das Bild unverändert, steht als erstes Wort der Beschriftung 'roh:')."""
import sys
from PIL import Image, ImageDraw, ImageFont
out, cols, lab = sys.argv[1], int(sys.argv[2]), sys.argv[3]
files = sys.argv[4:]
labels = [] if lab == '-' else lab.split('|')
raw = bool(labels) and labels[0].startswith('roh:')
if raw: labels[0] = labels[0][4:]
ims = []
for f in files:
    im = Image.open(f).convert('RGB')
    if not raw and im.height >= 700:        # Prüfseite 1180×820: Leiste und Lizenztext weg
        im = im.crop((0, 98, im.width, 688))
    ims.append(im)
tw = 590 if cols > 1 else 900
ims = [im.resize((tw, round(im.height * tw / im.width)), Image.LANCZOS) for im in ims]
rows = (len(ims) + cols - 1) // cols
rh = [max(im.height for im in ims[r*cols:(r+1)*cols]) for r in range(rows)]
sheet = Image.new('RGB', (tw * cols, sum(rh)), (30, 24, 18))
y = 0
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except Exception: font = ImageFont.load_default()
for r in range(rows):
    for c in range(cols):
        i = r*cols + c
        if i >= len(ims): continue
        sheet.paste(ims[i], (c*tw, y))
        if i < len(labels) and labels[i]:
            d = ImageDraw.Draw(sheet); w = d.textlength(labels[i], font=font)
            d.rectangle((c*tw+6, y+6, c*tw+6+w+14, y+32), fill=(0, 0, 0))
            d.text((c*tw+13, y+9), labels[i], fill=(255, 240, 210), font=font)
    y += rh[r]
for q in (80, 74, 68, 62, 56, 50):
    sheet.save(out, 'JPEG', quality=q, optimize=True)
    import os
    if os.path.getsize(out) < 150*1024: break
print(out, os.path.getsize(out)//1024, 'KB')
