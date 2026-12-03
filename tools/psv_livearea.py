#!/usr/bin/env python3
"""PS Vita LiveArea images for the NX Zoo apps.

usage: python3 tools/psv_livearea.py <AppDir> [<AppDir> ...]   (e.g. ../NiuTV)

Writes <AppDir>/psv/sce_sys/{icon0,pic0}.png and livearea/contents/{bg,startup}.png
from the app icon (resources/icon/icon.png) and the bundled Noto Sans SC font.
The Vita wants 8-bit palette PNGs at exactly these sizes.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

GRAPHITE = (0x1E, 0x20, 0x24)
PAPER = (0xEC, 0xE8, 0xE1)
APPS = {
    "VidFox": ("影狐", "VidFox", (0xC8, 0x67, 0x3F)),
    "Comicat": ("漫猫", "Comicat", (0x8F, 0x81, 0xCF)),
    "NiuTV": ("牛影", "NiuTV", (0x6C, 0x8F, 0xC4)),
}


def palette(img):
    return img.convert("RGB").quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)


def card(size, icon, zh, en, accent, font_path, icon_frac, text=True):
    w, h = size
    img = Image.new("RGB", size, GRAPHITE)
    d = ImageDraw.Draw(img)
    d.rectangle([0, h - max(4, h // 60), w, h], fill=accent)
    s = int(h * icon_frac)
    ic = icon.resize((s, s), Image.LANCZOS)
    if text:
        big = ImageFont.truetype(font_path, int(h * 0.16))
        small = ImageFont.truetype(font_path, int(h * 0.07))
        tw = max(d.textlength(zh, font=big), d.textlength(en, font=small))
        gap = int(h * 0.06)
        x0 = int((w - (s + gap + tw)) // 2)
        y0 = (h - s) // 2
        img.paste(ic, (x0, y0), ic)
        tx = int(x0 + s + gap)
        d.text((tx, y0 + s * 0.12), zh, font=big, fill=PAPER)
        d.text((tx, y0 + s * 0.62), en, font=small, fill=accent)
    else:
        img.paste(ic, ((w - s) // 2, (h - s) // 2), ic)
    return img


def build(app_dir):
    name = os.path.basename(os.path.abspath(app_dir))
    zh, en, accent = APPS[name]
    icon = Image.open(os.path.join(app_dir, "resources/icon/icon.png")).convert("RGBA")
    font = os.path.join(app_dir, "resources/font/font.ttf")
    out = os.path.join(app_dir, "psv/sce_sys")
    os.makedirs(os.path.join(out, "livearea/contents"), exist_ok=True)
    palette(Image.alpha_composite(Image.new("RGBA", icon.size, GRAPHITE + (255,)), icon).resize((128, 128), Image.LANCZOS)).save(
        os.path.join(out, "icon0.png"))
    palette(card((960, 544), icon, zh, en, accent, font, 0.36)).save(os.path.join(out, "pic0.png"))
    palette(card((840, 500), icon, zh, en, accent, font, 0.36)).save(os.path.join(out, "livearea/contents/bg.png"))
    palette(card((280, 158), icon, zh, en, accent, font, 0.5)).save(os.path.join(out, "livearea/contents/startup.png"))
    print("wrote", out)


if __name__ == "__main__":
    for a in sys.argv[1:]:
        build(a)
