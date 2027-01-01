#!/usr/bin/env python3
"""
Reference-grade modular pixel-art sprite generator for 《矿工传说》V2 探脉长.
V2 Art-Director Polish:
- Confident heroic outward arm posture with crisp waist-to-forearm negative space
- Seamless organic single-pass leg anatomy (zero horizontal knee seams)
- Soft, un-boxed organic RPG hair with selective inner shading & sculpted wisps
- Expressive, warm human pixel eyes (golden-ratio spacing, soft sclera, rich iris)
- Asymmetric multi-fold draped cloak & cowl radiating from metal brooch
- Reference-calibrated cuffed boots, sculpted knee guards, foreshortened shields
  and clean weapon grips clearing the body silhouette.
"""

import json
import math
import os
import struct
import zlib

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src", "assets", "pixel"))
W, H = 112, 160
OX, OY = 12, 7  # unpadded center x=44 -> padded center x=56


def hex_rgb(s):
    return [int(x, 16) for x in s.split()]


INK   = 0x23171E  # deep warm plum-charcoal outer outline
IVORY = 0xFFF5DE
WHITE = 0xFBF6EC  # warm off-white sclera / specular

# 6-tone ramps [0=deepest shadow, 1=shadow, 2=mid-dark, 3=mid, 4=light, 5=highlight]
HAIR  = hex_rgb("2A1516 49231C 723926 9A5334 BF744A E3A26E")
SKIN  = hex_rgb("6D3633 9C5544 C87F5F E6A77F F6CBA4 FFE3C5")
CLOTH = hex_rgb("222538 333852 4A5373 6B7596 99A4BE D2DBE8")
BOOT  = hex_rgb("2A1718 47241F 6A3728 914E36 B7714E DBA074")
IRIS  = hex_rgb("140F17 2A1C23 472D33 6E484B 9A7272 CFAEB0")
CAPE  = hex_rgb("2A121C 4D1D2C 782B3E 9E3E52 C26373 E39AA3")

STEEL = hex_rgb("242736 3A4359 596882 8295AE B3C5D8 E6F2FA")
BRASS = hex_rgb("3E251A 6D4424 A16C34 D09B4C EEC772 FFF2B8")
LEATH = hex_rgb("281619 452421 66372A 8B4E37 B16E4C D69870")
DARK  = hex_rgb("1A1822 262433 343345 48485E 64657D 8A8CA6")
CREAM = hex_rgb("4D3B35 7A6355 A88E7B CFB8A0 EBE0CC FBF5E8")
RUBY  = hex_rgb("4A1622 7A2131 B33443 DF5A5E F69088 FFD4C4")
SAPPH = hex_rgb("15264A 1F4278 2B68AD 4596D9 7ECBF5 D6F4FF")
JADE  = hex_rgb("162A24 23493B 356D54 51946F 7FBB8E B8DFB6")

DYES = {
    "hairColor": HAIR,
    "skinTone": SKIN,
    "outfitColor": CLOTH,
    "shoeColor": BOOT,
    "eyeColor": IRIS,
    "capeColor": CAPE,
}


class Canvas:
    def __init__(self, w=W, h=H, ox=OX, oy=OY):
        self.w = w
        self.h = h
        self.ox = ox
        self.oy = oy
        self.px = [0] * (w * h)

    def clear(self):
        self.px = [0] * (self.w * self.h)

    def dot(self, x, y, c):
        ix, iy = int(round(x)) + self.ox, int(round(y)) + self.oy
        if 0 <= ix < self.w and 0 <= iy < self.h:
            self.px[iy * self.w + ix] = c

    def line(self, c, *pts):
        for i in range(2, len(pts), 2):
            x0, y0, x1, y1 = pts[i - 2], pts[i - 1], pts[i], pts[i + 1]
            n = max(1, int(round(max(abs(x1 - x0), abs(y1 - y0)))))
            for t in range(n + 1):
                self.dot(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n, c)

    def hline(self, x0, x1, y, c):
        a, b = int(round(min(x0, x1))), int(round(max(x0, x1)))
        for x in range(a, b + 1):
            self.dot(x, y, c)

    def box(self, c, x, y, w, h):
        for j in range(int(round(y)), int(round(y + h))):
            for i in range(int(round(x)), int(round(x + w))):
                self.dot(i, j, c)

    def shaded_poly(self, ramp, pts, light_bias=0.0, outline_c=INK, top_lit=True):
        if not isinstance(ramp, list):
            mask = {}
            ys = [pts[i] for i in range(1, len(pts), 2)]
            lo, hi = int(math.floor(min(ys))), int(math.ceil(max(ys)))
            n = len(pts) // 2
            for y in range(lo, hi + 1):
                xs = []
                for i in range(n):
                    j = (i + 1) % n
                    x1, y1 = pts[2 * i], pts[2 * i + 1]
                    x2, y2 = pts[2 * j], pts[2 * j + 1]
                    if (y1 > y) != (y2 > y):
                        xs.append(x1 + (y - y1) * (x2 - x1) / (y2 - y1))
                xs.sort()
                for k in range(0, len(xs) - 1, 2):
                    for x in range(int(round(xs[k])), int(round(xs[k + 1])) + 1):
                        mask[(x, y)] = ramp
            if outline_c:
                for (x, y) in list(mask.keys()):
                    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        if (x + dx, y + dy) not in mask:
                            self.dot(x + dx, y + dy, outline_c)
            for (x, y), c in mask.items():
                self.dot(x, y, c)
            return

        mask = {}
        ys = [pts[i] for i in range(1, len(pts), 2)]
        lo, hi = int(math.floor(min(ys))), int(math.ceil(max(ys)))
        n = len(pts) // 2
        for y in range(lo, hi + 1):
            xs = []
            for i in range(n):
                j = (i + 1) % n
                x1, y1 = pts[2 * i], pts[2 * i + 1]
                x2, y2 = pts[2 * j], pts[2 * j + 1]
                if (y1 > y) != (y2 > y):
                    xs.append(x1 + (y - y1) * (x2 - x1) / (y2 - y1))
            xs.sort()
            for k in range(0, len(xs) - 1, 2):
                a = int(round(xs[k]))
                b = int(round(xs[k + 1]))
                span = max(1, b - a)
                fy = (y - lo) / max(1, hi - lo)
                for x in range(a, b + 1):
                    fx = (x - a) / span
                    lum = 3.2 - 1.55 * fx + (0.65 - 1.3 * fy if top_lit else 0.0) + light_bias
                    idx = max(1, min(4, int(round(lum))))
                    if top_lit and fy < 0.25 and fx < 0.35 and lum > 3.55:
                        idx = 4
                    mask[(x, y)] = ramp[idx]
        if outline_c:
            border = set()
            for (x, y) in mask:
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    if (x + dx, y + dy) not in mask:
                        border.add((x + dx, y + dy))
            for (x, y) in border:
                self.dot(x, y, outline_c)
        for (x, y), c in mask.items():
            self.dot(x, y, c)

    def multi_tube(self, ramp, segs, outline_c=INK, light_bias=0.0):
        """Render a chain of connected tapered tubes into ONE seamless mask before outlining."""
        mask = {}
        for (x0, y0, r0, x1, y1, r1) in segs:
            lo = int(math.floor(min(y0, y1) - max(r0, r1)))
            hi = int(math.ceil(max(y0, y1) + max(r0, r1)))
            for y in range(lo, hi + 1):
                if y < min(y0, y1):
                    dy = min(y0, y1) - y
                    ra = r0 if y0 <= y1 else r1
                    if dy >= ra:
                        continue
                    r = math.sqrt(max(0.0, ra * ra - dy * dy))
                    cx = x0 if y0 <= y1 else x1
                    t = 0.0
                elif y > max(y0, y1):
                    dy = y - max(y0, y1)
                    rb = r1 if y1 >= y0 else r0
                    if dy >= rb:
                        continue
                    r = math.sqrt(max(0.0, rb * rb - dy * dy))
                    cx = x1 if y1 >= y0 else x0
                    t = 1.0
                else:
                    t = (y - y0) / (y1 - y0) if y1 != y0 else 0.0
                    cx = x0 + (x1 - x0) * t
                    r = r0 + (r1 - r0) * t
                a = int(math.floor(cx - r + 0.35))
                b = int(math.ceil(cx + r - 0.35))
                span = max(1, b - a)
                for x in range(a, b + 1):
                    fx = (x - a) / span
                    lum = 3.4 - 1.8 * fx - 0.35 * t + light_bias
                    idx = max(1, min(4, int(round(lum))))
                    mask[(x, y)] = ramp[idx] if isinstance(ramp, list) else ramp
        if outline_c:
            for (x, y) in list(mask.keys()):
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    if (x + dx, y + dy) not in mask:
                        self.dot(x + dx, y + dy, outline_c)
        for (x, y), c in mask.items():
            self.dot(x, y, c)

    def tube(self, ramp, x0, y0, r0, x1, y1, r1, outline_c=INK, light_bias=0.0):
        self.multi_tube(ramp, [(x0, y0, r0, x1, y1, r1)], outline_c=outline_c, light_bias=light_bias)

    def disc(self, ramp, cx, cy, rx, ry, outline_c=INK, light_bias=0.0):
        mask = {}
        for j in range(-int(math.ceil(ry)), int(math.ceil(ry)) + 1):
            for i in range(-int(math.ceil(rx)), int(math.ceil(rx)) + 1):
                d = (i / max(0.5, rx)) ** 2 + (j / max(0.5, ry)) ** 2
                if d <= 1.0:
                    if isinstance(ramp, list):
                        lum = 3.55 - 1.35 * (i / max(0.5, rx)) - 1.15 * (j / max(0.5, ry)) - 0.9 * d + light_bias
                        idx = max(1, min(5, int(round(lum))))
                        mask[(int(round(cx + i)), int(round(cy + j)))] = ramp[idx]
                    else:
                        mask[(int(round(cx + i)), int(round(cy + j)))] = ramp
        if outline_c:
            for (x, y) in list(mask.keys()):
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    if (x + dx, y + dy) not in mask:
                        self.dot(x + dx, y + dy, outline_c)
        for (x, y), c in mask.items():
            self.dot(x, y, c)

    def has_pixels(self):
        return any(self.px)

    def save_png(self, rel_path):
        full = os.path.join(ROOT, rel_path + ".png")
        os.makedirs(os.path.dirname(full), exist_ok=True)
        raw = bytearray((self.w * 4 + 1) * self.h)
        stride = self.w * 4 + 1
        for y in range(self.h):
            row_off = y * stride + 1
            for x in range(self.w):
                c = self.px[y * self.w + x]
                if c:
                    off = row_off + x * 4
                    raw[off]     = (c >> 16) & 0xFF
                    raw[off + 1] = (c >> 8) & 0xFF
                    raw[off + 2] = c & 0xFF
                    raw[off + 3] = 255

        def chunk(typ, data):
            return struct.pack(">I", len(data)) + typ + data + struct.pack(">I", zlib.crc32(typ + data) & 0xFFFFFFFF)

        ihdr = struct.pack(">IIBBBBB", self.w, self.h, 8, 6, 0, 0, 0)
        png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 6)) + chunk(b"IEND", b"")
        with open(full, "wb") as f:
            f.write(png)


def gem(cv, x, y, ramp=SAPPH, r=2):
    cv.disc(BRASS, x, y, r + 1, r + 1, outline_c=INK)
    cv.disc(ramp, x, y, r, r, outline_c=None)
    cv.dot(x - 1, y - 1, IVORY)


