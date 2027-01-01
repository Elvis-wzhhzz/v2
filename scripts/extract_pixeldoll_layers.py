#!/usr/bin/env python3
"""
PixelDoll-style Layer Extraction & Alignment Engine (V2 — Zero-Defect QA Polish)
for 《矿工传说》V2 探脉长.
"""

import ctypes
import math
import os
import struct
import zlib
from collections import deque

BRAIN = "/data00/home/kongjiacong/.botmux-personal/.gemini/antigravity-cli/botmux-terminal/99b350b2-1a33-4361-b954-0add5dc09367/brain/3c30bdd8-cdf8-449f-9037-1843578ba2b4"
OUTBOX = "/data00/home/kongjiacong/.botmux-personal/.botmux/data/sandboxes/99b350b2-1a33-4361-b954-0add5dc09367/outbox"
DOLL_DIR = "/data00/home/kongjiacong/person/v2-surveyor/src/assets/pixel/doll"

CW, CH = 448, 640

_gdk = ctypes.CDLL("/usr/lib/x86_64-linux-gnu/libgdk_pixbuf-2.0.so.0")
_gdk.gdk_pixbuf_new_from_file.argtypes = [ctypes.c_char_p, ctypes.c_void_p]
_gdk.gdk_pixbuf_new_from_file.restype = ctypes.c_void_p
_gdk.gdk_pixbuf_get_width.argtypes = [ctypes.c_void_p]
_gdk.gdk_pixbuf_get_height.argtypes = [ctypes.c_void_p]
_gdk.gdk_pixbuf_get_rowstride.argtypes = [ctypes.c_void_p]
_gdk.gdk_pixbuf_get_n_channels.argtypes = [ctypes.c_void_p]
_gdk.gdk_pixbuf_get_pixels.argtypes = [ctypes.c_void_p]
_gdk.gdk_pixbuf_get_pixels.restype = ctypes.c_void_p


def load_image_rgba(path):
    err = ctypes.c_void_p(0)
    pb = _gdk.gdk_pixbuf_new_from_file(path.encode("utf-8"), ctypes.byref(err))
    if not pb:
        raise RuntimeError(f"Failed to load image: {path}")
    w = _gdk.gdk_pixbuf_get_width(pb)
    h = _gdk.gdk_pixbuf_get_height(pb)
    rs = _gdk.gdk_pixbuf_get_rowstride(pb)
    ch = _gdk.gdk_pixbuf_get_n_channels(pb)
    raw = ctypes.string_at(_gdk.gdk_pixbuf_get_pixels(pb), rs * h)
    out = bytearray(w * h * 4)
    if ch == 4:
        for y in range(h):
            out[y * w * 4:(y + 1) * w * 4] = raw[y * rs:y * rs + w * 4]
    else:
        for y in range(h):
            row = raw[y * rs:y * rs + w * 3]
            dst = y * w * 4
            for x in range(w):
                si = x * 3
                di = dst + x * 4
                out[di] = row[si]
                out[di + 1] = row[si + 1]
                out[di + 2] = row[si + 2]
                out[di + 3] = 255
    return w, h, out


def save_png_rgba(path, w, h, rgba):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    raw = bytearray((w * 4 + 1) * h)
    stride = w * 4 + 1
    for y in range(h):
        raw[y * stride] = 0
        raw[y * stride + 1:(y + 1) * stride] = rgba[y * w * 4:(y + 1) * w * 4]

    def chunk(typ, data):
        return struct.pack(">I", len(data)) + typ + data + struct.pack(">I", zlib.crc32(typ + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 6)) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)


def color_dist(r1, g1, b1, r2, g2, b2):
    return abs(r1 - r2) + abs(g1 - g2) + abs(b1 - b2)


