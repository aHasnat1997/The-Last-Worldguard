#!/usr/bin/env python3
"""Character 01 (tribal shaman) detailed paper-puppet rig builder.

Cuts the neutral-pose design into numbered full-canvas parts, writes
rig.json / character.txt / animations.json, draws effects sheets, renders
pose verification frames, and builds the interactive preview.html.
"""
import json, math, os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), "..")
CHAR = os.path.join(ROOT, "resources/new-characters/shaman-01")
SRC = os.path.join(CHAR, "source/media-generation-use-the-first-image-as-the-exa-0-c7bc5043-3536-471a-b06f-1df47c5adf4c.webp")
W, H = 1024, 1536

# ---------------------------------------------------------------- background
def remove_background(im):
    """Flood-fill the light-grey background from the borders; keep interior
    pale areas (orb, eye) because ink outlines enclose them."""
    rgb = np.asarray(im.convert("RGB")).astype(np.int16)
    bg = np.median(np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]), axis=0)
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    near = dist < 42
    seen = np.zeros((H, W), bool)
    q = deque()
    for x in range(W):
        for y in (0, H - 1):
            if near[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    for y in range(H):
        for x in (0, W - 1):
            if near[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and near[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True; q.append((ny, nx))
    yy, xx = np.mgrid[0:H, 0:W]
    protect = (((xx-850)/78)**2 + ((yy-195)/78)**2 < 1) | (((xx-505)/42)**2 + ((yy-337)/22)**2 < 1)
    alpha = np.where((seen | (dist < 30)) & ~protect, 0, 255).astype(np.uint8)
    # soften the cut edge by one pixel
    a = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.7))
    out = im.convert("RGBA")
    out.putalpha(a)
    return out

# ---------------------------------------------------------------- part spec
# name, polygon (design canvas), pivot, parent bone, kind, spring (stiffness, damping, lag)
PARTS = [
 ("01-headdress-back-feathers", [(70,270),(210,175),(380,185),(400,300),(360,440),(250,435),(175,430),(150,350),(100,310)], (430,300), "head", "feather", (26,5.2,0.55)),
 ("02-back-foot", [(265,1400),(415,1405),(420,1510),(265,1510)], (355,1420), "back-shin", "body", None),
 ("03-back-shin", [(300,1135),(440,1145),(420,1435),(295,1435),(290,1280)], (375,1155), "back-thigh", "body", None),
 ("04-back-ankle-wrap", [(295,1240),(415,1255),(410,1430),(300,1430)], (360,1260), "back-shin", "cloth", (60,8,0.12)),
 ("05-back-thigh", [(330,845),(475,850),(480,1080),(430,1180),(340,1170),(320,990)], (405,875), "root", "body", None),
 ("06-side-skirt-back", [(340,700),(430,720),(445,920),(390,930),(335,850)], (390,730), "belt", "cloth", (34,5.5,0.4)),
 ("07-back-upper-arm", [(285,455),(365,480),(350,640),(300,700),(225,680),(235,540)], (325,500), "body", "body", None),
 ("08-back-armband", [(232,555),(355,575),(345,635),(238,625)], (290,575), "back-upper-arm", "ornament", (80,10,0.05)),
 ("09-back-forearm", [(225,630),(320,650),(325,800),(300,895),(195,890),(200,730)], (270,665), "back-upper-arm", "body", None),
 ("10-back-forearm-wrap", [(190,760),(325,765),(315,895),(195,890)], (260,775), "back-forearm", "cloth", (70,9,0.08)),
 ("11-back-hand", [(205,875),(330,880),(355,960),(325,1055),(270,1025),(230,1065),(210,970)], (265,885), "back-forearm", "body", None),
 ("12-body", [(285,445),(430,390),(585,440),(600,540),(615,730),(500,775),(395,750),(335,630),(305,520)], (500,750), "root", "body", None),
 ("13-belt-sash", [(385,715),(640,715),(645,800),(500,845),(390,800)], (510,760), "root", "cloth", (90,11,0.04)),
 ("14-front-thigh", [(575,845),(675,870),(670,1100),(610,1200),(560,1080),(565,930)], (610,885), "root", "body", None),
 ("15-front-shin", [(515,1160),(635,1180),(630,1430),(520,1430)], (605,1175), "front-thigh", "body", None),
 ("16-front-ankle-wrap", [(515,1260),(635,1270),(630,1430),(520,1430)], (575,1280), "front-shin", "cloth", (60,8,0.12)),
 ("17-front-foot", [(510,1400),(640,1405),(735,1470),(730,1510),(515,1510)], (575,1420), "front-shin", "body", None),
 ("18-loincloth-upper", [(475,790),(630,790),(625,985),(480,985)], (555,800), "belt", "cloth", (30,5,0.45)),
 ("19-loincloth-mid", [(480,975),(625,975),(620,1160),(485,1160)], (555,980), "loincloth-upper", "cloth", (24,4.4,0.6)),
 ("20-loincloth-lower", [(485,1150),(620,1150),(610,1345),(490,1345)], (555,1155), "loincloth-mid", "cloth", (19,3.8,0.8)),
 ("21-side-skirt-front", [(600,720),(660,760),(685,985),(630,970),(600,850)], (630,745), "belt", "cloth", (32,5.2,0.42)),
 ("22-belt-plate", [(460,720),(575,705),(635,760),(520,845),(450,785)], (540,735), "belt", "ornament", (85,10,0.05)),
 ("23-front-upper-arm", [(560,445),(655,465),(670,600),(625,665),(565,640),(555,530)], (605,500), "body", "body", None),
 ("24-staff", [(735,60),(955,60),(955,1500),(720,1500)], (815,655), "front-fist", "weapon", None),
 ("25-staff-orb-glow", [(785,125),(915,125),(915,270),(785,270)], (850,195), "staff", "glow", None),
 ("26-front-forearm", [(600,610),(740,600),(765,700),(640,725),(600,680)], (625,650), "front-upper-arm", "body", None),
 ("27-front-forearm-wrap", [(610,615),(705,610),(710,720),(615,720)], (655,625), "front-forearm", "cloth", (70,9,0.08)),
 ("28-front-fist", [(725,585),(845,585),(870,650),(845,725),(735,725),(715,655)], (800,655), "front-forearm", "body", None),
 ("29-mask-tassel-back", [(400,320),(445,330),(475,470),(505,580),(470,585),(430,450),(405,380)], (425,335), "head", "cloth", (28,4.6,0.65)),
 ("30-head-mask", [(385,270),(470,250),(555,285),(575,350),(545,430),(480,470),(430,440),(395,360)], (475,420), "body", "body", None),
 ("31-mask-tassel-front", [(520,400),(555,405),(590,540),(565,550),(535,460)], (540,410), "head", "cloth", (28,4.6,0.65)),
 ("32-headdress-front-feathers", [(165,125),(320,35),(435,75),(520,130),(515,270),(430,275),(395,205),(260,180),(180,170)], (430,300), "head", "feather", (22,4.6,0.7)),
 ("33-eye-glow", [(475,325),(535,320),(540,350),(485,355)], (505,337), "head", "glow", None),
]
BONE_OF = {p[0][3:]: p[0] for p in PARTS}          # 'body' -> '12-body'
BONE_OF.update({"root": None, "belt": "13-belt-sash", "head": "30-head-mask",
                "staff": "24-staff", "front-fist": "28-front-fist"})

def bone_key(part_name):
    return part_name[3:]

def cut_parts(design):
    os.makedirs(os.path.join(CHAR, "parts"), exist_ok=True)
    alpha = np.asarray(design.getchannel("A"))
    for name, poly, pivot, parent, kind, spring in PARTS:
        mask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(mask).polygon(poly, fill=255)
        m = (np.asarray(mask) > 0) & (alpha > 8)
        rgb = np.asarray(design.convert("RGB")).astype(int)
        green_cloth = (rgb[:, :, 1] > rgb[:, :, 0] + 12) & (rgb[:, :, 1] > rgb[:, :, 2] + 8)
        if name in ("14-front-thigh", "15-front-shin"):
            m &= ~green_cloth  # no loincloth scraps on the leg
        if name == "24-staff":
            m[575:735, 710:880] = False  # fist belongs to forearm part, handle repainted below
        part = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        src = np.asarray(design).copy()
        src[~m] = 0
        part = Image.fromarray(src)
        if name == "24-staff":
            # paint the handle hidden under the fist (guide rule 6)
            d = ImageDraw.Draw(part)
            d.rounded_rectangle([798, 575, 834, 735], radius=14, fill=(58, 40, 34, 255))
            d.line([(806, 585), (806, 725)], fill=(92, 66, 52, 255), width=5)
        part.save(os.path.join(CHAR, "parts", name + ".png"))

# ---------------------------------------------------------------- rig data
def write_rig():
    bones = []
    for i, (name, poly, pivot, parent, kind, spring) in enumerate(PARTS):
        bones.append({
            "id": bone_key(name), "part": f"parts/{name}.png", "z": i + 1,
            "pivot": {"x": pivot[0], "y": pivot[1]},
            "parent": parent, "kind": kind,
            "rotationLimitsDeg": [-170, 170] if kind in ("body", "weapon") else [-55, 55],
            "secondaryMotion": ({"type": "spring", "stiffness": spring[0],
                                 "damping": spring[1], "lag": spring[2]}
                                if spring else None),
        })
    rig = {
        "character": "shaman-01 (name TBD)", "game": "The Last Worldguard",
        "canvas": {"width": W, "height": H, "groundY": 1490,
                   "note": "All parts share this canvas; stacking them in z order reproduces design.png."},
        "root": {"id": "root", "pivot": {"x": 500, "y": 760},
                 "note": "Hips. Root translation/rotation/squash is applied here."},
        "bones": bones,
        "ik": [{"chain": ["back-upper-arm", "back-forearm", "back-hand"], "type": "two-bone", "pole": "back"},
               {"chain": ["front-upper-arm", "front-forearm", "front-fist"], "type": "two-bone", "pole": "down"},
               {"chain": ["back-thigh", "back-shin", "back-foot"], "type": "two-bone", "pole": "forward"},
               {"chain": ["front-thigh", "front-shin", "front-foot"], "type": "two-bone", "pole": "forward"}],
        "weapon": {"bone": "staff", "gripPivot": {"x": 815, "y": 655},
                   "strikingEnd": {"x": 850, "y": 195}, "buttEnd": {"x": 785, "y": 1485}},
        "effectColors": {"darkEdge": "#1E2B22", "main": "#7FA88F", "brightMiddle": "#FFF0B8"},
    }
    with open(os.path.join(CHAR, "rig.json"), "w") as f:
        json.dump(rig, f, indent=2)
    return rig

def write_character_txt():
    txt = """Name: Shaman (final name TBD by Nexus)
Replaces this hero, or is new: new — Character 01, first vertical slice
Planet and element: TBD — suggested: spirit/earth planet, staff-orb power
Who is this? (two sentences: strong, quick, proud, sad ...)
  A heavy, patient Worldguard who fights with a spirit staff. Slow to
  start, brutal once the orb lights up: launchers and ground slams.

Ground line (y): 1490
Joints (x, y):
  neck: 475, 420
  waist: 500, 750
  front shoulder: 605, 500        back shoulder: 325, 500
  front elbow: 625, 650           back elbow: 270, 665
  front hip: 610, 885             back hip: 405, 875
  front knee: 605, 1175           back knee: 375, 1155
  front ankle: 575, 1420          back ankle: 355, 1420
  hand on the weapon: 800, 655 (grip pivot 815, 655)
  end of the weapon that strikes: 850, 195 (orb centre)

Weapon: staff, held in the front hand. Handle painted complete under fist.
Loose parts, and what they are made of:
  headdress-back-feathers / headdress-front-feathers (stiff feather, spring lag)
  mask-tassel-back / mask-tassel-front (cloth straps, spring lag)
  loincloth-upper / loincloth-mid / loincloth-lower (cloth chain, 3 segments)
  side-skirt-back / side-skirt-front (cloth)
  belt-sash + belt-plate (cloth + stone ornament)
  back-armband, forearm wraps, ankle wraps (cloth/ornament overlays)
  staff-orb-glow, eye-glow (additive glow, pulse)
Effect colors: dark edge #1E2B22, main #7FA88F, bright middle #FFF0B8
Artist, and the license of the art: Nexus-supplied reference, redrawn
  neutral pose with AI image tool 30 Dec 2026, parts cut and rigged by
  Goku. Confirm commercial rights before release.
Rig detail: 33 parts, see rig.json (hierarchy, pivots, limits, springs, IK).
Animation: see animations.json and preview.html (playable rig test).
"""
    with open(os.path.join(CHAR, "character.txt"), "w") as f:
        f.write(txt)

# ---------------------------------------------------------------- effects
def star(d, cx, cy, r1, r2, n, rot, fill, outline=(20, 26, 22, 255)):
    pts = []
    for i in range(n * 2):
        r = r1 if i % 2 == 0 else r2
        a = rot + i * math.pi / n
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    d.polygon(pts, fill=fill, outline=outline)

def sheet(name, fw, fh, frames, draw_fn):
    cols = min(5, frames); rows = math.ceil(frames / cols)
    im = Image.new("RGBA", (fw * cols, fh * rows), (0, 0, 0, 0))
    for i in range(frames):
        fr = Image.new("RGBA", (fw, fh), (0, 0, 0, 0))
        draw_fn(ImageDraw.Draw(fr), i, frames, fw, fh)
        im.paste(fr, ((i % cols) * fw, (i // cols) * fh), fr)
    im.save(os.path.join(CHAR, "effects", name + ".png"))

def write_effects():
    os.makedirs(os.path.join(CHAR, "effects"), exist_ok=True)
    CREAM, ORANGE, DARK = (255, 240, 184, 255), (255, 122, 28, 255), (143, 31, 20, 255)
    def burst(scale):
        def f(d, i, n, w, h):
            t = i / max(1, n - 1); cx, cy = w // 2, h // 2
            r = (0.30 + 0.62 * t) * w * scale
            star(d, cx, cy, r, r * 0.42, 9, i * 0.35, DARK if t > 0.55 else ORANGE)
            star(d, cx, cy, r * 0.62, r * 0.3, 9, i * 0.35 + 0.2, CREAM)
            for k in range(7):
                a = k * 0.9 + i * 0.4; rr = r * (0.75 + 0.3 * t)
                d.line([(cx + rr * math.cos(a), cy + rr * math.sin(a)),
                        (cx + (rr + 26) * math.cos(a), cy + (rr + 26) * math.sin(a))],
                       fill=CREAM, width=6)
        return f
    sheet("punch-burst", 342, 342, 5, burst(0.5))
    sheet("small-hit", 256, 256, 5, burst(0.42))
    sheet("heavy-hit", 428, 428, 6, burst(0.52))
    def sparks(d, i, n, w, h):
        t = i / max(1, n - 1)
        for k in range(10):
            a = -1.2 + k * 0.27; r0, r1 = 30 + 55 * t, 95 + 60 * t
            d.line([(w/2 + r0*math.cos(a), h/2 + r0*math.sin(a)),
                    (w/2 + r1*math.cos(a), h/2 + r1*math.sin(a))], fill=CREAM, width=7)
        d.arc([w/2-70, h/2-70, w/2+70, h/2+70], -70, 70, fill=ORANGE, width=10)
    sheet("guard-sparks", 256, 256, 4, sparks)
    def gather(d, i, n, w, h):
        for k in range(12):
            a = k * math.pi / 6 + i * 0.5; r = 105 - 12 * (i % 4)
            x, y = w/2 + r*math.cos(a), h/2 + r*math.sin(a)
            star(d, x, y, 16, 6, 4, a, CREAM)
        star(d, w//2, h//2, 34 + 5*(i % 3), 15, 8, i*0.4, ORANGE)
    sheet("gathering-power", 256, 256, 8, gather)
    def shot(d, i, n, w, h):
        cx, cy = 240, 171
        for k in range(5):
            y = cy - 46 + k * 23
            d.line([(cx-150-14*((i+k) % 3), y), (cx-52, y)], fill=ORANGE, width=9)
        d.ellipse([cx-52, cy-52, cx+52, cy+52], fill=ORANGE, outline=DARK, width=6)
        d.ellipse([cx-30, cy-30, cx+30, cy+30], fill=CREAM)
    sheet("flying-shot", 342, 342, 8, shot)
    def ground(d, i, n, w, h):
        t = i / max(1, n - 1); gx, gy = 256, 427
        for k in range(9):
            a = math.pi + k * math.pi / 8; r = 60 + 190 * t
            x, y = gx + r*math.cos(a), gy + r*math.sin(a)*0.75
            star(d, x, y, 30*(1-t*0.5), 12, 5, a, (120, 110, 96, 255))
        d.ellipse([gx-190*t-30, gy-26, gx+190*t+30, gy+26], outline=CREAM, width=9)
        if t < 0.6:
            star(d, gx, gy-90*(1-t), 90, 34, 8, i*0.3, ORANGE)
    sheet("ground-burst", 512, 512, 9, ground)
    def dust(d, i, n, w, h):
        t = i / max(1, n - 1)
        for k in range(8):
            x = 171 + (k-3.5) * (26 + 30*t); y = 293 - 14*abs(k-3.5) - 26*t
            r = 20 + 30*t
            d.ellipse([x-r, y-r*0.55, x+r, y+r*0.55], fill=(168, 156, 138, 235),
                      outline=(90, 82, 70, 255), width=4)
    sheet("dust", 342, 342, 8, dust)
    def slash(d, i, n, w, h):
        # crescent smear, fixed point at right-centre (weapon tip side)
        t = i / max(1, n - 1); cx, cy = w*0.42, h*0.5
        r_out, r_in = w*(0.34+0.13*t), w*(0.20+0.10*t)
        a0, a1 = -1.25 + 0.5*t, 1.05 + 0.5*t
        pts = [(cx + r_out*math.cos(a0 + (a1-a0)*k/24), cy + r_out*math.sin(a0 + (a1-a0)*k/24)) for k in range(25)]
        pts += [(cx + r_in*math.cos(a1 - (a1-a0)*k/24), cy + r_in*math.sin(a1 - (a1-a0)*k/24)) for k in range(25)]
        d.polygon(pts, fill=(255, 240, 184, 255), outline=(143, 31, 20, 255))
    sheet("slash-arc", 512, 512, 6, slash)

# ---------------------------------------------------------------- animations
CLIPS = {
 "idle":    {"duration": 1.6, "loop": True,  "note": "breathing, feather/tassel/cloth sway, orb pulse"},
 "walk-forward": {"duration": 0.72, "loop": True, "note": "leg swing, counter arm swing, cloth lag"},
 "dash":    {"duration": 0.34, "loop": False, "note": "lean, afterimage, dust, feathers stream back"},
 "guard":   {"duration": 0.4, "loop": True, "note": "staff across body, crouch slightly"},
 "light-attack": {"duration": 0.30, "hitAt": 0.08, "loop": False, "note": "staff jab to chest (guide timing)"},
 "heavy-attack": {"duration": 0.60, "hitAt": 0.20, "loop": False, "note": "overhead staff slam, ground burst"},
 "launcher": {"duration": 0.62, "hitAt": 0.15, "loop": False, "note": "rising staff uppercut — NEW air state, clash feel"},
 "air-chase": {"duration": 0.52, "hitAt": 0.12, "loop": False, "note": "jumping staff strike downwards — NEW"},
 "hit-reaction": {"duration": 0.42, "loop": False, "note": "snap back, head/tassels whip, hitstop 3f"},
 "ko":      {"duration": 1.1, "loop": False, "note": "fall back, bounce once, cloth settles"},
 "victory": {"duration": 1.4, "loop": False, "note": "staff raised, orb flare, feathers spread"},
 "clash-combo": {"duration": 2.2, "loop": False, "note": "dash > light > launcher > air chase > slam, effects + hitstop"},
}
def write_animations():
    with open(os.path.join(CHAR, "animations.json"), "w") as f:
        json.dump({"fps": 60, "timingSource": "ART-GUIDE move table; launcher/air-chase are proposed additions",
                   "clips": CLIPS}, f, indent=2)

# ---------------------------------------------------------------- pose renders
def mat_rot_about(px, py, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, px - c*px + s*py], [s, c, py - s*px - c*py], [0, 0, 1]], float)

def render_pose(angles, root=(0, 0, 0), size=(512, 768)):
    """angles: bone id -> degrees. Composes parent chain, warps each part."""
    by_id = {bone_key(p[0]): p for p in PARTS}
    cache = {}
    def world(bid):
        if bid in cache: return cache[bid]
        name, poly, pivot, parent, kind, spring = by_id[bid]
        m = mat_rot_about(pivot[0], pivot[1], angles.get(bid, 0))
        if parent and parent != "root":
            pid = parent if parent in by_id else bone_key(BONE_OF[parent])
            m = world(pid) @ m
        cache[bid] = m
        return m
    dx, dy, rrot = root
    root_m = np.array([[1, 0, dx], [0, 1, dy], [0, 0, 1]], float) @ mat_rot_about(500, 760, rrot)
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for name, poly, pivot, parent, kind, spring in PARTS:
        part = Image.open(os.path.join(CHAR, "parts", name + ".png"))
        m = root_m @ world(bone_key(name))
        inv = np.linalg.inv(m)
        warped = part.transform((W, H), Image.AFFINE,
                                (inv[0,0], inv[0,1], inv[0,2], inv[1,0], inv[1,1], inv[1,2]),
                                resample=Image.BILINEAR)
        canvas.alpha_composite(warped)
    return canvas.resize(size, Image.LANCZOS)

def write_pose_sheet():
    poses = [
        ("IDLE", {"body": 2, "head-mask": -2, "headdress-back-feathers": 3,
                  "loincloth-lower": 4, "mask-tassel-front": 5}, (0, 6, 0)),
        ("HEAVY WIND-UP", {"body": -14, "head-mask": 8, "front-upper-arm": -95,
                           "front-forearm": -35, "front-fist": 75, "back-upper-arm": 25,
                           "loincloth-lower": -8, "headdress-front-feathers": -6}, (-30, 10, -4)),
        ("LAUNCHER HIT", {"body": 12, "head-mask": -10, "front-upper-arm": -150,
                          "front-forearm": 25, "front-fist": 65, "back-upper-arm": -40, "front-thigh": -18,
                          "front-shin": 22, "loincloth-mid": 10, "loincloth-lower": 16}, (40, -70, 5)),
        ("KO FALL", {"body": -8, "head-mask": 14, "front-upper-arm": 40, "back-upper-arm": -35,
                     "front-thigh": 12, "back-thigh": -10, "loincloth-lower": -14}, (150, 30, -58)),
    ]
    sheet = Image.new("RGB", (512*4, 768+44), (24, 28, 26))
    d = ImageDraw.Draw(sheet)
    for i, (label, ang, root) in enumerate(poses):
        img = render_pose(ang, root)
        sheet.paste(img, (i*512, 44), img)
        d.text((i*512+18, 14), label, fill=(255, 240, 184))
    sheet.save(os.path.join(ROOT, "previews/shaman-01-pose-test.png"))

def write_parts_sheet():
    cols, tw, th = 6, 256, 384
    rows = math.ceil(len(PARTS) / cols)
    sheet = Image.new("RGB", (cols*tw, rows*(th+22)), (32, 36, 34))
    d = ImageDraw.Draw(sheet)
    for i, (name, *_rest) in enumerate(PARTS):
        part = Image.open(os.path.join(CHAR, "parts", name + ".png"))
        bbox = part.getchannel("A").getbbox()
        crop = part.crop(bbox) if bbox else part
        crop.thumbnail((tw-16, th-16))
        x, y = (i % cols)*tw, (i // cols)*(th+22)
        sheet.paste(crop, (x + (tw-crop.width)//2, y + 22 + (th-crop.height)//2), crop)
        d.text((x+8, y+5), name, fill=(255, 240, 184))
    sheet.save(os.path.join(ROOT, "previews/shaman-01-parts-sheet.png"))

def verify_stack(design):
    stack = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for name, *_ in PARTS:
        if name in ("25-staff-orb-glow", "33-eye-glow"):
            continue  # additive overlays duplicate pixels by design
        stack.alpha_composite(Image.open(os.path.join(CHAR, "parts", name + ".png")))
    a = np.asarray(design).astype(int); b = np.asarray(stack).astype(int)
    visible = a[:, :, 3] > 40
    covered = visible & (b[:, :, 3] > 40)
    print(f"stack coverage of design pixels: {covered.sum()/visible.sum()*100:.2f}%")
    print(f"parts: {len(PARTS)}")

if __name__ == "__main__":
    design = remove_background(Image.open(SRC))
    design.save(os.path.join(CHAR, "design.png"))
    cut_parts(design)
    write_rig(); write_character_txt(); write_effects(); write_animations()
    write_pose_sheet(); write_parts_sheet(); verify_stack(design)
    print("done:", CHAR)
