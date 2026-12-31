#!/usr/bin/env python3
"""
ArmourDillo Studio v8.0 — Exact Character Rig Slicer & JS Bundle Baker
Slices assets/mascot/armourdillo_master.png (1024x1536) into 14 feathered
articulated body-part layers, synthesizes a cleanly inpainted open-hoodie chest,
writes assets/rig/*.png + assets/rig/rig_manifest.json, and bakes
js/rig_assets_embedded.js so index.html loads with zero upload needed!
"""

import base64
import io
import json
import os
import sys

try:
    import numpy as np
    from PIL import Image
except ImportError:
    print("[ERROR] Missing pillow or numpy. Install with: pip install pillow numpy")
    sys.exit(1)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_PATH = os.path.join(ROOT, "assets", "mascot", "armourdillo_master.png")
RIG_DIR = os.path.join(ROOT, "assets", "rig")
MANIFEST_PATH = os.path.join(RIG_DIR, "rig_manifest.json")
EMBED_JS_PATH = os.path.join(ROOT, "js", "rig_assets_embedded.js")


def soft_rect_mask(w, h, x0, x1, y0, y1, feather=10.0):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    def ramp(v, a, b):
        if feather <= 0:
            return ((v >= a) & (v <= b)).astype(np.float32)
        in_a = np.clip((v - (a - feather)) / (2.0 * feather), 0.0, 1.0)
        in_b = np.clip(((b + feather) - v) / (2.0 * feather), 0.0, 1.0)
        return np.minimum(in_a, in_b)
    return ramp(xx, x0, x1) * ramp(yy, y0, y1)