def remove_bg_fast(w, h, rgba, bg_rgb=None, tol=38):
    """Fast flood-fill bg removal + interior pocket keying + halo cleanup."""
    out = bytearray(rgba)
    if bg_rgb is not None:
        bgr, bgg, bgb = bg_rgb
    else:
        corners = [(4, 4), (w - 5, 4), (4, h - 5), (w - 5, h - 5)]
        bgr = sum(out[(y * w + x) * 4] for x, y in corners) // 4
        bgg = sum(out[(y * w + x) * 4 + 1] for x, y in corners) // 4
        bgb = sum(out[(y * w + x) * 4 + 2] for x, y in corners) // 4

    def is_bg(i):
        if out[i + 3] == 0:
            return False
        r, g, b = out[i], out[i + 1], out[i + 2]
        sat = max(r, g, b) - min(r, g, b)
        return sat <= 26 and color_dist(r, g, b, bgr, bgg, bgb) <= tol

    vis = bytearray(w * h)
    q = deque()
    # Seed from all 4 image edges AND any opaque bg pixel bordering already-transparent padding!
    for y in range(h):
        for x in range(w):
            p = y * w + x
            if out[p * 4 + 3] == 0:
                continue
            on_edge = (x == 0 or x == w - 1 or y == 0 or y == h - 1)
            if not on_edge:
                on_edge = (out[((y - 1) * w + x) * 4 + 3] == 0 or out[((y + 1) * w + x) * 4 + 3] == 0 or
                           out[(y * w + x - 1) * 4 + 3] == 0 or out[(y * w + x + 1) * 4 + 3] == 0)
            if on_edge and is_bg(p * 4):
                vis[p] = 1
                q.append((x, y))
    while q:
        x, y = q.popleft()
        out[(y * w + x) * 4 + 3] = 0
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h:
                np = ny * w + nx
                if not vis[np] and is_bg(np * 4):
                    vis[np] = 1
                    q.append((nx, ny))

    # Interior pockets matching exact bg color (between legs, between arm & waist)
    vis2 = bytearray(w * h)
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            p = y * w + x
            if vis[p] or vis2[p]:
                continue
            i = p * 4
            r, g, b = out[i], out[i + 1], out[i + 2]
            if max(r, g, b) - min(r, g, b) <= 16 and color_dist(r, g, b, bgr, bgg, bgb) <= 22:
                comp = []
                cq = deque([(x, y)])
                vis2[p] = 1
                while cq:
                    cx, cy = cq.popleft()
                    comp.append((cx, cy))
                    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < w and 0 <= ny < h:
                            np = ny * w + nx
                            if not vis[np] and not vis2[np]:
                                ni = np * 4
                                nr, ng, nb = out[ni], out[ni + 1], out[ni + 2]
                                if max(nr, ng, nb) - min(nr, ng, nb) <= 18 and color_dist(nr, ng, nb, bgr, bgg, bgb) <= 26:
                                    vis2[np] = 1
                                    cq.append((nx, ny))
                if len(comp) >= 10:
                    avg_d = sum(color_dist(out[(cy * w + cx) * 4], out[(cy * w + cx) * 4 + 1], out[(cy * w + cx) * 4 + 2], bgr, bgg, bgb) for cx, cy in comp) / len(comp)
                    if avg_d <= 14:
                        for cx, cy in comp:
                            out[(cy * w + cx) * 4 + 3] = 0

    # Clean 1-2px JPEG grey halo fringes along transparent edges
    for _ in range(2):
        to_clear = []
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                i = (y * w + x) * 4
                if out[i + 3] == 0:
                    continue
                if (out[((y - 1) * w + x) * 4 + 3] == 0 or out[((y + 1) * w + x) * 4 + 3] == 0 or
                        out[(y * w + x - 1) * 4 + 3] == 0 or out[(y * w + x + 1) * 4 + 3] == 0):
                    r, g, b = out[i], out[i + 1], out[i + 2]
                    sat = max(r, g, b) - min(r, g, b)
                    if sat <= 24 and color_dist(r, g, b, bgr, bgg, bgb) <= 68:
                        to_clear.append(i)
        for i in to_clear:
            out[i + 3] = 0

    return out