def build_front_parts(rig):
    slots = {s["key"]: list(s["options"].keys()) for s in rig["slots"]}
    joints = rig["joints"]
    cv = Canvas()
    front_parts = []

    def emit(part_id, bone, z, match, fn):
        cv.clear()
        fn()
        if not cv.has_pixels():
            raise RuntimeError(f"Empty part: front/{part_id}")
        path = f"front/{part_id}"
        cv.save_png("parts/" + path)
        first_key = next(iter(match.keys()), None)
        slot_key = first_key if first_key in slots else "body"
        jx, jy = joints[bone]
        front_parts.append({
            "path": path,
            "bone": bone,
            "z": z,
            "match": match,
            "slot": slot_key,
            "anchor": [jx + OX, jy + OY],
        })

    def each(key, bone, z, fn):
        for val in slots[key]:
            if val != "none":
                emit(f"{key}-{val}", bone, z, {key: val}, lambda v=val: fn(v))

    # ------------------------------------------------------------------
    # 1. BACK GEAR (z=2)
    # ------------------------------------------------------------------
    def draw_back(k):
        if k == "twin":
            for ux, uy in [(63, 15), (74, 24)]:
                for t in range(18):
                    gx = ux - t * 0.54
                    gy = uy + t * 0.84
                    c = LEATH[2] if (t % 3 == 0) else (LEATH[3] if t % 3 == 1 else LEATH[1])
                    cv.dot(gx - 1, gy, INK)
                    cv.dot(gx, gy, c)
                    cv.dot(gx + 1, gy, LEATH[4] if t % 3 == 1 else LEATH[2])
                    cv.dot(gx + 2, gy, INK)
                cx, cy = ux - 9, uy + 15
                cv.shaded_poly(STEEL, [cx - 6, cy - 3, cx + 6, cy + 3, cx + 5, cy + 6, cx - 7, cy], outline_c=INK)
                cv.disc(STEEL, ux + 1, uy - 1, 3.2, 3.2, outline_c=INK)
                cv.dot(ux, uy - 2, IVORY)
        elif k == "pack":
            cv.shaded_poly(LEATH, [29, 43, 59, 43, 60, 68, 56, 73, 32, 73, 28, 68], outline_c=INK)
            cv.tube(CREAM, 31, 41, 3.1, 57, 41, 3.1, outline_c=INK)
            cv.line(LEATH[1], 36, 38, 36, 44)
            cv.line(LEATH[1], 52, 38, 52, 44)
            cv.dot(36, 41, BRASS[4])
            cv.dot(52, 41, BRASS[4])
        elif k == "quiver":
            cv.shaded_poly(LEATH, [56, 29, 65, 33, 56, 65, 48, 62], outline_c=INK)
            cv.line(BRASS[3], 56, 32, 64, 35)
            for i, (ax, ay) in enumerate([(58, 20), (62, 22), (66, 24)]):
                cv.line(LEATH[4], ax, ay, ax - 4, ay + 12)
                cv.shaded_poly(RUBY if i != 1 else CREAM, [ax - 2, ay, ax + 2, ay - 2, ax + 3, ay + 5, ax - 1, ay + 6], outline_c=INK)
        elif k == "wings":
            for d in (-1, 1):
                for j in range(5):
                    sx = 44 + d * 12
                    sy = 42 + j * 4
                    tx = 44 + d * (37 - j * 3)
                    ty = 26 + j * 9
                    cv.shaded_poly(STEEL, [sx, sy, tx, ty, tx - d * 4, ty + 6, sx, sy + 7], light_bias=0.7, outline_c=INK)
                    cv.line(WHITE, sx + d * 2, sy + 1, tx - d * 2, ty + 2)
        elif k == "banner":
            cv.line(INK, 23, 8, 23, 72)
            cv.line(BRASS[3], 24, 8, 24, 72)
            cv.line(INK, 25, 8, 25, 72)
            cv.disc(BRASS, 24, 7, 2.2, 2.2, outline_c=INK)
            cv.shaded_poly(RUBY, [23, 10, 8, 12, 11, 21, 8, 30, 23, 28], outline_c=INK)
            cv.line(BRASS[4], 15, 16, 15, 24)
            cv.line(BRASS[4], 12, 20, 18, 20)
            cv.dot(15, 20, IVORY)

    each("back", "chest", 2, draw_back)

    # ------------------------------------------------------------------
    # 2. GENDER-SPECIFIC BODY, CLOAK, OUTFITS, ARMS, LEGS, BOOTS
    # ------------------------------------------------------------------
    for gender in ("female", "male"):
        m = (gender == "male")

        def layer(pid, bone, z, match, fn):
            emit(f"{gender}-{pid}", bone, z, {**match, "gender": gender}, fn)

        def choice(slot, bone, z, fn):
            for k in slots[slot]:
                if k != "none":
                    layer(f"{slot}-{bone}-{k}", bone, z, {slot: k}, lambda v=k: fn(v))

        # Heroic proportions with clean negative space between arms & waist!
        sh_x = 16 if m else 13      # half shoulder width
        ws_x = 11 if m else 9       # sculpted athletic waist (slim female waist!)
        hp_x = 13 if m else 12      # half hip width
        neck_w = 4 if m else 3

        # Arms flare outward from shoulder -> elbow -> natural fist, creating crisp daylight gaps!
        arm_lx, arm_rx = 44 - sh_x, 44 + sh_x
        elb_lx, elb_rx = (22, 66) if m else (25, 63)
        hnd_lx, hnd_rx = (21, 67) if m else (23, 65)
        hnd_y = 81
        grip_rx, grip_ry = (67, 76) if m else (65, 76)

        # Wide confident heroic A-stance matching Reference Portraits!
        hip_lx, hip_rx = (37, 51) if m else (38, 50)
        knee_lx, knee_rx = (33, 55) if m else (34, 54)
        ank_lx, ank_rx = (29, 59) if m else (31, 57)
        ky = 100
        sole_y = 138  # padded y=145

        # 2a. BACK CLOAK (z=0) & MULTI-FOLD ASYMMETRIC DRAPED COWL (z=29)
        for cape in ("long", "short"):
            hem = (124 if m else 127) if cape == "long" else 83

            def draw_back_cape(hem=hem, cape=cape):
                # Dynamic billowing RPG cloak cascading down-right behind body (like Scout & Ranger!)
                out_r = 22 if cape == "long" else 14
                pts = [
                    44 - sh_x + 2, 41,
                    44 + sh_x + 2, 41,
                    44 + sh_x + 11, 64,
                    44 + sh_x + out_r, hem - 12,
                    44 + sh_x + out_r - 3, hem,
                    44 + sh_x + 9, hem - 6,
                    44 + sh_x + 4, hem - 2,
                    44 + 4, hem - 5,
                    44 - 6, hem - 7,
                    44 - sh_x + 3, hem - 14 if cape == "long" else hem - 6,
                    44 - sh_x + 1, 70,
                ]
                cv.shaded_poly(CAPE, pts, light_bias=-0.5, outline_c=INK)
                # Deep interior dark lining shadow behind legs
                cv.shaded_poly(CAPE[0], [44 - sh_x + 4, 56, 44 + sh_x + 3, 56, 44 + sh_x + 4, hem - 8, 44 - sh_x + 4, hem - 15], outline_c=None)
                if cape == "long":
                    # Sculpted cascading cloth fold planes on right billowing wing
                    cv.shaded_poly(CAPE[2], [
                        44 + sh_x + 3, 50, 44 + sh_x + 10, 66,
                        44 + sh_x + out_r - 2, hem - 13, 44 + sh_x + out_r - 5, hem - 3,
                        44 + sh_x + 9, hem - 8, 44 + sh_x + 4, hem - 14
                    ], outline_c=None)
                    cv.line(CAPE[3], 44 + sh_x + 6, 60, 44 + sh_x + out_r - 3, hem - 13)
                    cv.line(CAPE[4], 44 + sh_x + 8, 66, 44 + sh_x + out_r - 5, hem - 20)
                    cv.line(CAPE[1], 44 + sh_x + 4, 70, 44 + sh_x + 10, hem - 6)
                    cv.line(CAPE[1], 44 + sh_x + 13, 86, 44 + sh_x + out_r - 6, hem - 4)

            layer(cape, "chest", 0, {"cape": cape}, draw_back_cape)

            def draw_cowl(cape=cape):
                # Rich asymmetric draped shawl/cowl wrapping over shoulders with radiating cloth folds!
                r = sh_x + 5
                pts = [
                    44 - r, 52,
                    44 - r + 2, 42,
                    44 - 11, 35,
                    44 - 4, 34,
                    44 + 4, 34,
                    44 + 12, 36,
                    44 + r - 1, 42,
                    44 + r + 2, 54,
                    44 + r - 4, 52,
                    44 + 10, 47,
                    44 - 2, 44,
                    44 - 11, 46,
                    44 - r + 4, 53,
                ]
                cv.shaded_poly(CAPE, pts, light_bias=0.15, outline_c=INK)
                # Diagonal draped fold creases radiating from brooch clasp on left shoulder
                cv.line(CAPE[1], 44 - 10, 38, 44 - 1, 40, 44 + 10, 38)
                cv.line(CAPE[4], 44 - 9, 37, 44 - 1, 39, 44 + 9, 37)
                cv.line(CAPE[1], 44 - 12, 43, 44 + 2, 42, 44 + r - 3, 46)
                cv.line(CAPE[3], 44 - 11, 42, 44 + 2, 41, 44 + r - 4, 45)
                cv.line(CAPE[0], 44 - 5, 44, 44 + 9, 46, 44 + r - 3, 50)
                # Sculpted metallic clasp/brooch
                brooch = STEEL if m else BRASS
                cv.disc(brooch, 44 - 9, 45, 2.8, 2.8, outline_c=INK)
                cv.dot(44 - 10, 44, IVORY)

            layer(f"cape-{cape}-cowl", "chest", 29, {"cape": cape}, draw_cowl)

        # 2b. BASE NECK & GROUND SHADOW (z=10)
        def draw_base_body():
            # Grounded shadow bar under boots (like Reference Portraits!)
            cv.hline(19, 69, sole_y + 1, DARK[1])
            cv.hline(23, 65, sole_y + 2, DARK[0])
            # Seamless neck & upper chest skin (no harsh horizontal choker!)
            cv.shaded_poly(SKIN, [
                44 - neck_w, 29, 44 + neck_w, 29,
                44 + neck_w + 1, 37, 44 + sh_x - 3, 42,
                44 + ws_x - 1, 66, 44 - ws_x + 1, 66,
                44 - sh_x + 3, 42, 44 - neck_w - 1, 37,
            ], outline_c=INK)
            cv.hline(44 - neck_w + 1, 44 + neck_w - 1, 32, SKIN[1])
            cv.hline(44 - neck_w + 1, 44 + neck_w - 2, 33, SKIN[2])

        layer("base", "chest", 10, {}, draw_base_body)

        # 2c. 7 DISTINCT RPG OUTFITS (z=14)
        for outfit in slots["outfitStyle"]:
            def draw_outfit(style=outfit):
                a, b = 44 - sh_x + 2, 44 + sh_x - 2
                l, r = 44 - ws_x, 44 + ws_x
                hl, hr = 44 - hp_x, 44 + hp_x
                hem = 81 if m else 80

                if style == "adventurer":
                    pts = [a, 41, 44 - 5, 37, 44 + 5, 37, b, 41, b - 1, 52, r, 64, hr + 1, hem, 44, hem + 2, hl - 1, hem, l, 64, a + 1, 52]
                    cv.shaded_poly(CLOTH, pts, light_bias=0.35, outline_c=INK)
                    # Clean V-neck collar opening
                    cv.shaded_poly(SKIN, [44 - 3, 37, 44 + 3, 37, 44, 44], outline_c=None)
                    cv.line(INK, 44 - 4, 38, 44, 45, 44 + 4, 38)
                    cv.line(LEATH[2], 44 - 2, 41, 44 + 2, 41)
                    # Soft linen fold creases
                    cv.line(CLOTH[2], 44 - 5, 49, 44 - 4, 62)
                    cv.line(CLOTH[2], 44 + 4, 49, 44 + 3, 62)
                    cv.line(CLOTH[4], 44 - 6, 48, 44 - 5, 60)
                    cv.line(INK, 44, 72, 44, hem + 1)
                elif style == "leather":
                    # Female Reference-style fitted tailored laced vest over cream collar
                    cv.shaded_poly(CREAM, [44 - 5, 37, 44 + 5, 37, 44 + 4, 46, 44 - 4, 46], outline_c=None)
                    pts = [a + 1, 41, 44 - 5, 38, 44 - 2, 44, 44 + 2, 44, 44 + 5, 38, b - 1, 41, b - 1, 51, r, 65, hr, hem, 44 + 3, hem + 1, 44, hem - 3, 44 - 3, hem + 1, hl, hem, l, 65, a + 1, 51]
                    cv.shaded_poly(CLOTH, pts, light_bias=-0.1, outline_c=INK)
                    # Contoured vest seams & bust/chest highlight
                    cv.line(CLOTH[1], 44 - 5, 47, 44 - 4, 64)
                    cv.line(CLOTH[1], 44 + 5, 47, 44 + 4, 64)
                    cv.line(CLOTH[3], 44 - 6, 49, 44 - 6, 56)
                    cv.line(CLOTH[3], 44 + 4, 49, 44 + 4, 55)
                    # Center placket & warm brass clasps
                    cv.line(CLOTH[0], 44, 45, 44, 65)
                    for cy in (50, 56, 62):
                        cv.hline(42, 46, cy, BRASS[3])
                        cv.dot(43, cy, BRASS[5])
                elif style == "warden":
                    pts = [a, 40, 44 - 5, 37, 44 + 5, 37, b, 40, b - 1, 52, r + 1, 65, l - 1, 65, a + 1, 52]
                    cv.shaded_poly(STEEL, pts, light_bias=0.25, outline_c=INK)
                    cv.shaded_poly(CLOTH, [l - 1, 66, r + 1, 66, hr + 1, hem + 2, 44, hem + 4, hl - 1, hem + 2], outline_c=INK)
                    cv.line(STEEL[5], 43, 42, 43, 60)
                    cv.line(STEEL[2], 45, 42, 45, 60)
                    cv.line(BRASS[3], 44 - 6, 39, 44, 42, 44 + 6, 39)
                    cv.line(BRASS[4], 44 - 5, 38, 44, 41, 44 + 5, 38)
                    for wy in (57, 61):
                        cv.line(STEEL[1], l + 2, wy, 44, wy + 2, r - 2, wy)
                        cv.line(STEEL[4], l + 3, wy - 1, 44, wy + 1, r - 3, wy - 1)
                elif style == "scholar":
                    cv.shaded_poly(CREAM, [44 - 5, 38, 44 + 5, 38, 44 + 4, 68, 44 - 4, 68], outline_c=None)
                    for d in (-1, 1):
                        s = 44
                        sh = s + d * (sh_x - 2)
                        ws = s + d * ws_x
                        hp = s + d * (hp_x + 4)
                        pts = [s + d * 4, 38, sh, 41, sh - d, 52, ws, 65, hp, 96, s + d * 5, 98, s + d * 3, 68, s + d * 2, 47]
                        cv.shaded_poly(CLOTH, pts, light_bias=0.1 if d < 0 else -0.2, outline_c=INK)
                        cv.line(BRASS[3], s + d * 4, 40, s + d * 3, 65)
                        cv.line(BRASS[4], s + d * 6, 95, hp - d * 2, 93)
                    cv.disc(BRASS, 44, 43, 2, 2, outline_c=INK)
                elif style == "mail":
                    pts = [a, 41, 44 - 5, 37, 44 + 5, 37, b, 41, b - 1, 53, r, 65, hr, hem, hl, hem, l, 65, a + 1, 53]
                    cv.shaded_poly(STEEL, pts, light_bias=-0.1, outline_c=INK)
                    for y in range(42, 65, 2):
                        for x in range(l + 1 + (y % 4 == 0), r, 2):
                            cv.dot(x, y, STEEL[1] if (x + y) % 4 == 0 else STEEL[4])
                    cv.shaded_poly(CLOTH, [44 - 6, 40, 44 + 6, 40, 44 + 7, hem + 3, 44, hem + 5, 44 - 7, hem + 3], outline_c=INK)
                    cv.line(BRASS[3], 44 - 6, 41, 44 - 6, hem + 1)
                    cv.line(BRASS[3], 44 + 6, 41, 44 + 6, hem + 1)
                elif style == "azure":
                    pts = [a, 40, 44 - 5, 37, 44 + 5, 37, b, 40, b - 1, 52, r + 1, 65, hr + 1, hem + 1, 44, hem + 4, hl - 1, hem + 1, l - 1, 65, a + 1, 52]
                    cv.shaded_poly(CLOTH, pts, light_bias=0.15, outline_c=INK)
                    cv.line(STEEL[4], a + 3, 43, 44, 58, b - 3, 43)
                    cv.line(STEEL[5], a + 4, 42, 44, 57, b - 4, 42)
                    cv.line(STEEL[3], hl + 1, hem - 1, 44, hem + 2, hr - 1, hem - 1)
                    gem(cv, 44, 51, SAPPH, 2)
                else:  # shirt
                    pts = [a + 1, 41, 44 - 5, 37, 44 + 5, 37, b - 1, 41, b - 1, 52, r, 66, r + 1, 74, l - 1, 74, l, 66, a + 1, 52]
                    cv.shaded_poly(CLOTH, pts, light_bias=0.3, outline_c=INK)
                    # Seamless V-neck opening (no hard horizontal choker line!)
                    cv.shaded_poly(SKIN, [44 - 3, 36, 44 + 3, 36, 44 + 3, 39, 44, 45, 44 - 3, 39], outline_c=None)
                    cv.line(INK, 44 - 4, 38, 44, 45, 44 + 4, 38)
                    cv.line(CLOTH[2], 44 - 4, 50, 44 - 3, 66)
                    cv.line(CLOTH[2], 44 + 4, 50, 44 + 3, 66)

            layer(outfit, "chest", 14, {"outfitStyle": outfit}, draw_outfit)

        # 2d. CHEST ACCESSORY (z=16)
        def draw_chest_acc(k):
            if k == "strap":
                cv.shaded_poly(LEATH, [44 - 10, 41, 44 - 6, 39, 44 + 11, 60, 44 + 9, 65, 44 - 11, 45], outline_c=INK)
                cv.line(LEATH[4], 44 - 8, 42, 44 + 8, 60)
                cv.disc(STEEL, 44 - 3, 49, 3.0, 3.0, outline_c=INK)
                cv.disc(LEATH[2], 44 - 3, 49, 1.4, 1.4, outline_c=None)
                cv.dot(44 - 4, 47, IVORY)
            elif k == "crest":
                gem(cv, 44, 50, RUBY, 2)
                cv.line(BRASS[4], 44 - 5, 50, 44 - 3, 50)
                cv.line(BRASS[4], 44 + 3, 50, 44 + 5, 50)

        choice("chest", "chest", 16, draw_chest_acc)

        # 2e. BELT (z=20) & WAIST (z=23)
        def draw_belt(k):
            l, r = 44 - ws_x - 1, 44 + ws_x + 1
            if k == "buckle":
                cv.shaded_poly(LEATH, [l, 65, r, 65, r + 1, 71, l - 1, 71], outline_c=INK)
                cv.hline(l + 1, r - 1, 66, LEATH[4])
                cv.hline(l + 1, r - 1, 70, LEATH[1])
                bk = STEEL if m else BRASS
                cv.box(INK, 41, 64, 7, 8)
                cv.box(bk[3], 42, 65, 5, 6)
                cv.box(LEATH[0], 43, 66, 3, 4)
                cv.dot(42, 65, IVORY)
                cv.hline(44, 46, 68, bk[4])
                if m:
                    cv.shaded_poly(LEATH, [l - 1, 72, r + 1, 72, r + 1, 76, l - 1, 76], outline_c=INK)
                    cv.box(INK, 41, 71, 7, 6)
                    cv.box(STEEL[3], 42, 72, 5, 4)
                    cv.box(LEATH[0], 43, 73, 3, 2)
            elif k == "sash":
                cv.shaded_poly(RUBY, [l, 65, r, 65, r + 1, 71, l - 1, 71], outline_c=INK)
                cv.hline(l + 1, r - 1, 66, RUBY[4])
                cv.shaded_poly(RUBY, [44 + ws_x - 4, 68, 44 + ws_x + 2, 68, 44 + ws_x + 4, 84, 44 + ws_x - 1, 86], outline_c=INK)
                cv.line(BRASS[4], 44 + ws_x, 82, 44 + ws_x + 3, 81)

        choice("belt", "chest", 20, draw_belt)

        def draw_waist(k):
            px = 44 + ws_x - 2
            if k == "pouch":
                cv.shaded_poly(LEATH, [px - 3, 69, px + 5, 69, px + 5, 79, px - 3, 79], outline_c=INK)
                cv.shaded_poly(LEATH, [px - 3, 69, px + 5, 69, px + 4, 74, px + 1, 75, px - 3, 74], light_bias=0.4, outline_c=INK)
                cv.dot(px + 1, 74, BRASS[4])
            elif k == "flask":
                cv.shaded_poly(LEATH, [px - 2, 70, px + 4, 70, px + 4, 78, px - 2, 78], outline_c=INK)
                cv.box(SAPPH[3], px, 72, 3, 4)
                cv.dot(px, 72, IVORY)
                cv.box(BRASS[3], px, 68, 3, 2)
            elif k == "key":
                cv.disc(BRASS, px + 1, 72, 2.5, 2.5, outline_c=INK)
                cv.dot(px + 1, 72, INK)
                cv.line(INK, px, 75, px, 82)
                cv.line(BRASS[4], px + 1, 75, px + 1, 82)
                cv.hline(px + 2, px + 4, 80, BRASS[4])
                cv.hline(px + 2, px + 3, 82, BRASS[3])

        choice("waist", "chest", 23, draw_waist)

        # 2f. PARTED LEATHER HIP FAULDS / SKIRT (z=15, Female Reference!)
        def draw_skirt():
            for d in (-1, 1):
                x_in = 44 + d * 4
                x_out = 44 + d * (hp_x + 2)
                cv.shaded_poly(LEATH, [
                    x_in, 71, x_out - d * 2, 71,
                    x_out + d * 1, 90, x_in + d * 3, 94,
                    x_in, 85
                ], light_bias=0.15 if d < 0 else -0.2, outline_c=INK)
                cv.line(LEATH[4], x_out - d * 2, 74, x_out - d * 1, 88)
                cv.line(BRASS[3], x_in + d * 2, 91, x_out - d * 1, 88)

        layer("skirt", "chest", 15, {"lower": "skirt"}, draw_skirt)

        # 2g. SEAMLESS LEGS, LOWER, KNEE GUARDS, BOOTS & SHINS
        for d in (-1, 1):
            b = "L" if d < 0 else "R"
            leg_bone = "leg" + b
            foot_bone = "foot" + b
            hx = hip_lx if d < 0 else hip_rx
            kx = knee_lx if d < 0 else knee_rx
            ax = ank_lx if d < 0 else ank_rx
            z_leg = 6 if d < 0 else 4
            th_r = 6.0 if m else 5.3
            kn_r = 4.8 if m else 4.2
            an_r = 3.7 if m else 3.3

            # Seamless unified single-mask leg (ZERO knee horizontal seam!)
            def draw_leg_base(hx=hx, kx=kx, ax=ax, th_r=th_r, kn_r=kn_r, an_r=an_r):
                cv.multi_tube(SKIN, [
                    (hx, 76, th_r, kx, ky, kn_r),
                    (kx, ky, kn_r, ax, sole_y - 7, an_r),
                ], outline_c=INK)
                # Subtle natural kneecap shadow
                cv.hline(kx - 2, kx + 1, ky + 1, SKIN[3])

            layer(leg_bone, leg_bone, z_leg, {}, draw_leg_base)

            def draw_lower(k, hx=hx, kx=kx, ax=ax, th_r=th_r, kn_r=kn_r, an_r=an_r):
                if k == "shorts":
                    mx = hx + (kx - hx) * 0.56
                    my = 76 + (ky - 76) * 0.56
                    cv.tube(DARK, hx, 75, th_r + 0.8, mx, my, th_r - 0.1, outline_c=INK)
                    cv.hline(mx - th_r + 1, mx + th_r - 1, my, DARK[4])
                elif k == "armor":
                    cv.multi_tube(DARK, [
                        (hx, 75, th_r + 0.4, kx, ky, kn_r + 0.2),
                        (kx, ky, kn_r, ax, sole_y - 8, an_r + 0.2),
                    ], outline_c=INK)
                    cv.tube(STEEL, hx, 75, th_r + 0.7, kx, ky - 2, kn_r + 0.4, outline_c=INK, light_bias=0.2)
                    for fy in (83, 90):
                        sx = hx + (kx - hx) * ((fy - 75) / 25.0)
                        cv.line(STEEL[5], sx - th_r + 2, fy, sx + th_r - 2, fy)
                        cv.line(STEEL[1], sx - th_r + 2, fy + 1, sx + th_r - 2, fy + 1)
                else:
                    cv.multi_tube(DARK, [
                        (hx, 75, th_r + 0.5, kx, ky, kn_r + 0.3),
                        (kx, ky, kn_r + 0.1, ax, sole_y - 8, an_r + 0.2),
                    ], outline_c=INK)
                    sy = 84
                    sx = hx + (kx - hx) * 0.35
                    cv.line(INK, sx - th_r, sy - 1, sx + th_r, sy)
                    cv.line(LEATH[3], sx - th_r + 1, sy, sx + th_r - 1, sy + 1)
                    cv.line(INK, sx - th_r, sy + 1, sx + th_r, sy + 2)

            choice("lower", leg_bone, z_leg + 1, draw_lower)

            def draw_knee(k, kx=kx):
                mat = STEEL if k == "steel" else LEATH
                cv.hline(kx - 5, kx + 5, ky - 3, LEATH[1])
                cv.hline(kx - 5, kx + 5, ky + 3, LEATH[1])
                rx = 4.5 if m else 4.1
                ry = 4.7 if m else 4.3
                cv.disc(mat, kx, ky, rx, ry, outline_c=INK, light_bias=0.3)
                cv.dot(kx - 2, ky - 2, IVORY if k == "steel" else LEATH[5])
                cv.dot(kx - 1, ky - 2, mat[5])
                cv.dot(kx - 2, ky - 1, mat[4])
                cv.line(mat[1], kx - 2, ky + 3, kx + 2, ky + 3)

            choice("knee", leg_bone, z_leg + 4, draw_knee)

            def draw_shoe(k, kx=kx, ax=ax, d=d):
                if k == "boots":
                    # Sculpted RPG cuffed leather boots matching Reference Scout & Ranger!
                    cv.tube(BOOT, kx + (ax - kx) * 0.25, ky + 7, 4.5 if m else 4.1, ax, sole_y - 7, 3.9 if m else 3.5, outline_c=INK)
                    if d < 0:
                        foot_pts = [ax - 4, sole_y - 9, ax + 4, sole_y - 9, ax + 4, sole_y - 2, ax + 3, sole_y, ax - 8, sole_y, ax - 9, sole_y - 2, ax - 6, sole_y - 5]
                    else:
                        foot_pts = [ax - 4, sole_y - 9, ax + 4, sole_y - 9, ax + 6, sole_y - 5, ax + 7, sole_y - 2, ax + 6, sole_y, ax - 3, sole_y, ax - 4, sole_y - 3]
                    cv.shaded_poly(BOOT, foot_pts, light_bias=0.1, outline_c=INK)
                    cv.hline((ax - 8 if d < 0 else ax - 3), (ax + 3 if d < 0 else ax + 6), sole_y, INK)
                    cv.hline((ax - 7 if d < 0 else ax - 2), (ax + 2 if d < 0 else ax + 5), sole_y - 1, BOOT[0])
                    # Folded leather boot cuff with subtle notch & clasp!
                    cx_top = int(round(kx + (ax - kx) * 0.28))
                    cv.shaded_poly(BOOT, [cx_top - 5, ky + 6, cx_top + 5, ky + 6, cx_top + 5, ky + 13, cx_top + 1, ky + 13, cx_top, ky + 11, cx_top - 1, ky + 13, cx_top - 5, ky + 13], light_bias=0.3, outline_c=INK)
                    cv.hline(cx_top - 4, cx_top + 4, ky + 7, BOOT[4])
                    clasp = STEEL if m else BRASS
                    cv.box(INK, cx_top - 2, ky + 8, 4, 4)
                    cv.box(clasp[4], cx_top - 1, ky + 9, 2, 2)
                    cv.dot(cx_top - 1, ky + 9, IVORY)
                elif k == "greaves":
                    cv.tube(STEEL, kx + (ax - kx) * 0.25, ky + 6, 4.5 if m else 4.1, ax, sole_y - 7, 4.0 if m else 3.6, outline_c=INK, light_bias=0.25)
                    if d < 0:
                        foot_pts = [ax - 4, sole_y - 9, ax + 4, sole_y - 9, ax + 5, sole_y - 2, ax + 4, sole_y, ax - 9, sole_y, ax - 10, sole_y - 2, ax - 6, sole_y - 5]
                    else:
                        foot_pts = [ax - 4, sole_y - 9, ax + 4, sole_y - 9, ax + 6, sole_y - 5, ax + 8, sole_y - 2, ax + 7, sole_y, ax - 4, sole_y, ax - 5, sole_y - 3]
                    cv.shaded_poly(STEEL, foot_pts, light_bias=0.2, outline_c=INK)
                    cv.line(STEEL[5], int(round(kx + (ax - kx) * 0.3)) - 1, ky + 9, ax - 1, sole_y - 10)
                    cv.hline(ax - 3, ax + 3, sole_y - 7, BRASS[4])
                    cv.hline((ax - 9 if d < 0 else ax - 4), (ax + 4 if d < 0 else ax + 7), sole_y, INK)
                elif k == "loafer":
                    if d < 0:
                        foot_pts = [ax - 4, sole_y - 11, ax + 4, sole_y - 11, ax + 5, sole_y - 2, ax + 4, sole_y, ax - 8, sole_y, ax - 9, sole_y - 2, ax - 6, sole_y - 5]
                    else:
                        foot_pts = [ax - 4, sole_y - 11, ax + 4, sole_y - 11, ax + 6, sole_y - 5, ax + 8, sole_y - 2, ax + 7, sole_y, ax - 4, sole_y, ax - 5, sole_y - 3]
                    cv.shaded_poly(BOOT, foot_pts, light_bias=0.15, outline_c=INK)
                    cv.hline(ax - 3, ax + 3, sole_y - 10, BRASS[3])
                    cv.hline((ax - 8 if d < 0 else ax - 4), (ax + 4 if d < 0 else ax + 7), sole_y, INK)
                else:  # sandal
                    if d < 0:
                        foot_pts = [ax - 4, sole_y - 7, ax + 4, sole_y - 7, ax + 5, sole_y - 2, ax + 4, sole_y, ax - 7, sole_y, ax - 8, sole_y - 2]
                    else:
                        foot_pts = [ax - 4, sole_y - 7, ax + 4, sole_y - 7, ax + 7, sole_y - 2, ax + 6, sole_y, ax - 4, sole_y, ax - 5, sole_y - 2]
                    cv.shaded_poly(SKIN, foot_pts, outline_c=INK)
                    cv.hline((ax - 7 if d < 0 else ax - 4), (ax + 4 if d < 0 else ax + 6), sole_y, INK)
                    cv.hline((ax - 7 if d < 0 else ax - 4), (ax + 4 if d < 0 else ax + 6), sole_y - 1, BOOT[2])
                    cv.hline(ax - 4, ax + 4, sole_y - 9, BOOT[3])
                    cv.hline(ax - 4, ax + 4, sole_y - 5, BOOT[3])

            choice("shoeStyle", foot_bone, z_leg + 2, draw_shoe)

            def draw_shin(k, kx=kx, ax=ax):
                mat = STEEL if k == "steel" else BRASS
                mx = int(round((kx + ax) / 2))
                cv.shaded_poly(mat, [kx - 3, ky + 9, kx + 3, ky + 9, ax + 3, sole_y - 12, ax, sole_y - 9, ax - 3, sole_y - 12], light_bias=0.3, outline_c=INK)
                cv.line(IVORY, mx - 1, ky + 12, ax - 1, sole_y - 14)

            choice("shin", foot_bone, z_leg + 3, draw_shin)

        # 2h. HEROIC ARMS WITH CLEAN NEGATIVE SPACE, PUFFED SLEEVES, BRACERS & FISTS
        for d in (-1, 1):
            right = (d > 0)
            b = "R" if right else "L"
            arm_bone = "arm" + b
            hand_bone = "hand" + b
            ax_s = arm_rx if right else arm_lx
            ex_s = elb_rx if right else elb_lx
            hx_open = hnd_rx if right else hnd_lx
            ay_s = 44
            ey_s = 61
            az = 24
            hz = 56
            sl_r0 = 4.6 if m else 4.0
            sl_r1 = 5.4 if m else 4.9  # puffed rolled sleeve flares softly at elbow (like Scout & Ranger!)
            fa_r = 3.7 if m else 3.1

            for grip in (("closed", "open") if right else ("open",)):
                is_closed = right and grip == "closed"
                hx = grip_rx if is_closed else hx_open
                hy = grip_ry if is_closed else hnd_y
                variant = {"gender": gender, "grip": grip} if right else {"gender": gender}
                suffix = f"-{grip}" if right else ""

                def draw_arm(ax_s=ax_s, ex_s=ex_s, hx=hx, hy=hy, sl_r0=sl_r0, sl_r1=sl_r1, fa_r=fa_r):
                    # Forearm skin descending cleanly from elbow to wrist
                    cv.tube(SKIN, ex_s, ey_s - 1, fa_r, hx, hy - 2, fa_r - 0.6, outline_c=INK)
                    # Puffed rolled cream adventurer sleeve from shoulder to elbow
                    cv.tube(CREAM, ax_s, ay_s, sl_r0, ex_s, ey_s, sl_r1, outline_c=INK, light_bias=0.25)
                    # Rolled cuff fold crease
                    cv.line(CREAM[1], ex_s - sl_r1 + 1, ey_s + 1, ex_s + sl_r1 - 1, ey_s + 1)
                    cv.line(CREAM[4], ex_s - sl_r1 + 1, ey_s - 1, ex_s + sl_r1 - 2, ey_s - 1)
                    cv.line(CREAM[2], ex_s - sl_r1 + 2, ey_s - 4, ex_s + sl_r1 - 2, ey_s - 3)

                emit(f"{gender}-{arm_bone}{suffix}", arm_bone, az, variant, draw_arm)

                for bk in slots["bracer"]:
                    if bk == "none":
                        continue
                    def draw_bracer(k=bk, ex_s=ex_s, hx=hx, hy=hy, fa_r=fa_r):
                        mat = STEEL if k == "steel" else (CAPE if k == "silk" else LEATH)
                        sx = ex_s + (hx - ex_s) * 0.30
                        sy = ey_s + (hy - ey_s) * 0.30
                        cv.tube(mat, sx, sy, fa_r + 0.35, hx, hy - 3, fa_r - 0.25, outline_c=INK, light_bias=0.15)
                        cv.line(mat[4], sx - fa_r + 1, sy, sx + fa_r - 1, sy)
                        if k == "leather":
                            cv.line(LEATH[1], sx - fa_r + 1, sy + 5, hx + fa_r - 2, sy + 5)
                            cv.dot(sx, sy + 2, BRASS[3])
                        elif k == "steel":
                            cv.line(STEEL[5], sx - 1, sy + 2, hx - 1, hy - 5)

                    emit(f"{gender}-bracer-{arm_bone}-{bk}{suffix}", arm_bone, az + 3, {"bracer": bk, **variant}, draw_bracer)

                for gk in slots["gloves"]:
                    def draw_hand(k=gk, hx=hx, hy=hy, is_closed=is_closed, right=right):
                        in_d = -1 if right else 1
                        if k == "glove":
                            cv.disc(LEATH, hx, hy - 1, 3.8 if m else 3.3, 3.3 if m else 2.9, outline_c=INK)
                            cv.disc(SKIN, hx + in_d, hy + 2, 3.4 if m else 3.0, 2.9 if m else 2.6, outline_c=INK)
                            cv.dot(hx + in_d * 2, hy + 1, SKIN[4])
                            cv.dot(hx - (1 if right else 0), hy + 1, SKIN[5])
                            if is_closed:
                                cv.hline(hx - 2, hx + 2, hy + 1, SKIN[2])
                                cv.hline(hx - 2, hx + 2, hy + 3, SKIN[1])
                            else:
                                cv.dot(hx + in_d * 2, hy + 3, SKIN[2])
                        elif k == "plate":
                            cv.disc(STEEL, hx, hy + 1, 3.9 if m else 3.4, 4.1 if m else 3.6, outline_c=INK, light_bias=0.25)
                            cv.dot(hx - 1, hy - 1, IVORY)
                            if is_closed:
                                cv.hline(hx - 2, hx + 2, hy + 1, STEEL[1])
                                cv.hline(hx - 2, hx + 2, hy + 3, STEEL[1])
                        else:
                            cv.disc(SKIN, hx, hy + 1, 3.6 if m else 3.1, 3.8 if m else 3.3, outline_c=INK)
                            cv.dot(hx - 1, hy - 1, SKIN[5])
                            if is_closed:
                                cv.hline(hx - 2, hx + 2, hy + 1, SKIN[2])
                                cv.hline(hx - 2, hx + 2, hy + 3, SKIN[1])

                    emit(f"{gender}-gloves-{hand_bone}-{gk}{suffix}", hand_bone, hz, {"gloves": gk, **variant}, draw_hand)

            def draw_shoulder(k, ax_s=ax_s, d=d):
                mat = BRASS if k == "gilt" else (LEATH if k == "fur" else STEEL)
                rx = 6.0 if m else 5.0
                ry = 4.5 if m else 3.9
                cv.disc(mat, ax_s + d * 1, ay_s - 1, rx, ry, outline_c=INK, light_bias=0.3)
                cv.dot(ax_s + d * 1 - 2, ay_s - 3, IVORY if k != "fur" else LEATH[5])
                if k == "fur":
                    for u in range(-4, 5, 2):
                        cv.line(CREAM[2], ax_s + u, ay_s + 2, ax_s + u + d, ay_s + 5)
                else:
                    cv.line(BRASS[3], ax_s - 3, ay_s + 2, ax_s + 4, ay_s + 2)

            choice("shoulder", arm_bone, az + 1, draw_shoulder)

            def draw_ring(k, hx_open=hx_open):
                cv.dot(hx_open, hnd_y + 2, BRASS[4])
                cv.dot(hx_open, hnd_y + 1, RUBY[4] if k == "ruby" else IVORY)

            choice("ring", hand_bone, hz + 1, draw_ring)

    # ------------------------------------------------------------------
    # 3. NECKLACE (z=21)
    # ------------------------------------------------------------------
    def draw_necklace(k):
        cv.line(BRASS[3], 38, 37, 44, 43, 50, 37)
        gem(cv, 44, 44, JADE if k == "jade" else STEEL, 2)

    each("necklace", "chest", 21, draw_necklace)

    # ------------------------------------------------------------------
    # 4. HEAD & CHARMING, HUMAN RPG FACE (Golden-ratio eyes & soft shading!)
    # ------------------------------------------------------------------
    for gender in ("female", "male"):
        m = (gender == "male")
        for jaw in slots["jaw"]:
            def draw_face_base(m=m, jaw=jaw):
                jw = (1 if jaw == "wide" else (-1 if jaw == "narrow" else 0)) + (1 if m else 0)
                hw = 8 + (1 if m else 0)
                pts = [
                    44 - hw, 14,
                    44 - hw + 2, 10,
                    44 + hw - 2, 10,
                    44 + hw, 14,
                    44 + hw, 23,
                    44 + hw - 2 + jw, 28,
                    44 + 3 + (1 if m else 0), 32,
                    44 - 3 - (1 if m else 0), 32,
                    44 - hw + 2 - jw, 28,
                    44 - hw, 23,
                ]
                cv.shaded_poly(SKIN, pts, light_bias=0.55, outline_c=INK)
                for y in range(14, 30):
                    r_x = hw - 1 if y < 24 else max(3, hw - 1 - (y - 24))
                    for x in range(44 - r_x + 1, 44 + r_x):
                        cv.dot(x, y, SKIN[4])
                for y in range(16, 28):
                    cv.dot(44 + hw - 2, y, SKIN[3])
                cv.hline(44 - 3, 44 + 3, 30, SKIN[3])
                cv.hline(44 - 2, 44 + 2, 31, SKIN[2])
                cv.hline(44 - hw + 2, 44 + hw - 2, 14, SKIN[3])

            emit(f"{gender}-face-{jaw}", "head", 30, {"jaw": jaw, "gender": gender}, draw_face_base)

    each("face", "head", 31, lambda k: [
        cv.dot(44 + d * 7, 25, SKIN[2] if k == "angular" else SKIN[3]) for d in (-1, 1)
    ])
    each("chin", "head", 32, lambda k: cv.hline(43, 45, 31, SKIN[2] if k == "square" else SKIN[3]))
    each("cheek", "head", 32, lambda k: [
        cv.hline(x - 1, x + 1, 23, RUBY[4] if k == "blush" else (SKIN[2] if k == "sculpt" else SKIN[3]))
        for x in (39, 49)
    ])

    # GOLDEN-RATIO HUMAN RPG EYES (centers at x=40 and x=48, y=19..21!)
    for eye_shape in slots["eyeShape"]:
        for eye_size in slots["eyeSize"]:
            for pupil in slots["pupil"]:
                def draw_eyes(es=eye_shape, sz=eye_size, pu=pupil):
                    ey = 19
                    h = 2 if sz == "small" else (3 if sz == "normal" else 4)
                    for idx, ex in enumerate((40, 48)):
                        d = -1 if idx == 0 else 1
                        if es == "wink" and d == -1:
                            cv.line(INK, ex - 2, ey + 1, ex, ey, ex + 2, ey + 1)
                            continue
                        tip = -1 if es == "sharp" else (1 if es == "gentle" else 0)
                        # Crisp upper lash arch
                        cv.dot(ex - 2 * d, ey, INK)
                        cv.dot(ex - d, ey - 1 if es != "gentle" else ey, INK)
                        cv.dot(ex, ey - 1, INK)
                        cv.dot(ex + d, ey - 1, INK)
                        cv.dot(ex + 2 * d, ey + tip, INK)
                        # Subtle outer sclera (1px wide, clean and warm)
                        for dy in range(h):
                            cv.dot(ex + 2 * d, ey + dy, WHITE)
                        # Rich deep expressive 2px iris (soulful RPG warmth!)
                        ix0 = ex - 1 if d > 0 else ex
                        for dy in range(h):
                            for dx in (0, 1):
                                px_x = ix0 + dx if d > 0 else ix0 - dx
                                c = IRIS[0] if dy == 0 else (IRIS[1] if dy == 1 else IRIS[2])
                                cv.dot(px_x, ey + dy, c)
                        if pu == "slit":
                            for dy in range(h):
                                cv.dot(ex, ey + dy, INK)
                        elif pu == "star":
                            cv.dot(ex, ey + 1, IVORY)
                        # Crisp 1px top-left catchlight
                        cv.dot(ex - (0 if d < 0 else 1), ey, WHITE)
                        cv.hline(ex - 1, ex + 1, ey + h, SKIN[3])

                emit(f"eye-{eye_shape}-{eye_size}-{pupil}", "head", 33,
                     {"eyeShape": eye_shape, "eyeSize": eye_size, "pupil": pupil}, draw_eyes)

    each("lash", "head", 34, lambda k: [
        (cv.dot(ex + d * 2, 18 if k == "wing" else 19, INK),
         cv.dot(ex + d * 3, 18, INK) if k == "wing" else None)
        for ex, d in ((40, -1), (48, 1))
    ])

    def draw_brow(k):
        for ex, d in ((40, -1), (48, 1)):
            if k == "determined":
                cv.line(HAIR[0], ex - 2 * d, 17, ex, 16, ex + 2 * d, 16)
            elif k == "arch":
                cv.line(HAIR[0], ex - 2 * d, 16, ex, 15, ex + 2 * d, 16)
            elif k == "straight":
                cv.hline(ex - 2, ex + 2, 16, HAIR[0])
            else:
                cv.line(HAIR[1], ex - 2 * d, 16, ex, 16, ex + 2 * d, 17)
    each("browStyle", "head", 35, draw_brow)

    for gender in ("female", "male"):
        def draw_expr(g=gender):
            if g == "male":
                for ex in (40, 48):
                    cv.hline(ex - 2, ex + 2, 16, HAIR[0])
            else:
                cv.dot(38, 23, SKIN[3])
                cv.dot(50, 23, SKIN[3])
        emit(f"expression-{gender}", "head", 35, {"gender": gender}, draw_expr)

    def draw_blink():
        for ex in (40, 48):
            cv.box(SKIN[4], ex - 2, 18, 5, 5)
            cv.line(INK, ex - 2, 20, ex, 21, ex + 2, 20)
            cv.hline(ex - 1, ex + 1, 19, SKIN[3])
    emit("blink", "head", 36, {}, draw_blink)

    def draw_nose(k):
        cv.dot(44, 24, SKIN[2])
        if k == "broad":
            cv.dot(43, 24, SKIN[2])
            cv.dot(45, 24, SKIN[2])
        elif k == "slim":
            cv.dot(44, 23, SKIN[5])
        else:
            cv.dot(44, 23, SKIN[5])
            cv.dot(45, 24, SKIN[3])
    each("nose", "head", 34, draw_nose)

    each("lip", "head", 34, lambda k: cv.hline(43, 45, 28, RUBY[4] if k == "rose" else (RUBY[2] if k == "plum" else SKIN[3])))

    def draw_mouth(k):
        if k == "smile":
            cv.hline(43, 45, 27, SKIN[1])
            cv.dot(46, 26, SKIN[2])
            cv.dot(42, 26, SKIN[2])
        elif k == "calm":
            cv.hline(43, 45, 27, SKIN[1])
        elif k == "grin":
            cv.hline(42, 46, 27, WHITE)
            cv.hline(42, 46, 28, SKIN[1])
            cv.dot(42, 26, SKIN[1])
            cv.dot(46, 26, SKIN[1])
        elif k == "surprised":
            cv.box(SKIN[1], 43, 26, 3, 3)
            cv.dot(44, 27, RUBY[1])
    each("mouthStyle", "head", 35, draw_mouth)

    # Rich, natural sculpted beard (soft inner cheek merge, crisp outer jaw outline!)
    def draw_beard(k):
        if k == "trim":
            pts = [36, 22, 38, 25, 41, 25, 44, 24, 47, 25, 50, 25, 52, 22, 53, 28, 49, 33, 44, 34, 39, 33, 35, 28]
            cv.shaded_poly(HAIR, pts, light_bias=-0.65, outline_c=HAIR[0])
            # Crisp INK only along outer lower jawline/chin silhouette
            cv.line(INK, 35, 26, 35, 29, 39, 33, 44, 34, 49, 33, 53, 29, 53, 26)
            # Crisp lip peek inside beard (matching Male Reference!)
            cv.hline(43, 45, 27, SKIN[4])
            cv.hline(43, 45, 26, HAIR[0])
            cv.line(HAIR[2], 39, 30, 44, 32, 48, 30)
            cv.line(HAIR[3], 40, 29, 43, 30)
        elif k == "mustache":
            cv.shaded_poly(HAIR, [39, 25, 44, 24, 49, 25, 49, 27, 44, 26, 39, 27], light_bias=-0.4, outline_c=HAIR[0])
        elif k == "goatee":
            cv.shaded_poly(HAIR, [41, 28, 47, 28, 46, 34, 42, 34], light_bias=-0.4, outline_c=HAIR[0])
            cv.line(INK, 41, 32, 42, 34, 46, 34, 47, 32)
            cv.line(HAIR[1], 41, 26, 44, 25, 47, 26)
    each("beard", "head", 36, draw_beard)

    def draw_mark(k):
        if k == "freckles":
            for u in (39, 49):
                cv.dot(u - 1, 23, SKIN[1])
                cv.dot(u + 1, 24, SKIN[1])
        elif k == "mole":
            cv.dot(39, 24, INK)
        elif k == "scar":
            cv.line(SKIN[1], 50, 17, 48, 23, 48, 25)
            cv.dot(49, 22, SKIN[5])
        elif k == "tattoo":
            cv.line(SAPPH[2], 38, 23, 40, 24, 39, 26)
        elif k == "rune":
            cv.dot(39, 24, BRASS[5])
            cv.dot(39, 23, BRASS[3])
            cv.dot(39, 25, BRASS[3])
    each("mark", "head", 37, draw_mark)

    def draw_ears(k):
        for ex, d in ((35, -1), (53, 1)):
            if k == "human":
                cv.disc(SKIN, ex, 21, 1.8, 2.4, outline_c=INK)
                cv.dot(ex, 21, SKIN[2])
            elif k == "elf":
                cv.shaded_poly(SKIN, [ex, 19, ex + d * 6, 17, ex + d * 4, 22, ex, 23], outline_c=INK)
                cv.line(SKIN[2], ex + d, 20, ex + d * 4, 19)
            elif k == "fin":
                cv.shaded_poly(JADE, [ex, 18, ex + d * 6, 16, ex + d * 5, 22, ex + d * 2, 24, ex, 23], outline_c=INK)
                cv.line(JADE[4], ex + d, 20, ex + d * 4, 19)
    each("ears", "head", 38, draw_ears)

    # ------------------------------------------------------------------
    # 5. ORGANIC UN-BOXED RPG HAIRSTYLES (Selective inner shading, zero blocky frames!)
    # ------------------------------------------------------------------
    def draw_hair_underlay():
        cv.shaded_poly(HAIR[0], [33, 18, 34, 10, 39, 6, 49, 6, 54, 10, 55, 18, 53, 27, 35, 27], outline_c=INK)
    emit("hair-underlay", "head", 4, {}, draw_hair_underlay)

    def draw_hairline():
        cv.shaded_poly(HAIR[1], [35, 14, 38, 8, 50, 8, 53, 14, 51, 15, 44, 12, 37, 15], outline_c=None)
    emit("hairline", "head", 38, {}, draw_hairline)

    # Swept style (Male Reference tousled adventurer hair & Female layered swept hair!)
    for gender in ("male", "female"):
        m = (gender == "male")
        match = {"gender": gender, "hairStyle": "swept"}

        def draw_swept_nape(m=m):
            if m:
                cv.shaded_poly(HAIR, [33, 14, 55, 14, 56, 23, 53, 27, 35, 27, 32, 23], light_bias=-0.4, outline_c=INK)
            else:
                cv.shaded_poly(HAIR, [31, 14, 57, 14, 59, 28, 56, 36, 51, 38, 37, 38, 32, 36, 29, 28], light_bias=-0.3, outline_c=INK)
        emit(f"swept-nape-{gender}", "head", 3, match, draw_swept_nape)

        def draw_swept_crown(m=m):
            # Lush organic RPG crown with seamless forehead blend!
            pts = [
                32, 18, 31, 14, 34, 9, 39, 5, 45, 4, 51, 6, 55, 10, 57, 15, 56, 19,
                53, 15, 48, 12, 44, 11, 39, 13, 35, 16
            ]
            cv.shaded_poly(HAIR, pts, light_bias=0.2, outline_c=INK)
            cv.shaded_poly(HAIR, [33, 13, 29, 12, 34, 9], outline_c=INK)
            cv.shaded_poly(HAIR, [46, 5, 50, 3, 52, 7], outline_c=INK)
            cv.shaded_poly(HAIR, [54, 12, 58, 13, 55, 16], outline_c=INK)
            # Soften interior forehead edge so bangs blend seamlessly without a black crease
            cv.shaded_poly(HAIR[2], [36, 11, 52, 11, 51, 14, 37, 14], outline_c=None)
            cv.line(HAIR[3], 36, 10, 42, 7, 48, 8, 53, 12)
            cv.line(HAIR[4], 38, 8, 43, 6, 47, 7)
            cv.line(HAIR[5], 40, 7, 43, 6)
            cv.line(HAIR[1], 44, 9, 49, 11)
        emit(f"swept-crown-{gender}", "head", 39, match, draw_swept_crown)

        def draw_swept_sides(m=m):
            # Slender tapered temple wisps (NOT boxy bars! Ears stay nicely visible on Male!)
            if m:
                cv.shaded_poly(HAIR, [34, 14, 36, 14, 36, 20, 34, 21, 33, 17], outline_c=HAIR[0])
                cv.shaded_poly(HAIR, [52, 14, 54, 14, 55, 17, 54, 21, 52, 20], outline_c=HAIR[0])
            else:
                cv.shaded_poly(HAIR, [33, 14, 36, 14, 35, 29, 32, 31, 31, 22], outline_c=INK)
                cv.shaded_poly(HAIR, [52, 14, 55, 14, 57, 22, 56, 31, 53, 29], outline_c=INK)
                cv.line(HAIR[4], 33, 17, 33, 25)
                cv.line(HAIR[3], 55, 17, 55, 25)
        emit(f"swept-sides-{gender}", "head", 40, match, draw_swept_sides)

    for hs in slots["hairStyle"]:
        if hs == "swept":
            continue
        is_long = hs in ("cascade", "moon", "curls")
        is_short = hs in ("spiky", "wild")

        def draw_back_hair(k=hs, is_long=is_long, is_short=is_short):
            if k == "ponytail":
                cv.shaded_poly(HAIR, [33, 14, 55, 14, 56, 26, 53, 30, 35, 30, 32, 26], light_bias=-0.25, outline_c=INK)
            elif k == "bob":
                cv.shaded_poly(HAIR, [31, 14, 57, 14, 58, 29, 54, 36, 49, 34, 39, 34, 34, 36, 30, 29], light_bias=-0.15, outline_c=INK)
                cv.line(HAIR[3], 33, 22, 34, 32)
                cv.line(HAIR[3], 55, 22, 54, 32)
            elif is_long:
                end_y = 62 if k == "cascade" else 58
                cv.shaded_poly(HAIR, [32, 14, 56, 14, 59, 34, 60, end_y - 6, 54, end_y, 44, end_y - 3, 34, end_y, 28, end_y - 6, 29, 34], light_bias=-0.25, outline_c=INK)
                for vx in (34, 41, 49, 55):
                    cv.line(HAIR[1], vx, 28, vx + (1 if vx > 44 else -1), end_y - 5)
                    cv.line(HAIR[3], vx + 1, 26, vx + 1, end_y - 10)
            elif k == "twist":
                cv.disc(HAIR, 44, 6, 7.5, 5.2, outline_c=INK, light_bias=0.2)
                cv.line(BRASS[4], 38, 8, 44, 9, 50, 8)
                cv.shaded_poly(HAIR, [33, 14, 55, 14, 55, 26, 33, 26], light_bias=-0.3, outline_c=INK)
            else:
                h = 27 if is_short else 31
                cv.shaded_poly(HAIR, [33, 14, 55, 14, 56, h, 44, h + 2, 32, h], light_bias=-0.3, outline_c=INK)

        emit(f"hair-{hs}", "head", 3, {"hairStyle": hs}, draw_back_hair)

        if hs in ("ponytail", "twintail", "longbraid", "moon"):
            def draw_tails(k=hs):
                if k == "ponytail":
                    # Iconic Female Reference lush cascading ponytail with wispy wavy tips!
                    cv.shaded_poly(HAIR, [
                        47, 5, 54, 6, 58, 12, 60, 22, 64, 30,
                        61, 35, 65, 42, 60, 41, 58, 45, 54, 40,
                        51, 31, 50, 18
                    ], light_bias=0.1, outline_c=INK)
                    cv.line(HAIR[4], 52, 9, 56, 18, 59, 28)
                    cv.line(HAIR[1], 55, 15, 55, 31)
                    cv.line(HAIR[3], 57, 24, 62, 35)
                elif k == "twintail":
                    # Sleek, graceful, tapered curved twin tails (ZERO sausages!)
                    for d in (-1, 1):
                        sx = 44 + d * 11
                        pts = [
                            sx, 11, sx + d * 4, 13, sx + d * 8, 24,
                            sx + d * 9, 36, sx + d * 6, 45, sx + d * 4, 41,
                            sx + d * 5, 31, sx + d * 2, 20
                        ]
                        cv.shaded_poly(HAIR, pts, light_bias=0.1 if d < 0 else -0.1, outline_c=INK)
                        cv.line(HAIR[4], sx + d * 4, 16, sx + d * 6, 29)
                        cv.disc(RUBY, sx + d * 1, 12, 1.8, 1.8, outline_c=INK)
                elif k == "longbraid":
                    # Visible woven braid curving cleanly over front-left shoulder!
                    for i in range(9):
                        bx = 34 - int(round(min(3, i * 0.35))) + (1 if i % 2 else -1)
                        by = 21 + i * 4
                        r = max(2.2, 3.8 - i * 0.16)
                        cv.disc(HAIR, bx, by, r, 2.8, outline_c=INK, light_bias=0.15)
                        cv.dot(bx - 1, by - 1, HAIR[4])
                    cv.box(BRASS[4], 29, 55, 5, 2)
                    cv.shaded_poly(HAIR, [30, 57, 34, 57, 32, 65, 29, 63], outline_c=INK)
                elif k == "moon":
                    for d in (-1, 1):
                        sx = 44 + d * 11
                        cv.shaded_poly(HAIR, [sx, 12, sx + d * 5, 15, sx + d * 7, 36, sx + d * 4, 48, sx + d * 2, 34], outline_c=INK)
                        gem(cv, sx + d * 2, 14, SAPPH, 1)
            # Put longbraid over cowl (z=42) so the woven braid drapes in front of the left shoulder!
            z_tail = 42 if hs == "longbraid" else 22
            emit(f"tails-{hs}", "head", z_tail, {"hairStyle": hs}, draw_tails)

        def draw_crown(k=hs):
            pts = [32, 17, 32, 11, 37, 6, 44, 4, 51, 6, 56, 11, 56, 17, 52, 14, 44, 11, 36, 14]
            cv.shaded_poly(HAIR, pts, light_bias=0.25, outline_c=INK)
            cv.shaded_poly(HAIR[2], [36, 10, 52, 10, 51, 13, 37, 13], outline_c=None)
            cv.line(HAIR[4], 38, 8, 43, 6, 49, 8)
            cv.line(HAIR[5], 40, 7, 43, 6)
            if k == "spiky":
                for sx, sy, tx, ty in [(34, 11, 31, 6), (39, 7, 38, 3), (45, 6, 47, 3), (51, 7, 55, 5), (55, 11, 58, 9)]:
                    cv.shaded_poly(HAIR, [sx - 2, sy + 2, tx, ty, sx + 2, sy + 2], light_bias=0.2, outline_c=INK)
            elif k == "wild":
                for sx, sy, tx, ty in [(33, 13, 28, 10), (37, 7, 34, 4), (47, 6, 51, 3), (54, 10, 59, 8), (55, 15, 59, 16)]:
                    cv.shaded_poly(HAIR, [sx - 2, sy + 2, tx, ty, sx + 2, sy + 2], light_bias=0.15, outline_c=INK)
            elif k == "ponytail":
                # Lush high ponytail crown puff on upper-right (matching Female Reference!)
                cv.shaded_poly(HAIR, [44, 5, 51, 4, 56, 8, 54, 12, 46, 10], light_bias=0.2, outline_c=INK)
                cv.line(HAIR[4], 46, 6, 51, 6)
        emit(f"crown-{hs}", "head", 39, {"hairStyle": hs}, draw_crown)

        def draw_temple(k=hs, is_short=is_short):
            # Slender organic tapering side wisps (soft inner border, ZERO boxy frames!)
            lh = 21 if is_short else (32 if k in ("bob", "cascade", "moon", "curls") else 28)
            for d in (-1, 1):
                sx = 44 + d * 9
                pts = [sx, 14, sx + d * 2, 14, sx + d * 3, lh - 4, sx + d * 1, lh + 1, sx, lh - 3]
                cv.shaded_poly(HAIR, pts, light_bias=0.1 if d < 0 else -0.1, outline_c=HAIR[0])
                # Crisp ink ONLY on outer cheek-edge
                cv.line(INK, sx + d * 3, 15, sx + d * 3, lh - 4, sx + d * 1, lh + 1)
                cv.line(HAIR[3], sx + d * 1, 16, sx + d * 1, lh - 4)
        emit(f"temple-{hs}", "head", 40, {"hairStyle": hs}, draw_temple)

        if is_long:
            def draw_front_locks(k=hs):
                for d in (-1, 1):
                    sx = 44 + d * 10
                    cv.shaded_poly(HAIR, [sx, 20, sx + d * 3, 24, sx + d * 4, 42, sx + d * 2, 48, sx, 38], outline_c=INK)
                    cv.line(HAIR[4], sx + d * 2, 24, sx + d * 3, 38)
                    if k == "curls":
                        cv.disc(HAIR, sx + d * 2, 34, 2.8, 3.3, outline_c=INK)
                        cv.disc(HAIR, sx + d * 2, 42, 2.6, 3.0, outline_c=INK)
            emit(f"locks-{hs}", "head", 42, {"hairStyle": hs}, draw_front_locks)

    # 4 Soft, un-boxed airy RPG fringes (z=41, blends seamlessly into crown with zero top seam!)
    def draw_fringe(k):
        if k == "swept":
            cv.shaded_poly(HAIR, [35, 16, 37, 10, 45, 9, 52, 10, 53, 16, 50, 14, 47, 16, 44, 12, 39, 16, 37, 15], light_bias=0.2, outline_c=None)
            cv.line(HAIR[0], 35, 16, 39, 16, 44, 12, 47, 16, 50, 14, 53, 16)
            cv.line(HAIR[4], 38, 11, 43, 10, 48, 11)
        elif k == "part":
            cv.shaded_poly(HAIR, [35, 16, 36, 10, 43, 10, 42, 14, 37, 17], light_bias=0.2, outline_c=None)
            cv.shaded_poly(HAIR, [45, 10, 52, 10, 53, 16, 51, 17, 46, 14], light_bias=0.15, outline_c=None)
            cv.line(HAIR[0], 35, 16, 37, 17, 42, 14)
            cv.line(HAIR[0], 46, 14, 51, 17, 53, 16)
            cv.line(HAIR[4], 37, 11, 41, 11)
            cv.line(HAIR[4], 47, 11, 51, 11)
        elif k == "blunt":
            cv.shaded_poly(HAIR, [35, 16, 37, 10, 51, 10, 53, 16, 44, 15], light_bias=0.2, outline_c=None)
            cv.line(HAIR[0], 35, 16, 44, 15, 53, 16)
            cv.line(HAIR[4], 38, 11, 44, 10, 50, 11)
            cv.dot(41, 15, SKIN[4])
            cv.dot(47, 15, SKIN[4])
        else:  # wisps
            for wx, wy in [(37, 15), (41, 16), (45, 15), (49, 16)]:
                cv.shaded_poly(HAIR, [wx - 2, 10, wx + 2, 10, wx + 1, wy, wx - 1, wy - 1], light_bias=0.2, outline_c=None)
                cv.dot(wx, wy, HAIR[0])
    each("fringe", "head", 41, draw_fringe)

    # ------------------------------------------------------------------
    # 6. TASTEFUL HATS (Full crown coverage!), HAIRPINS, EARRINGS, FACE ACC
    # ------------------------------------------------------------------
    def draw_hat(k):
        if k == "hat":
            cv.shaded_poly(LEATH, [25, 13, 44, 10, 63, 13, 58, 16, 44, 14, 30, 16], outline_c=INK)
            cv.shaded_poly(LEATH, [33, 12, 36, 3, 46, 0, 54, 4, 56, 12], light_bias=0.2, outline_c=INK)
            cv.line(BRASS[4], 34, 11, 44, 10, 54, 11)
            cv.line(RUBY[4], 52, 10, 57, 4)
            cv.dot(57, 4, IVORY)
        elif k == "helmet":
            # Full crown coverage (y=1..15) so spiky hair never pokes above steel helm!
            cv.shaded_poly(STEEL, [30, 15, 31, 7, 36, 2, 52, 2, 57, 7, 58, 15, 44, 13], light_bias=0.3, outline_c=INK)
            cv.line(STEEL[5], 34, 7, 39, 4, 46, 4)
            cv.line(BRASS[3], 31, 14, 44, 12, 57, 14)
            cv.disc(BRASS, 44, 9, 2.5, 2.2, outline_c=INK)
            cv.dot(44, 9, IVORY)
        elif k == "band":
            cv.shaded_poly(RUBY, [33, 12, 44, 10, 55, 12, 55, 15, 44, 13, 33, 15], outline_c=INK)
            cv.line(BRASS[4], 35, 12, 44, 11, 53, 12)
        elif k == "crown":
            cv.shaded_poly(BRASS, [35, 12, 35, 6, 39, 9, 44, 3, 49, 9, 53, 6, 53, 12], light_bias=0.35, outline_c=INK)
            cv.dot(44, 9, RUBY[4])
            cv.dot(44, 4, IVORY)
        elif k == "hood":
            cv.shaded_poly(CAPE, [29, 32, 29, 12, 35, 3, 44, 1, 53, 3, 59, 12, 59, 32, 54, 28, 54, 14, 44, 9, 34, 14, 34, 28], outline_c=INK)
            cv.line(CAPE[4], 33, 14, 37, 6, 44, 4)
    each("hat", "head", 52, draw_hat)

    def draw_pin(k):
        if k == "leaf":
            cv.shaded_poly(BRASS, [33, 11, 38, 12, 36, 16, 32, 14], outline_c=INK)
        elif k == "flower":
            cv.disc(RUBY, 35, 13, 2.5, 2.5, outline_c=INK)
            cv.dot(35, 13, IVORY)
        elif k == "crystal":
            gem(cv, 35, 13, SAPPH, 2)
    each("pin", "head", 53, draw_pin)

    def draw_earrings(k):
        for ex in (35, 53):
            cv.dot(ex, 24, BRASS[4])
            cv.dot(ex, 25, BRASS[3])
            if k == "drop":
                cv.dot(ex, 26, SAPPH[4])
                cv.dot(ex, 27, IVORY)
    each("earrings", "head", 54, draw_earrings)

    def draw_face_acc(k):
        if k == "goggles":
            cv.hline(34, 54, 13, LEATH[1])
            for gx in (40, 48):
                cv.disc(BRASS, gx, 13, 3.2, 2.5, outline_c=INK, light_bias=0.3)
                cv.disc(SAPPH, gx, 13, 1.7, 1.3, outline_c=None)
                cv.dot(gx - 1, 12, IVORY)
            cv.hline(43, 45, 13, BRASS[3])
        elif k == "glasses":
            # Sleek, delicate round warm-brass/dark-frame spectacles (eyes stay crystal clear!)
            for gx in (40, 48):
                cv.hline(gx - 2, gx + 2, 22, DARK[2])
                cv.line(DARK[2], gx - 3, 18, gx - 3, 21)
                cv.line(DARK[2], gx + 3, 18, gx + 3, 21)
                cv.hline(gx - 2, gx + 2, 17, BRASS[3])
                cv.dot(gx - 2, 18, IVORY)
            cv.hline(43, 45, 19, BRASS[3])
        elif k == "monocle":
            gx = 48
            cv.hline(gx - 2, gx + 2, 17, BRASS[4])
            cv.hline(gx - 2, gx + 2, 22, BRASS[4])
            cv.line(BRASS[4], gx - 3, 18, gx - 3, 21)
            cv.line(BRASS[4], gx + 3, 18, gx + 3, 21)
            cv.dot(gx - 2, 18, IVORY)
            cv.line(BRASS[3], 51, 22, 52, 27)
        elif k == "earring":
            cv.dot(35, 24, BRASS[4])
            cv.dot(35, 25, SAPPH[4])
            cv.dot(35, 26, IVORY)
        elif k == "bandaid":
            cv.box(CREAM[4], 49, 23, 4, 2)
            cv.dot(50, 23, CREAM[2])
    each("faceAccessory", "head", 54, draw_face_acc)

    def draw_familiar(k):
        fx, fy = 12, 34
        gem(cv, fx, fy, BRASS if k == "star" else SAPPH, 3)
        cv.line(IVORY, fx - 5, fy, fx + 5, fy)
        cv.line(IVORY, fx, fy - 5, fx, fy + 5)
        cv.dot(fx + 4, fy - 5, BRASS[5])
    each("familiar", "chest", 60, draw_familiar)

    # ------------------------------------------------------------------
    # 7. OFFHAND SHIELDS (z=19, tucked cleanly behind/beside left forearm!)
    # ------------------------------------------------------------------
    def draw_offhand(k):
        cx, cy = 18, 79
        if k == "buckler":
            cv.disc(STEEL, cx - 1, cy, 10.5, 19.5, outline_c=INK, light_bias=0.25)
            cv.disc(LEATH, cx + 1, cy, 8.2, 17.5, outline_c=INK, light_bias=0.05)
            for dx in (-4, 0, 4):
                half_h = int(16.5 * math.sqrt(max(0.0, 1.0 - (dx / 8.2) ** 2)))
                cv.line(LEATH[1], cx + 1 + dx, cy - half_h, cx + 1 + dx, cy + half_h)
            cv.hline(cx - 7, cx + 9, cy, STEEL[2])
            cv.hline(cx - 7, cx + 9, cy - 1, STEEL[4])
            cv.disc(STEEL, cx - 1, cy, 3.2, 4.2, outline_c=INK, light_bias=0.4)
            cv.dot(cx - 2, cy - 1, IVORY)
            for ry in (-15, -8, 8, 15):
                cv.dot(cx - 7, cy + ry, BRASS[4])
        elif k == "shield":
            pts = [cx - 9, cy - 16, cx + 1, cy - 19, cx + 8, cy - 15, cx + 7, cy + 5, cx - 1, cy + 18, cx - 8, cy + 5]
            cv.shaded_poly(STEEL, pts, light_bias=0.25, outline_c=INK)
            in_pts = [cx - 6, cy - 13, cx + 1, cy - 15, cx + 5, cy - 12, cx + 4, cy + 3, cx - 1, cy + 13, cx - 5, cy + 3]
            cv.shaded_poly(CAPE, in_pts, light_bias=0.1, outline_c=INK)
            cv.line(BRASS[4], cx, cy - 13, cx - 1, cy + 11)
            cv.hline(cx - 5, cx + 4, cy - 4, BRASS[4])
            gem(cv, cx, cy - 4, BRASS, 2)

    each("offhand", "handL", 19, draw_offhand)

    # ------------------------------------------------------------------
    # 8. 11 CRISP RPG WEAPONS (Aligned to closed fist at (66, 76), fingers z=56 in front!)
    # ------------------------------------------------------------------
    for tool in slots["toolStyle"]:
        if tool == "none":
            continue
        for carry in ("hand", "back"):
            stowed = (carry == "back")
            gx, gy = (44, 54) if stowed else (66, 76)
            z = 1 if stowed else 50
            bone = "chest" if stowed else "handR"

            def draw_tool(k=tool, stowed=stowed, gx=gx, gy=gy):
                if stowed:
                    ang = -0.58
                elif k in ("sword", "great", "dagger"):
                    ang = -0.42
                elif k == "pickaxe":
                    ang = 0.42
                elif k == "axe":
                    ang = 0.20
                elif k in ("staff", "spear", "orb"):
                    ang = 0.10
                else:
                    ang = 0.0

                ca, sa = math.cos(ang), math.sin(ang)

                def tx(u, v):
                    return (gx + u * ca - v * sa, gy + u * sa + v * ca)

                def tpoly(ramp, pts, bias=0.15):
                    out = []
                    for i in range(0, len(pts), 2):
                        px, py = tx(pts[i], pts[i + 1])
                        out.extend([px, py])
                    cv.shaded_poly(ramp, out, light_bias=bias, outline_c=INK)

                def tline(c, *pts):
                    out = []
                    for i in range(0, len(pts), 2):
                        px, py = tx(pts[i], pts[i + 1])
                        out.extend([px, py])
                    cv.line(c, *out)

                if k == "pickaxe":
                    tpoly(LEATH, [-2, -31, 2, -31, 2, 20, -2, 20])
                    tline(LEATH[4], -1, -29, -1, 18)
                    tpoly(STEEL, [-16, -21, -8, -30, 0, -32, 9, -30, 18, -20, 10, -25, 0, -27, -9, -25], bias=0.35)
                    tline(STEEL[5], -10, -27, 0, -30, 10, -28)
                    tpoly(BRASS, [-3, -33, 3, -33, 3, -25, -3, -25], bias=0.35)
                elif k in ("sword", "great", "dagger"):
                    bw = 4.3 if k == "great" else (2.7 if k == "sword" else 2.2)
                    bl = 46 if k == "great" else (37 if k == "sword" else 20)
                    tpoly(LEATH, [-2, -8, 2, -8, 2, 7, -2, 7])
                    px, py = tx(0, -9)
                    cv.disc(BRASS, px, py, 2.4, 2.4, outline_c=INK)
                    tpoly(STEEL, [-bw, 8, bw, 8, bw - 0.5, bl - 6, 0, bl, -(bw - 0.5), bl - 6], bias=0.35)
                    tline(WHITE, -0.5, 10, -0.5, bl - 4)
                    tline(STEEL[1], bw - 1, 10, bw - 1, bl - 7)
                    cw = 9 if k == "great" else (7 if k == "sword" else 5)
                    tpoly(BRASS, [-cw, 6, -3, 8, 3, 8, cw, 6, cw - 1, 10, 0, 11, -(cw - 1), 10], bias=0.35)
                    px, py = tx(0, 9)
                    cv.dot(px, py, SAPPH[4])
                elif k == "spear":
                    tpoly(LEATH, [-1.5, -36, 1.5, -36, 1.5, 44, -1.5, 44])
                    tline(LEATH[4], -0.5, -34, -0.5, 42)
                    tpoly(STEEL, [0, -52, 4.5, -37, 0, -31, -4.5, -37], bias=0.35)
                    tline(WHITE, 0, -49, 0, -34)
                    tpoly(RUBY, [-2, -32, 6, -29, 10, -21, 1, -25])
                elif k == "axe":
                    tpoly(LEATH, [-2, -34, 2, -34, 2, 24, -2, 24])
                    tpoly(STEEL, [-2, -34, 8, -32, 15, -37, 16, -22, 9, -15, 6, -23, -2, -26], bias=0.35)
                    tline(WHITE, 14, -33, 14, -23, 10, -18)
                    tpoly(BRASS, [-3, -34, 3, -34, 3, -26, -3, -26], bias=0.35)
                elif k in ("staff", "orb"):
                    end_b = 46 if k == "staff" else 16
                    top_b = -34 if k == "staff" else -20
                    tpoly(LEATH, [-2, top_b, 2, top_b, 2, end_b, -2, end_b])
                    tline(LEATH[4], -1, top_b + 2, -1, end_b - 2)
                    tpoly(BRASS, [-3, -3, 3, -3, 3, 3, -3, 3], bias=0.3)
                    tpoly(BRASS, [-6, top_b - 3, 0, top_b + 2, 6, top_b - 3, 5, top_b + 2, 0, top_b + 6, -5, top_b + 2], bias=0.35)
                    cx, cy = tx(0, top_b - 7)
                    cv.shaded_poly(RUBY if k == "orb" else SAPPH, [cx, cy - 7, cx + 5, cy, cx, cy + 6, cx - 5, cy], light_bias=0.4, outline_c=INK)
                    cv.dot(cx - 1, cy - 2, WHITE)
                    cv.dot(cx - 1, cy - 1, IVORY)
                elif k == "bow":
                    tpoly(LEATH, [1, -34, 9, -20, 4, 0, 9, 20, 1, 34, 5, 19, 0, 0, 5, -19])
                    tline(CREAM[4], 1, -33, 1, 33)
                    tpoly(BRASS, [-1, -4, 4, -4, 4, 4, -1, 4])
                elif k == "lantern":
                    tline(INK, -4, 6, -2, 0, 2, 0, 4, 6)
                    tpoly(BRASS, [-6, 6, 6, 6, 7, 10, -7, 10], bias=0.3)
                    tpoly(BRASS, [-5, 10, 5, 10, 5, 22, -5, 22], bias=0.1)
                    tpoly(IVORY, [-3, 11, 3, 11, 3, 20, -3, 20], bias=0.5)
                    tline(BRASS[3], 0, 10, 0, 22)
                    tpoly(BRASS, [-6, 21, 6, 21, 5, 24, -5, 24], bias=0.2)
                elif k == "compass":
                    px, py = tx(0, 7)
                    cv.disc(BRASS, px, py, 6.2, 6.2, outline_c=INK, light_bias=0.3)
                    cv.disc(CREAM, px, py, 4.2, 4.2, outline_c=INK)
                    cv.line(RUBY[3], px - 2, py + 2, px + 2, py - 2)
                    cv.dot(px, py, BRASS[5])

            emit(f"stowed-{tool}" if stowed else tool, bone, z, {"toolStyle": tool, "carry": carry}, draw_tool)

    return front_parts


