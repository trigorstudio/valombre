"""Détourage des portraits : fond noir uni -> transparence, rognage, PNG.

Usage : python tools/detour.py
Entrée  : tools/gen/portraits_raw/<id>.jpg
Sortie  : public/assets/portraits/<id>.png (détouré, rogné, max 900px haut)
"""
import os
import sys
from PIL import Image, ImageFilter

RAW_DIR = os.path.join(os.path.dirname(__file__), "gen", "portraits_raw")
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "portraits")
MAX_H = 900


def detour(path: str, out: str):
    img = Image.open(path).convert("RGB")
    px = img.load()
    w, h = img.size

    # luminance -> alpha : noir pur = transparent, sujet clair = opaque
    alpha = Image.new("L", (w, h))
    ap = alpha.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            lum = max(r, g, b)
            # seuil doux : <18 transparent, >60 opaque, dégradé entre
            a = 0 if lum <= 18 else 255 if lum >= 60 else int((lum - 18) * 255 / 42)
            ap[x, y] = a

    # lissage léger des contours
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.2))

    rgba = img.convert("RGBA")
    rgba.putalpha(alpha)

    # rogne sur la boîte opaque
    bbox = alpha.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)

    # limite la taille
    if rgba.height > MAX_H:
        ratio = MAX_H / rgba.height
        rgba = rgba.resize((int(rgba.width * ratio), MAX_H), Image.LANCZOS)

    rgba.save(out, "PNG")
    return rgba.size


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    files = sorted(f for f in os.listdir(RAW_DIR) if f.endswith(".jpg"))
    if not files:
        print("aucune image dans", RAW_DIR)
        return 1
    for f in files:
        name = f[:-4]
        size = detour(os.path.join(RAW_DIR, f), os.path.join(OUT_DIR, name + ".png"))
        print(name, "->", size)
    return 0


if __name__ == "__main__":
    sys.exit(main())
