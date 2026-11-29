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
    from collections import deque

    img = Image.open(path).convert("RGB")
    px = img.load()
    w, h = img.size
    lum = [[max(px[x, y]) for x in range(w)] for y in range(h)]

    # flood-fill depuis les bords : seul le fond sombre connecté devient transparent
    # (les zones sombres du personnage — vêtements, ombres — restent opaques)
    BG_LUM = 45
    bg = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if lum[y][x] <= BG_LUM and not bg[y][x]:
                bg[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if lum[y][x] <= BG_LUM and not bg[y][x]:
                bg[y][x] = True
                q.append((x, y))
    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx] and lum[ny][nx] <= BG_LUM:
                bg[ny][nx] = True
                q.append((nx, ny))

    # érode le halo de rim light : pixels sombres adjacents au fond -> fond (2 passes)
    for _ in range(2):
        grow = []
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                if not bg[y][x] and lum[y][x] <= 80 and (
                    bg[y - 1][x] or bg[y + 1][x] or bg[y][x - 1] or bg[y][x + 1]
                ):
                    grow.append((x, y))
        for x, y in grow:
            bg[y][x] = True

    # supprime les poussières JPEG : pixel isolé entouré de fond -> fond
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if not bg[y][x] and bg[y - 1][x] and bg[y + 1][x] and bg[y][x - 1] and bg[y][x + 1]:
                bg[y][x] = True

    alpha = Image.new("L", (w, h))
    ap = alpha.load()
    for y in range(h):
        for x in range(w):
            ap[x, y] = 0 if bg[y][x] else 255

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