def main():
    rig_path = os.path.join(ROOT, "rig.json")
    cat_path = os.path.join(ROOT, "catalog.json")
    with open(rig_path, "r", encoding="utf-8") as f:
        rig = json.load(f)

    front_dir = os.path.join(ROOT, "parts", "front")
    for fn in os.listdir(front_dir):
        if fn.endswith(".png"):
            os.remove(os.path.join(front_dir, fn))

    new_front = build_front_parts(rig)
    other_parts = [p for p in rig["parts"] if not p["path"].startswith("front/")]

    rig["dyes"] = DYES
    rig["parts"] = sorted(new_front + other_parts, key=lambda p: p["z"])

    with open(rig_path, "w", encoding="utf-8") as f:
        json.dump(rig, f, indent=1, ensure_ascii=False)
        f.write("\n")

    color_keys = {
        "hairStyle": ["hairColor"],
        "fringe": ["hairColor"],
        "gender": ["skinTone"],
        "eyeShape": ["eyeColor"],
        "cape": ["capeColor"],
        "outfitStyle": ["outfitColor"],
        "shoeStyle": ["shoeColor"],
    }
    gender_opts = list(next(s for s in rig["slots"] if s["key"] == "gender")["options"].keys())
    assets = []
    for s in rig["slots"]:
        for val, name in s["options"].items():
            layers = [p for p in rig["parts"] if p["match"].get(s["key"]) == val]
            dirs = list(dict.fromkeys(p["path"].split("/")[0] for p in layers)) if layers else rig["directions"]
            assets.append({
                "colors": color_keys.get(s["key"], []),
                "id": f"{s['key']}:{val}",
                "name": name,
                "category": s["group"],
                "slot": s["key"],
                "directions": dirs,
                "layers": [p["path"] for p in layers],
                "bodies": [val] if s["key"] == "gender" else gender_opts,
                "rarity": "common",
                "unlock": None,
            })
    with open(cat_path, "w", encoding="utf-8") as f:
        json.dump(assets, f, indent=1, ensure_ascii=False)
        f.write("\n")

    print(f"V2 Generated {len(new_front)} front parts. Total rig parts: {len(rig['parts'])}.")


if __name__ == "__main__":
    main()