def remove_ground_bar_safe(w, h, rgba):
    """Safely remove ONLY the flat muted grey-slate shadow bar outside/beside boots without touching silver steel boots!"""
    out = bytearray(rgba)
    # Shadow bar is a flat slate color ~(104..134, 114..140, 124..148) in the bottom 8% of the image,
    # connected horizontally to the left/right edges of the feet (outside the dark boot outline!).
    # Flood-fill ONLY pixels matching exact shadow-bar color starting from the far left/right of the bottom band!
    y_start = int(h * 0.925)
    bar_r, bar_g, bar_b = 114, 124, 134

    def is_bar(i):
        if out[i + 3] == 0:
            return False
        r, g, b = out[i], out[i + 1], out[i + 2]
        # Must be flat muted slate grey (NOT dark outline < 75, NOT bright steel highlight > 152, NOT brown r > b)
        return (80 <= r <= 148 and 90 <= g <= 154 and 100 <= b <= 162 and
                b >= r + 3 and (b - r) <= 28 and abs(g - (r + b) // 2) <= 10)

    vis = bytearray(w * h)
    q = deque()
    # Seed from pixels in bottom band that touch transparent space above (the exposed bar wings & between-boots strip!)
    for y in range(y_start, h):
        for x in range(1, w - 1):
            p = y * w + x
            if not vis[p] and is_bar(p * 4):
                # Check if pixel above (3..6px up) is transparent — true for bar wings & center gap, FALSE for steel boot interior!
                above_clear = all(out[(max(0, y - d) * w + x) * 4 + 3] == 0 for d in (12, 18))
                if above_clear:
                    vis[p] = 1
                    q.append((x, y))
    while q:
        x, y = q.popleft()
        out[(y * w + x) * 4 + 3] = 0
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and y_start <= ny < h:
                np = ny * w + nx
                if not vis[np] and is_bar(np * 4):
                    vis[np] = 1
                    q.append((nx, ny))
    return out


def resample_to_frame(sw, sh, srgba, scale, cx_src, sole_y_src, target_cx=220, target_sole=582):
    """Resample source into 448x640 canvas anchored cleanly on (target_cx, target_sole).
    target_cx=220 gives extra breathing room on the right for held swords/pickaxes/staves!"""
    dst = bytearray(CW * CH * 4)
    for dy in range(CH):
        sy = int(round(sole_y_src + (dy - target_sole) / scale))
        if sy < 0 or sy >= sh:
            continue
        srow = sy * sw * 4
        drow = dy * CW * 4
        for dx in range(CW):
            sx = int(round(cx_src + (dx - target_cx) / scale))
            if sx < 0 or sx >= sw:
                continue
            si = srow + sx * 4
            if srgba[si + 3] >= 128:
                di = drow + dx * 4
                dst[di:di + 4] = bytes([srgba[si], srgba[si + 1], srgba[si + 2], 255])
    return dst


def find_char_metrics(w, h, rgba):
    y0, y1 = h, 0
    for y in range(h):
        for x in range(w):
            if rgba[(y * w + x) * 4 + 3] >= 128:
                if y < y0:
                    y0 = y
                if y > y1:
                    y1 = y
    bxs = [x for y in range(max(0, y1 - max(15, int(h * 0.04))), y1 + 1)
           for x in range(w) if rgba[(y * w + x) * 4 + 3] >= 128]
    cx = (min(bxs) + max(bxs)) / 2.0 if bxs else w / 2.0
    return y0, y1, cx


def align_to_ref(ref_rgba, var_rgba, anchor_box, max_shift=8):
    x0, y0, x1, y1 = anchor_box
    best_score = 1e18
    best = (0, 0)
    for step in (2, 1):
        cand = [(dx, dy) for dx in range(-max_shift, max_shift + 1, 2) for dy in range(-max_shift, max_shift + 1, 2)] if step == 2 else [
            (best[0] + ox, best[1] + oy) for ox in (-2, -1, 0, 1, 2) for oy in (-2, -1, 0, 1, 2)
        ]
        for dx, dy in cand:
            err = 0
            cnt = 0
            for y in range(y0, y1, 3):
                if y - dy < 0 or y - dy >= CH:
                    continue
                ry = y * CW * 4
                vy = (y - dy) * CW * 4
                for x in range(x0, x1, 3):
                    vx = x - dx
                    if vx < 0 or vx >= CW:
                        continue
                    ri = ry + x * 4
                    vi = vy + vx * 4
                    ra, va = ref_rgba[ri + 3], var_rgba[vi + 3]
                    if ra == 0 and va == 0:
                        continue
                    if (ra > 0) != (va > 0):
                        err += 400
                    else:
                        err += abs(ref_rgba[ri] - var_rgba[vi]) + abs(ref_rgba[ri + 1] - var_rgba[vi + 1]) + abs(ref_rgba[ri + 2] - var_rgba[vi + 2])
                    cnt += 1
            score = err / max(1, cnt)
            if score < best_score:
                best_score = score
                best = (dx, dy)
    dx, dy = best
    if dx == 0 and dy == 0:
        return var_rgba, (0, 0)
    shifted = bytearray(CW * CH * 4)
    for y in range(CH):
        sy = y - dy
        if sy < 0 or sy >= CH:
            continue
        for x in range(CW):
            sx = x - dx
            if sx < 0 or sx >= CW:
                continue
            si = (sy * CW + sx) * 4
            if var_rgba[si + 3]:
                di = (y * CW + x) * 4
                shifted[di:di + 4] = var_rgba[si:si + 4]
    return shifted, (dx, dy)


def diff_layer(var_rgba, base_rgba, thr=52, region=None, min_comp=20):
    out = bytearray(CW * CH * 4)
    rx0, ry0, rx1, ry1 = region if region else (0, 0, CW, CH)
    mask = bytearray(CW * CH)
    for y in range(ry0, ry1):
        for x in range(rx0, rx1):
            i = (y * CW + x) * 4
            va = var_rgba[i + 3]
            if va == 0:
                continue
            ba = base_rgba[i + 3]
            if ba == 0:
                mask[y * CW + x] = 1
            else:
                d = color_dist(var_rgba[i], var_rgba[i + 1], var_rgba[i + 2], base_rgba[i], base_rgba[i + 1], base_rgba[i + 2])
                if d >= thr:
                    mask[y * CW + x] = 1
    vis = bytearray(CW * CH)
    for y in range(ry0, ry1):
        for x in range(rx0, rx1):
            p = y * CW + x
            if not mask[p] or vis[p]:
                continue
            comp = []
            q = deque([(x, y)])
            vis[p] = 1
            while q:
                cx, cy = q.popleft()
                comp.append((cx, cy))
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = cx + dx, cy + dy
                    if rx0 <= nx < rx1 and ry0 <= ny < ry1:
                        np = ny * CW + nx
                        if mask[np] and not vis[np]:
                            vis[np] = 1
                            q.append((nx, ny))
            if len(comp) >= min_comp:
                for cx, cy in comp:
                    i = (cy * CW + cx) * 4
                    out[i:i + 4] = var_rgba[i:i + 4]
    return out


def keep_largest_components(rgba, min_size=45):
    """Remove tiny stray dust components anywhere in a layer."""
    out = bytearray(CW * CH * 4)
    vis = bytearray(CW * CH)
    for y in range(CH):
        for x in range(CW):
            p = y * CW + x
            if vis[p] or rgba[p * 4 + 3] < 128:
                continue
            comp = []
            q = deque([(x, y)])
            vis[p] = 1
            while q:
                cx, cy = q.popleft()
                comp.append((cx, cy))
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = cx + dx, cy + dy
                    if 0 <= nx < CW and 0 <= ny < CH:
                        np = ny * CW + nx
                        if not vis[np] and rgba[np * 4 + 3] >= 128:
                            vis[np] = 1
                            q.append((nx, ny))
            if len(comp) >= min_size:
                for cx, cy in comp:
                    i = (cy * CW + cx) * 4
                    out[i:i + 4] = rgba[i:i + 4]
    return out


def add_bottom_hem_outline(rgba, hem_y_fn, outline_rgb=(35, 23, 30)):
    """Crop cape cleanly along a curved hem_y_fn(x) and add a crisp 4px dark pixel-art hem outline."""
    out = bytearray(CW * CH * 4)
    for y in range(CH):
        for x in range(CW):
            hy = hem_y_fn(x)
            if y > hy:
                continue
            i = (y * CW + x) * 4
            if rgba[i + 3] < 128:
                continue
            if y >= hy - 4:
                out[i] = outline_rgb[0]
                out[i + 1] = outline_rgb[1]
                out[i + 2] = outline_rgb[2]
                out[i + 3] = 255
            else:
                out[i:i + 4] = rgba[i:i + 4]
    return out


def crop_region(rgba, pred):
    out = bytearray(CW * CH * 4)
    for y in range(CH):
        for x in range(CW):
            i = (y * CW + x) * 4
            if rgba[i + 3] and pred(x, y, rgba[i], rgba[i + 1], rgba[i + 2]):
                out[i:i + 4] = rgba[i:i + 4]
    return out


def composite(*layers):
    out = bytearray(CW * CH * 4)
    for ly in layers:
        if ly is None:
            continue
        for i in range(0, CW * CH * 4, 4):
            if ly[i + 3] >= 128:
                out[i:i + 4] = ly[i:i + 4]
    return out


def main():
    os.makedirs(DOLL_DIR, exist_ok=True)
    # Center shifted 6px left (cx=218) so held swords & pickaxes on the right have ample margin inside 448px!
    TARGET_CX = 218

    f_ref_path = os.path.join(OUTBOX, "quoted-b0e85cca18c355d4/0-img_v3_0218u_bd3ee034-0772-4b70-9396-050f61a53fag.jpg")
    m_ref_path = os.path.join(OUTBOX, "quoted-41080c01e275c780/0-img_v3_0218u_42e95829-b565-494c-a74a-26dc741e7ddg.jpg")
    f_nocape_path = os.path.join(BRAIN, "rpg_character_no_cloak_1798807037568.jpg")
    m_nocape_path = os.path.join(BRAIN, "rpg_character_unarmored_no_cloak_shield_swords_1798807057347.jpg")

    # Resample FIRST to ~512px before flood-fill? No, 1024->448 directly via corner-sampled clean resampling!
    # Wait: resample raw RGB to 448x640 FIRST, THEN run remove_bg_fast on 448x640 -> 5x FASTER and cleaner!
    def prep_master(path, target_h):
        w, h, rgba = load_image_rgba(path)
        clean = remove_ground_bar_safe(w, h, remove_bg_fast(w, h, rgba))
        y0, y1, cx = find_char_metrics(w, h, clean)
        sc = target_h / (y1 - y0)
        fitted = resample_to_frame(w, h, clean, sc, cx, y1, target_cx=TARGET_CX)
        return w, h, sc, cx, y1, fitted

    fw, fh, f_scale, fcx, fy1, f_base = prep_master(f_nocape_path, 540.0)
    mw, mh, m_scale, mcx, my1, m_base = prep_master(m_nocape_path, 544.0)
    print(f"Masters ready: F scale={f_scale:.4f}, M scale={m_scale:.4f}")

    def load_var(path, ref_img, anchor_box, is_male=False, max_shift=10):
        vw, vh, vrgba = load_image_rgba(path)
        bg_rgb = (vrgba[(4 * vw + 4) * 4], vrgba[(4 * vw + 4) * 4 + 1], vrgba[(4 * vw + 4) * 4 + 2])
        if not is_male and vw == fw and vh == fh:
            fitted_raw = resample_to_frame(vw, vh, vrgba, f_scale, fcx, fy1, target_cx=TARGET_CX)
            fitted = remove_ground_bar_safe(CW, CH, remove_bg_fast(CW, CH, fitted_raw, bg_rgb=bg_rgb))
        elif is_male and vw == mw and vh == mh:
            fitted_raw = resample_to_frame(vw, vh, vrgba, m_scale, mcx, my1, target_cx=TARGET_CX)
            fitted = remove_ground_bar_safe(CW, CH, remove_bg_fast(CW, CH, fitted_raw, bg_rgb=bg_rgb))
        else:
            vclean = remove_ground_bar_safe(vw, vh, remove_bg_fast(vw, vh, vrgba, bg_rgb=bg_rgb))
            vy0, vy1, vcx = find_char_metrics(vw, vh, vclean)
            vsc = (544.0 if is_male else 540.0) / max(1, (vy1 - vy0))
            fitted = resample_to_frame(vw, vh, vclean, vsc, vcx, vy1, target_cx=TARGET_CX)
        aligned, sh = align_to_ref(ref_img, fitted, anchor_box, max_shift=max_shift)
        print(f"  Aligned {os.path.basename(path):52s} -> {sh}")
        return aligned

    f_ref = load_var(f_ref_path, f_base, (125, 380, 305, 580), max_shift=16)
    m_ref = load_var(m_ref_path, m_base, (135, 380, 305, 580), is_male=True, max_shift=20)

    # ----------------------------------------------------------------
    # FEMALE LAYERS
    # ----------------------------------------------------------------
    f_outfits = {
        "leather": f_base,
        "warden": load_var(os.path.join(BRAIN, "f_outfit_warden_1798806937469.jpg"), f_base, (170, 45, 280, 155)),
        "scholar": load_var(os.path.join(BRAIN, "arcane_scholar_pixel_edit_1798807042767.jpg"), f_base, (170, 45, 280, 155)),
        "adventurer": load_var(os.path.join(BRAIN, "adventurer_linen_tunic_pixel_edit_1798807039924.jpg"), f_base, (170, 45, 280, 155)),
    }
    for oid, img in f_outfits.items():
        # Exclude ponytail tail (x > 258, y < 188) cleanly so short hair/bob shows spotless shoulders!
        body_only = crop_region(img, lambda x, y, r, g, b: (y >= 154 and not (y < 190 and x > 256)))
        save_png_rgba(os.path.join(DOLL_DIR, f"f-outfit-{oid}.png"), CW, CH, body_only)

    # Female Hairstyles
    f_head_pony = crop_region(f_base, lambda x, y, r, g, b: (y <= 158) or (y <= 192 and x >= 248))
    save_png_rgba(os.path.join(DOLL_DIR, "f-hair-ponytail.png"), CW, CH, f_head_pony)

    f_bob_img = load_var(os.path.join(BRAIN, "f_hair_bob_1798806936471.jpg"), f_ref, (135, 300, 295, 560))
    # Strip any crimson cloak-collar specks below y=148!
    f_head_bob = keep_largest_components(crop_region(
        f_bob_img,
        lambda x, y, r, g, b: y <= 162 and not (y >= 145 and r > g * 1.35 and r < 165)
    ), min_size=40)
    save_png_rgba(os.path.join(DOLL_DIR, "f-hair-bob.png"), CW, CH, f_head_bob)

    for hid, fname in (
        ("cascade", "rpg_character_long_hair_pixel_art_v2_1798807056601.jpg"),
        ("longbraid", "rpg_character_side_braid_1798807036974.jpg"),
    ):
        img = load_var(os.path.join(BRAIN, fname), f_ref, (135, 300, 295, 560))
        head_top = crop_region(img, lambda x, y, r, g, b: y <= 155 and not (y >= 145 and r > g * 1.45 and r < 155))
        below_diff = diff_layer(img, f_ref, thr=46, region=(140, 150, 320, 285), min_comp=24)
        # Filter out any crimson cloak pixels accidentally caught in below_diff
        below_diff = crop_region(below_diff, lambda x, y, r, g, b: not (r > g * 1.45 and b > g * 1.05 and r < 160))
        save_png_rgba(os.path.join(DOLL_DIR, f"f-hair-{hid}.png"), CW, CH, keep_largest_components(composite(head_top, below_diff), 35))

    # Female Wink Expression Patch
    f_wink_img = load_var(os.path.join(BRAIN, "rpg_character_wink_1798807036089.jpg"), f_ref, (135, 300, 295, 560))
    f_wink_patch = crop_region(f_wink_img, lambda x, y, r, g, b: 186 <= x <= 252 and 88 <= y <= 152)
    save_png_rgba(os.path.join(DOLL_DIR, "f-face-wink.png"), CW, CH, f_wink_patch)

    # Female Cape (Long Back + Short Curved Back + Front Draped Cowl)
    f_cape_all = diff_layer(f_ref, f_base, thr=42, region=(115, 140, 415, 520), min_comp=30)
    f_cape_front = keep_largest_components(crop_region(f_cape_all, lambda x, y, r, g, b: y <= 236 and x <= 318), 60)
    f_cape_back = keep_largest_components(crop_region(f_cape_all, lambda x, y, r, g, b: not (y <= 236 and x <= 318)), 60)
    save_png_rgba(os.path.join(DOLL_DIR, "f-cape-long-back.png"), CW, CH, f_cape_back)
    save_png_rgba(os.path.join(DOLL_DIR, "f-cape-long-front.png"), CW, CH, f_cape_front)
    f_cape_short_back = add_bottom_hem_outline(f_cape_back, lambda x: int(325 - 0.12 * abs(x - 320)))
    save_png_rgba(os.path.join(DOLL_DIR, "f-cape-short-back.png"), CW, CH, f_cape_short_back)

    # ----------------------------------------------------------------
    # MALE LAYERS
    # ----------------------------------------------------------------
    m_outfits = {
        "adventurer": m_base,
        "warden": load_var(os.path.join(BRAIN, "knight_armor_edit_1798807058882.jpg"), m_base, (170, 40, 280, 165), is_male=True),
        "scholar": load_var(os.path.join(BRAIN, "m_outfit_scholar_1798806937371.jpg"), m_base, (170, 40, 280, 165), is_male=True),
        "leather": load_var(os.path.join(BRAIN, "scout_hunter_pixel_character_1798807058155.jpg"), m_base, (170, 40, 280, 165), is_male=True),
    }
    for oid, img in m_outfits.items():
        body_only = crop_region(img, lambda x, y, r, g, b: y >= 158)
        save_png_rgba(os.path.join(DOLL_DIR, f"m-outfit-{oid}.png"), CW, CH, body_only)

    # Male Hairstyles
    m_head_swept = crop_region(m_base, lambda x, y, r, g, b: y <= 165)
    save_png_rgba(os.path.join(DOLL_DIR, "m-hair-swept.png"), CW, CH, m_head_swept)

    m_spiky_img = load_var(os.path.join(BRAIN, "rpg_hero_spiky_hair_pixel_art_1798807056371.jpg"), m_ref, (135, 320, 305, 560), is_male=True)
    m_head_spiky = crop_region(m_spiky_img, lambda x, y, r, g, b: y <= 162)
    save_png_rgba(os.path.join(DOLL_DIR, "m-hair-spiky.png"), CW, CH, m_head_spiky)

    m_long_img = load_var(os.path.join(BRAIN, "ranger_shoulder_hair_pixelart_v2_1798807068653.jpg"), m_ref, (135, 320, 305, 560), is_male=True)
    m_long_top = crop_region(m_long_img, lambda x, y, r, g, b: y <= 156)
    m_long_diff = diff_layer(m_long_img, m_ref, thr=48, region=(155, 152, 285, 210), min_comp=20)
    # Keep ONLY warm brown hair pixels (r > b + 12) in m_long_diff — zero olive cloak specks!
    m_long_diff = crop_region(m_long_diff, lambda x, y, r, g, b: (r > b + 12) or (r < 48 and g < 42 and b < 45))
    save_png_rgba(os.path.join(DOLL_DIR, "m-hair-cascade.png"), CW, CH, keep_largest_components(composite(m_long_top, m_long_diff), 35))

    # Male Clean-Shaven Face Patch
    m_clean_img = load_var(os.path.join(BRAIN, "rpg_adventurer_clean_shaven_1798807059238.jpg"), m_ref, (135, 320, 305, 560), is_male=True)
    m_clean_patch = crop_region(m_clean_img, lambda x, y, r, g, b: 179 <= x <= 258 and 112 <= y <= 166)
    save_png_rgba(os.path.join(DOLL_DIR, "m-face-clean.png"), CW, CH, m_clean_patch)

    # Male Cape + Back Twin Swords + Offhand Buckler (cleanly separated with ZERO cross-contamination!)
    m_acc_all = diff_layer(m_ref, m_base, thr=45, region=(35, 65, 435, 525), min_comp=25)
    # 1. Twin swords: upper-right diagonal zone behind shoulder (above cape shoulder line y < 0.72*(x-260) + 170)
    def in_twin_zone(x, y):
        return x >= 260 and y <= 248 and (y <= 198 or x >= 292)
    m_twin = keep_largest_components(crop_region(
        m_acc_all,
        lambda x, y, r, g, b: in_twin_zone(x, y) and not (y > 180 and g > b + 6 and r < 145 and g > r - 8)
    ), min_size=35)
    save_png_rgba(os.path.join(DOLL_DIR, "acc-back-twin.png"), CW, CH, m_twin)

    # 2. Wooden Buckler: left side behind left arm
    m_buckler = keep_largest_components(crop_region(m_acc_all, lambda x, y, r, g, b: x <= 164 and 240 <= y <= 490), min_size=80)
    save_png_rgba(os.path.join(DOLL_DIR, "acc-offhand-buckler.png"), CW, CH, m_buckler)

    # 3. Male Cape: exclude twin zone, buckler zone, AND exclude diagonal brown strap pixels below collar!
    m_cape_all = crop_region(
        m_acc_all,
        lambda x, y, r, g, b: (not in_twin_zone(x, y)) and (not (x <= 164 and 240 <= y <= 490)) and y >= 148
    )
    # Front shawl/cowl sits above y <= 238, x <= 325 — keep ONLY olive cowl + silver brooch, no stray torso strap dust!
    m_cape_front = keep_largest_components(crop_region(
        m_cape_all,
        lambda x, y, r, g, b: y <= 238 and x <= 322 and not (y > 218 and x < 265)
    ), min_size=120)
    m_cape_back = keep_largest_components(crop_region(
        m_cape_all,
        lambda x, y, r, g, b: (not (y <= 238 and x <= 322)) and y >= 225 and x >= 170
    ), min_size=120)
    save_png_rgba(os.path.join(DOLL_DIR, "m-cape-long-back.png"), CW, CH, m_cape_back)
    save_png_rgba(os.path.join(DOLL_DIR, "m-cape-long-front.png"), CW, CH, m_cape_front)
    m_cape_short_back = add_bottom_hem_outline(m_cape_back, lambda x: int(330 - 0.10 * abs(x - 325)))
    save_png_rgba(os.path.join(DOLL_DIR, "m-cape-short-back.png"), CW, CH, m_cape_short_back)

    # Steel Kite Shield (tucked cleanly behind left arm!)
    m_kite_img = load_var(os.path.join(BRAIN, "rpg_knight_kite_shield_1798807112064.jpg"), m_ref, (175, 150, 315, 560), is_male=True)
    m_kite_diff = diff_layer(m_kite_img, m_ref, thr=42, region=(35, 215, 174, 495), min_comp=25)
    m_kite_full = crop_region(
        m_kite_img,
        lambda x, y, r, g, b: x <= 160 and 220 <= y <= 490 and (m_kite_diff[(y * CW + x) * 4 + 3] > 0 or m_buckler[(y * CW + x) * 4 + 3] > 0)
    )
    save_png_rgba(os.path.join(DOLL_DIR, "acc-offhand-shield.png"), CW, CH, keep_largest_components(composite(m_kite_full, m_kite_diff), 100))

    # ----------------------------------------------------------------
    # SHARED HEADGEAR (Hat, Miner Helmet, Forehead Goggles)
    # ----------------------------------------------------------------
    hat_img = load_var(os.path.join(BRAIN, "rpg_ranger_hat_edit_1798807073628.jpg"), f_ref, (135, 300, 295, 560))
    hat_layer = keep_largest_components(diff_layer(hat_img, f_ref, thr=42, region=(118, 0, 336, 128), min_comp=25), 100)
    save_png_rgba(os.path.join(DOLL_DIR, "acc-hat-hat.png"), CW, CH, hat_layer)

    helm_img = load_var(os.path.join(BRAIN, "rpg_character_miner_helmet_1798807111449.jpg"), f_ref, (135, 300, 295, 560))
    helm_layer = keep_largest_components(diff_layer(helm_img, f_ref, thr=42, region=(150, 0, 296, 165), min_comp=25), 100)
    save_png_rgba(os.path.join(DOLL_DIR, "acc-hat-helmet.png"), CW, CH, helm_layer)

    gog_img = load_var(os.path.join(BRAIN, "adventurer_pixel_art_goggles_1798807073373.jpg"), f_ref, (135, 300, 295, 560))
    gog_layer = keep_largest_components(diff_layer(gog_img, f_ref, thr=42, region=(160, 35, 290, 118), min_comp=20), 60)
    save_png_rgba(os.path.join(DOLL_DIR, "acc-face-goggles.png"), CW, CH, gog_layer)

    # ----------------------------------------------------------------
    # HELD WEAPONS — ALL THREE RELAXED-GRIP (ZERO ARM/SLEEVE MISMATCH!)
    # ----------------------------------------------------------------
    sword_img = load_var(os.path.join(BRAIN, "rpg_girl_longsword_pixelart_1798807077607.jpg"), f_ref, (115, 40, 255, 560))
    sword_layer = keep_largest_components(diff_layer(sword_img, f_ref, thr=44, region=(240, 315, 447, 565), min_comp=25), 80)
    save_png_rgba(os.path.join(DOLL_DIR, "acc-wpn-sword.png"), CW, CH, sword_layer)

    # Relaxed-grip Pickaxe!
    pick_img = load_var(os.path.join(BRAIN, "rpg_character_pickaxe_1798807235889.jpg"), f_ref, (115, 40, 255, 560))
    pick_layer = keep_largest_components(diff_layer(pick_img, f_ref, thr=44, region=(220, 225, 447, 465), min_comp=25), 80)
    save_png_rgba(os.path.join(DOLL_DIR, "acc-wpn-pickaxe.png"), CW, CH, pick_layer)

    # Relaxed-grip Mage Staff!
    staff_img = load_var(os.path.join(BRAIN, "mage_staff_edit_1798807244318.jpg"), f_ref, (115, 40, 255, 560))
    staff_layer = keep_largest_components(diff_layer(staff_img, f_ref, thr=44, region=(268, 25, 385, 595), min_comp=25), 80)
    save_png_rgba(os.path.join(DOLL_DIR, "acc-wpn-staff.png"), CW, CH, staff_layer)

    print("V2 Zero-Defect PixelDoll extraction complete!")


if __name__ == "__main__":
    main()