def crop_to_alpha(rgba_arr, pad=4):
    alpha = rgba_arr[:, :, 3]
    ys, xs = np.where(alpha > 6)
    if len(ys) == 0:
        return rgba_arr[0:2, 0:2], {"x": 0, "y": 0, "w": 2, "h": 2}
    h, w = alpha.shape
    x0 = max(0, int(xs.min()) - pad)
    x1 = min(w, int(xs.max()) + 1 + pad)
    y0 = max(0, int(ys.min()) - pad)
    y1 = min(h, int(ys.max()) + 1 + pad)
    cropped = rgba_arr[y0:y1, x0:x1].copy()
    return cropped, {"x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0}


def apply_mask_and_crop(base_arr, mask):
    out = base_arr.copy()
    out[:, :, 3] = np.clip(out[:, :, 3].astype(np.float32) * mask, 0, 255).astype(np.uint8)
    return crop_to_alpha(out)


def build_inpainted_open_torso(base_arr, torso_mask):
    """
    Replaces the crossed metallic forearms band (y=505..670) on the chest with
    dark obsidian-navy hoodie shading + neon cyan edge accents so open-arm
    animations (Point Up, Hacker Typing, Subscribe Smash) show zero double-arms!
    """
    h, w = base_arr.shape[:2]
    alpha = base_arr[:, :, 3]
    open_arr = base_arr.copy()

    for y in range(502, 678):
        row_a = alpha[y, :] > 90
        xs = np.where(row_a)[0]
        if len(xs) < 20:
            continue
        x_left = max(int(xs.min()), int(np.interp(y, [502, 580, 678], [322, 355, 376])))
        x_right = min(int(xs.max()), int(np.interp(y, [502, 580, 678], [716, 735, 745])))
        w_v = float(np.sin(np.clip((y - 502) / 176.0, 0.0, 1.0) * np.pi))

        for x in range(x_left, x_right + 1):
            rel_x = (x - x_left) / max(1, (x_right - x_left))
            shade = 1.0 - 0.36 * abs(rel_x - 0.5)
            edge_cyan = max(0.0, 1.0 - abs(rel_x - 0.08) * 14.0) + max(0.0, 1.0 - abs(rel_x - 0.90) * 14.0)
            center_zip = max(0.0, 1.0 - abs(rel_x - 0.49) * 52.0)
            pocket_rim = max(0.0, 1.0 - abs(y - 625) / 8.0) * (1.0 if 0.22 < rel_x < 0.78 else 0.0)
            r_new = int(np.clip(8 * shade + edge_cyan * 12, 0, 255))
            g_new = int(np.clip(16 * shade + edge_cyan * 98 + center_zip * 65 + pocket_rim * 55, 0, 255))
            b_new = int(np.clip(48 * shade + edge_cyan * 170 + center_zip * 115 + pocket_rim * 110, 0, 255))
            old = open_arr[y, x, :3].astype(np.float32)
            blended = old * (1.0 - w_v) + np.array([r_new, g_new, b_new]) * w_v
            open_arr[y, x, :3] = np.clip(blended, 0, 255).astype(np.uint8)
            open_arr[y, x, 3] = 255

        outer_mask = (np.arange(w) < x_left - 6) | (np.arange(w) > x_right + 6)
        fade = np.clip(1.0 - w_v * 1.18, 0.0, 1.0)
        open_arr[y, outer_mask, 3] = (open_arr[y, outer_mask, 3].astype(np.float32) * fade).astype(np.uint8)

    open_arr[:, :, 3] = np.clip(open_arr[:, :, 3].astype(np.float32) * torso_mask, 0, 255).astype(np.uint8)
    return crop_to_alpha(open_arr)


def extract_capsule_patch(arr, x0, x1, y0, y1, rx_ratio=0.48, ry_ratio=0.45):
    patch = arr[y0:y1, x0:x1].copy()
    ph, pw = patch.shape[:2]
    fyy, fxx = np.mgrid[0:ph, 0:pw].astype(np.float32)
    rx, ry = pw * rx_ratio, ph * ry_ratio
    cx, cy = pw * 0.5, ph * 0.5
    dist = np.sqrt(((fxx - cx) / rx) ** 2 + ((fyy - cy) / ry) ** 2)
    pill_a = np.clip((1.0 - dist) * 5.0, 0.0, 1.0)
    patch[:, :, 3] = np.clip(patch[:, :, 3].astype(np.float32) * pill_a, 0, 255).astype(np.uint8)
    return patch, {"x": 0, "y": 0, "w": pw, "h": ph}


def main():
    if not os.path.exists(SRC_PATH):
        print(f"[ERROR] Source PNG not found: {SRC_PATH}")
        sys.exit(1)

    os.makedirs(RIG_DIR, exist_ok=True)
    img = Image.open(SRC_PATH).convert("RGBA")
    if img.size != (1024, 1536):
        print(f"[INFO] Resizing source image {img.size} -> (1024, 1536) for exact manifest alignment...")
        img = img.resize((1024, 1536), Image.Resampling.LANCZOS)

    W, H = img.size
    arr = np.array(img, dtype=np.uint8)
    alpha = arr[:, :, 3]
    rgb = arr[:, :, :3].astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

    # 1. Tail mask (curved left armored tail)
    tail_right_x = np.interp(yy, [860, 920, 1000, 1100, 1160, 1200, 1260],
                                 [365, 355, 310, 260, 315, 315, 290])
    tail_m = np.clip((tail_right_x - xx + 8.0) / 16.0, 0.0, 1.0) * soft_rect_mask(W, H, 30, 390, 860, 1265, 8.0)

    # 2. Head mask (ears + armor dome + visor + headphones + snout)
    head_cut_y = np.where(xx < 460, 384.0 - (460.0 - xx) * 0.04, 368.0)
    head_m = np.clip((head_cut_y - yy + 10.0) / 20.0, 0.0, 1.0) * soft_rect_mask(W, H, 260, 760, 0, 405, 10.0)

    # 3. Visor & Headphone glowing masks
    is_glow = ((rgb[:, :, 2] > 150) & ((rgb[:, :, 2] - rgb[:, :, 0] > 35) | ((rgb[:, :, 0] > 120) & (rgb[:, :, 2] > 165))))
    visor_m = soft_rect_mask(W, H, 485, 725, 165, 305, 6.0) * is_glow * (alpha > 80)
    hp_m = soft_rect_mask(W, H, 335, 468, 170, 312, 6.0) * is_glow * (alpha > 80)

    # 4. Torso & Crossed Arms
    torso_m = soft_rect_mask(W, H, 240, 850, 345, 875, 10.0) * (1.0 - tail_m * 0.85)
    arms_m = soft_rect_mask(W, H, 265, 845, 480, 660, 12.0) * (1.0 - tail_m)

    # 5. Hips, Shins & Sneakers
    hips_m = soft_rect_mask(W, H, 210, 840, 835, 1195, 10.0) * (1.0 - tail_m)
    leg_l_m = soft_rect_mask(W, H, 160, 555, 1115, 1315, 10.0) * (1.0 - tail_m)
    foot_l_m = soft_rect_mask(W, H, 160, 555, 1285, 1525, 10.0)
    leg_r_m = soft_rect_mask(W, H, 545, 995, 1115, 1315, 10.0)
    foot_r_m = soft_rect_mask(W, H, 545, 995, 1285, 1525, 10.0)

    layers = {}
    boxes = {}

    mask_map = {
        "head": head_m,
        "visor_glow": visor_m,
        "headphone_glow": hp_m,
        "tail": tail_m,
        "torso": torso_m,
        "arms_crossed": arms_m,
        "hips": hips_m,
        "leg_left": leg_l_m,
        "foot_left": foot_l_m,
        "leg_right": leg_r_m,
        "foot_right": foot_r_m,
    }

    for name, m in mask_map.items():
        part_arr, box = apply_mask_and_crop(arr, m)
        layers[name] = part_arr
        boxes[name] = box

    # Synthesize open hoodie torso + extract real armored forearm & dark glove patches
    layers["torso_open"], boxes["torso_open"] = build_inpainted_open_torso(arr, torso_m)
    layers["forearm_armor"], boxes["forearm_armor"] = extract_capsule_patch(arr, 355, 510, 545, 628)
    layers["glove_hand"], boxes["glove_hand"] = extract_capsule_patch(arr, 515, 610, 545, 625)

    embedded_data = {"boxes": boxes, "images": {}}

    for name, p_arr in layers.items():
        out_png = os.path.join(RIG_DIR, f"{name}.png")
        pil_part = Image.fromarray(p_arr, "RGBA")
        pil_part.save(out_png, "PNG")
        buf = io.BytesIO()
        pil_part.save(buf, format="PNG", optimize=True)
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        embedded_data["images"][name] = f"data:image/png;base64,{b64}"
        print(f"  [OK] {name:16s} -> {boxes[name]['w']:3d}x{boxes[name]['h']:3d} at ({boxes[name]['x']},{boxes[name]['y']})")

    # Update manifest boxes
    if os.path.exists(MANIFEST_PATH):
        with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
            manifest = json.load(f)
    else:
        manifest = {"version": "8.0", "sourceWidth": 1024, "sourceHeight": 1536}
    manifest["defaultBoxes"] = boxes
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    # Bake embedded JS bundle for instant zero-CORS file:// startup
    with open(EMBED_JS_PATH, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by tools/rig_slicer.py — exact 14-part ArmourDillo rig!\n")
        f.write("window.AD_EMBEDDED_RIG = ")
        json.dump(embedded_data, f)
        f.write(";\n")

    print(f"\n[SUCCESS] 14 rig layers baked into assets/rig/ and js/rig_assets_embedded.js!")


if __name__ == "__main__":
    main()