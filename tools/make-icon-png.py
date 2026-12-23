# -*- coding: utf-8 -*-
"""Rasterize favicon.svg to 144x144 PNG using Pillow (no SVG lib available)."""
import math
from PIL import Image, ImageDraw

S = 4  # supersample factor
N = 64 * S
img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

def rr(x0, y0, x1, y1, r, fill):
    d.rounded_rectangle([x0 * S, y0 * S, x1 * S, y1 * S], radius=r * S, fill=fill)

def circle(cx, cy, r, fill, outline=None, w=0):
    d.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill=fill,
              outline=outline, width=int(w * S) if outline else 0)

# rounded background
rr(0, 0, 64, 64, 18, (0xFB, 0xF3, 0xE4, 255))
# red seal disc
circle(32, 32, 23, (0xE5, 0x65, 0x4E, 255))

# 4-lobed stroke shape from the SVG path (cubic beziers), fill + dark outline
def bez(p0, p1, p2, p3, steps=48):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1 - t
        x = mt**3*p0[0] + 3*mt*mt*t*p1[0] + 3*mt*t*t*p2[0] + t**3*p3[0]
        y = mt**3*p0[1] + 3*mt*mt*t*p1[1] + 3*mt*t*t*p2[1] + t**3*p3[1]
        pts.append((x * S, y * S))
    return pts

p0 = (32, 15)
segs = [
    ((32, 15), (35.6, 21.2), (40.2, 25.8), (46.4, 29.4)),
    ((46.4, 29.4), (40.2, 33.0), (35.6, 37.6), (32, 43.8)),
    ((32, 43.8), (28.4, 37.6), (23.8, 33.0), (17.6, 29.4)),
    ((17.6, 29.4), (23.8, 25.8), (28.4, 21.2), (32, 15)),
]
outer = []
for s in segs:
    outer.extend(bez(*s))
# inner hole: scaled-down version of the same 4-lobed outline (even-odd fill)
hole = []
for s in segs:
    cx = sum(p[0] for p in s) / 4
    cy = sum(p[1] for p in s) / 4
    scaled = [((p[0]-cx)*0.45 + cx, (p[1]-cy)*0.45 + cy) for p in s]
    hole.extend(bez(scaled[0], scaled[1], scaled[2], scaled[3]))
poly = [p for p in outer if p not in hole]
d.polygon(outer, fill=(0xF4, 0xC9, 0x5D, 255))
# redraw hole with background red? No: hole shows the red disc -> fill hole with red disc color
d.polygon(hole, fill=(0xE5, 0x65, 0x4E, 255))
# dark outline of the 4 lobes
d.line(outer + [outer[0]], fill=(0x26, 0x35, 0x4A, 255), width=int(2.4 * S), joint="curve")
# white pupil dot
circle(32, 29.4, 4.2, (0xFF, 0xFB, 0xF2, 255), outline=(0x26, 0x35, 0x4A, 255), w=2.2)

img = img.resize((144, 144), Image.LANCZOS)
img.save("E:/ai/game/icon-144.png")
print("saved", img.size)
