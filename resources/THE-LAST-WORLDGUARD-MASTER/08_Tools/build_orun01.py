#!/usr/bin/env python3
"""Orun (legendary Character 01) detailed rig builder. Reuses shaman pipeline."""
import json, os, re, sys
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
import build_shaman01 as B

ROOT = os.path.join(os.path.dirname(__file__), "..")
CHAR = os.path.join(ROOT, "resources/new-characters/orun-01")
B.CHAR = CHAR
B.SRC = os.path.join(CHAR, "source/design-source.webp")
W, H = B.W, B.H

# name, polygon, pivot, parent, kind, spring
B.PARTS = [
 ("01-planet-ring-left", [(120,460),(235,470),(215,780),(120,760)], (175,615), "body", "ring", (14,3.4,0.9)),
 ("02-planet-ring-right", [(600,375),(705,385),(700,655),(605,645)], (655,515), "body", "ring", (14,3.4,0.9)),
 ("03-feather-crown-back", [(55,265),(215,160),(395,190),(415,330),(365,495),(225,485),(125,435),(70,345)], (430,330), "head-mask", "feather", (24,5,0.6)),
 ("04-back-foot", [(260,1395),(425,1400),(430,1505),(260,1505)], (345,1415), "back-shin", "body", None),
 ("05-back-shin", [(265,1160),(430,1170),(415,1425),(270,1425)], (345,1185), "back-thigh", "body", None),
 ("06-back-ankle-wrap", [(265,1310),(420,1320),(415,1430),(270,1430)], (340,1330), "back-shin", "cloth", (60,8,0.12)),
 ("07-back-thigh", [(265,930),(460,940),(455,1130),(400,1210),(290,1200),(260,1050)], (370,960), "root", "body", None),
 ("08-feather-skirt-back", [(155,755),(525,765),(525,1245),(285,1275),(160,1180),(180,925)], (300,800), "belt-sash", "cloth", (26,4.6,0.55)),
 ("09-back-upper-arm", [(225,470),(365,470),(355,660),(300,720),(215,690),(210,550)], (300,505), "body", "body", None),
 ("10-back-armband", [(205,550),(360,560),(350,640),(210,635)], (280,570), "back-upper-arm", "ornament", (80,10,0.05)),
 ("11-back-armband-charms", [(215,610),(350,615),(340,700),(225,695)], (280,625), "back-armband", "ornament", (30,4.6,0.6)),
 ("12-back-forearm", [(195,665),(325,680),(330,870),(300,905),(190,890),(185,760)], (260,700), "back-upper-arm", "body", None),
 ("13-back-forearm-wrap", [(185,715),(330,725),(325,895),(190,890)], (255,740), "back-forearm", "cloth", (70,9,0.08)),
 ("14-back-hand", [(205,855),(345,860),(360,960),(320,1020),(260,1000),(220,1025),(205,940)], (270,875), "back-forearm", "body", None),
 ("15-body", [(270,450),(450,420),(620,470),(655,580),(630,735),(500,765),(380,740),(305,620),(280,520)], (500,745), "root", "body", None),
 ("16-tattoo-glow", [(210,450),(660,450),(660,900),(210,900)], (500,600), "body", "glow", None),
 ("17-chest-core", [(465,465),(625,465),(630,625),(470,630)], (545,545), "body", "ornament", (90,11,0.03)),
 ("18-chest-core-glow", [(480,480),(610,480),(610,615),(480,615)], (545,545), "chest-core", "glow", None),
 ("19-belt-sash", [(350,695),(660,695),(665,800),(500,835),(355,795)], (505,735), "root", "cloth", (90,11,0.04)),
 ("20-front-thigh", [(530,900),(675,915),(670,1120),(600,1200),(535,1100)], (600,935), "root", "body", None),
 ("21-front-shin", [(515,1140),(660,1155),(650,1425),(520,1425)], (590,1170), "front-thigh", "body", None),
 ("22-front-ankle-wrap", [(510,1310),(655,1320),(650,1430),(515,1430)], (580,1330), "front-shin", "cloth", (60,8,0.12)),
 ("23-front-foot", [(515,1390),(655,1395),(730,1445),(725,1485),(520,1485)], (580,1410), "front-shin", "body", None),
 ("24-loincloth-upper", [(450,780),(630,780),(625,975),(455,975)], (540,800), "belt-sash", "cloth", (28,4.8,0.5)),
 ("25-loincloth-lower", [(455,965),(625,965),(610,1150),(470,1150)], (540,980), "loincloth-upper", "cloth", (21,4,0.7)),
 ("26-feather-skirt-front", [(590,760),(700,790),(705,1080),(640,1240),(590,1050)], (640,800), "belt-sash", "cloth", (26,4.6,0.55)),
 ("27-belt-beads-fangs", [(390,720),(665,720),(660,905),(470,905),(400,830)], (525,745), "belt-sash", "ornament", (32,4.8,0.55)),
 ("28-bead-tassel", [(390,780),(455,785),(450,1160),(400,1160)], (422,800), "belt-sash", "ornament", (22,3.8,0.8)),
 ("29-front-upper-arm", [(575,485),(675,505),(695,650),(650,705),(580,665),(565,560)], (630,540), "body", "body", None),
 ("30-staff", [(795,395),(872,395),(848,800),(792,1485),(718,1485),(758,800)], (820,720), "front-fist", "weapon", None),
 ("31-staff-rings", [(690,140),(985,140),(985,440),(690,440)], (855,285), "staff", "ring", (18,4,0.5)),
 ("32-staff-orb-glow", [(775,205),(935,205),(935,370),(775,370)], (855,285), "staff", "glow", None),
 ("33-front-forearm", [(590,630),(760,625),(775,770),(620,785),(590,700)], (645,685), "front-upper-arm", "body", None),
 ("34-front-forearm-wrap", [(600,640),(720,635),(725,755),(605,755)], (660,655), "front-forearm", "cloth", (70,9,0.08)),
 ("35-front-fist", [(725,650),(850,650),(860,760),(740,785),(715,715)], (790,715), "front-forearm", "body", None),
 ("36-mask-tassel", [(385,370),(450,380),(445,545),(395,540)], (418,390), "head-mask", "cloth", (28,4.6,0.65)),
 ("37-head-mask", [(390,230),(500,190),(580,260),(585,400),(535,460),(460,450),(405,370)], (490,425), "body", "body", None),
 ("38-mask-crown-ornament", [(440,140),(545,140),(560,300),(455,300)], (500,200), "head-mask", "ornament", (70,9,0.08)),
 ("39-feather-crown-front", [(135,110),(310,30),(480,65),(540,160),(510,295),(420,270),(350,155),(215,140)], (430,300), "head-mask", "feather", (20,4.4,0.75)),
 ("40-floating-stones", [(575,300),(660,300),(655,395),(580,390)], (615,345), "body", "ring", (16,3.6,0.85)),
 ("41-eye-glow", [(460,315),(545,310),(550,355),(470,360)], (502,335), "head-mask", "glow", None),
]
B.BONE_OF = {p[0][3:]: p[0] for p in B.PARTS}
B.BONE_OF.update({"root": None, "head-mask": "37-head-mask", "staff": "30-staff",
                  "front-fist": "35-front-fist", "belt-sash": "19-belt-sash"})

def remove_background(im):
    rgb = np.asarray(im.convert("RGB")).astype(np.int16)
    bg = np.median(np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]), axis=0)
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    near = dist < 42
    seen = np.zeros((H, W), bool); q = deque()
    for x in range(W):
        for y in (0, H - 1):
            if near[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
    for y in range(H):
        for x in (0, W - 1):
            if near[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny, nx = y+dy, x+dx
            if 0 <= ny < H and 0 <= nx < W and near[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True; q.append((ny, nx))
    yy, xx = np.mgrid[0:H, 0:W]
    protect = (((xx-855)/85)**2 + ((yy-285)/85)**2 < 1) | (((xx-545)/72)**2 + ((yy-545)/72)**2 < 1)
    alpha = np.where((seen | (dist < 30)) & ~protect, 0, 255).astype(np.uint8)
    out = im.convert("RGBA")
    out.putalpha(Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.7)))
    return out

def cut_parts(design):
    os.makedirs(os.path.join(CHAR, "parts"), exist_ok=True)
    alpha = np.asarray(design.getchannel("A"))
    rgb = np.asarray(design.convert("RGB")).astype(int)
    for name, poly, pivot, parent, kind, spring in B.PARTS:
        mask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(mask).polygon(poly, fill=255)
        m = (np.asarray(mask) > 0) & (alpha > 8)
        if name == "16-tattoo-glow":
            # only the bright gold tattoo lines / core light on skin
            m &= (rgb[:, :, 0] > 185) & (rgb[:, :, 1] > 130) & (rgb[:, :, 2] < 110)
        if name == "30-staff":
            m[640:800, 710:865] = False  # fist is its own part
        if name in ("20-front-thigh", "21-front-shin", "08-feather-skirt-back"):
            green = (rgb[:, :, 1] > rgb[:, :, 0] + 10) & (rgb[:, :, 1] > rgb[:, :, 2] + 6)
            m &= ~green
        src = np.asarray(design).copy(); src[~m] = 0
        part = Image.fromarray(src)
        if name == "30-staff":
            d = ImageDraw.Draw(part)
            d.rounded_rectangle([800, 635, 840, 800], radius=14, fill=(52, 38, 28, 255))
            d.line([(810, 645), (810, 790)], fill=(96, 72, 44, 255), width=5)
        part.save(os.path.join(CHAR, "parts", name + ".png"))

def write_character_txt():
    txt = """Name: ORUN, the First Shaman
Replaces this hero, or is new: new — legendary Character 01 (redesigned,
  original; supplied references used only as archetype seed)
Planet and element: Verdara — jungle spirit
Who is this? (two sentences: strong, quick, proud, sad ...)
  A god-king shaman whose planet-heart burns gold in his chest. Patient
  and heavy: spirit staff launchers, ground slams, orbiting ring shards.

Ground line (y): 1490
Joints (x, y):
  neck: 490, 425
  waist: 500, 745
  front shoulder: 630, 540        back shoulder: 300, 505
  front elbow: 645, 685           back elbow: 260, 700
  front hip: 600, 935             back hip: 370, 960
  front knee: 590, 1170           back knee: 345, 1185
  front ankle: 580, 1410          back ankle: 345, 1415
  hand on the weapon: 790, 715 (grip pivot 820, 720)
  end of the weapon that strikes: 855, 285 (spirit orb centre)

Weapon: spirit staff, front hand. Orbiting stone rings are a separate
  part (31-staff-rings) and rotate around the orb.
Loose parts, and what they are made of:
  planet-ring-left / planet-ring-right / floating-stones (floating shards)
  feather-crown-back / feather-crown-front (stiff feather groups)
  mask-tassel, mask-crown-ornament (cloth + gold ornament)
  feather-skirt-back / feather-skirt-front (feather cloth layers)
  loincloth-upper / loincloth-lower (cloth chain, 2 segments)
  belt-beads-fangs, bead-tassel, armband charms (pendulum ornaments)
  forearm wraps, ankle wraps (cloth overlays)
  chest-core + chest-core-glow, tattoo-glow, staff-orb-glow, eye-glow
Effect colors: dark edge #1E2B22, main #2E7D5B, bright middle #FFD76A
Artist, and the license of the art: original legendary redesign generated
  30 Dec 2026 at Nexus's direction; parts cut and rigged by Goku.
  Confirm commercial rights before release.
Rig detail: 41 parts, see rig.json. Animation: animations.json + preview.html.
"""
    open(os.path.join(CHAR, "character.txt"), "w").write(txt)

def write_pose_sheet():
    poses = [
        ("IDLE", {"body": 2, "head-mask": -2, "feather-crown-back": 3,
                  "loincloth-lower": 4, "planet-ring-left": 4, "planet-ring-right": -4}, (0, 6, 0)),
        ("HEAVY WIND-UP", {"body": -14, "head-mask": 8, "front-upper-arm": -95,
                           "front-forearm": -35, "front-fist": 75, "back-upper-arm": 25,
                           "feather-crown-front": -7, "staff-rings": 40}, (-30, 10, -4)),
        ("LAUNCHER HIT", {"body": 12, "head-mask": -10, "front-upper-arm": -150,
                          "front-forearm": 25, "front-fist": 65, "back-upper-arm": -40,
                          "front-thigh": -18, "front-shin": 22, "loincloth-lower": 16,
                          "staff-rings": -55}, (40, -70, 5)),
        ("VICTORY", {"body": -7, "head-mask": -12, "front-upper-arm": -162,
                     "front-forearm": 6, "front-fist": 148, "back-upper-arm": 30,
                     "feather-crown-back": -6, "feather-crown-front": 6,
                     "planet-ring-left": 10, "planet-ring-right": -10, "staff-rings": 80}, (0, -16, -3)),
    ]
    sheet = Image.new("RGB", (512*4, 768+44), (24, 28, 26))
    d = ImageDraw.Draw(sheet)
    for i, (label, ang, root) in enumerate(poses):
        img = B.render_pose(ang, root)
        sheet.paste(img, (i*512, 44), img)
        d.text((i*512+18, 14), label, fill=(255, 215, 106))
    sheet.save(os.path.join(ROOT, "previews/orun-01-pose-test.png"))

def write_preview():
    src = open(os.path.join(ROOT, "resources/new-characters/shaman-01/preview.html")).read()
    rows = []
    for name, poly, pivot, parent, kind, spring in B.PARTS:
        spr = f"[{spring[0]},{spring[1]},{spring[2]}]" if spring else "null"
        rows.append(f'["{name}",{pivot[0]},{pivot[1]},"{parent}",{spr}]')
    src = re.sub(r"const PARTS=\[.*?\];", "const PARTS=[\n" + ",\n".join(rows) + "];", src, flags=re.S)
    src = src.replace("Shaman 01 Rig Preview", "Orun 01 Rig Preview")
    src = src.replace("CHARACTER 01 · SHAMAN", "CHARACTER 01 · ORUN, THE FIRST SHAMAN")
    src = src.replace("33-part detailed rig · feathers, tassels, cloth chain, wraps &amp; ornaments on springs · clash timing",
                      "41-part legendary rig · planet ring, feather crown, cloth layers, beads &amp; staff rings on springs · clash timing")
    # continuous orbit motion for ring parts
    src = src.replace('const ang=(pose.bones[id]||0)+(springs[id]?springs[id].a:0);',
        'let ang=(pose.bones[id]||0)+(springs[id]?springs[id].a:0);'
        'if(id.includes("planet-ring")||id==="floating-stones")ang+=Math.sin(time*1.4+(id.includes("right")?2:0))*7;'
        'if(id==="staff-rings")ang+=Math.sin(time*2.2)*16;')
    src=src.replace('"front-fist":68','"front-fist":148').replace('"front-fist":66','"front-fist":146')
    open(os.path.join(CHAR, "preview.html"), "w").write(src)

if __name__ == "__main__":
    design = remove_background(Image.open(B.SRC))
    design.save(os.path.join(CHAR, "design.png"))
    cut_parts(design)
    rig = B.write_rig()
    rig["character"] = "ORUN, the First Shaman — legendary Character 01"
    rig["weapon"] = {"bone": "staff", "gripPivot": {"x": 820, "y": 720},
                     "strikingEnd": {"x": 855, "y": 285}, "buttEnd": {"x": 750, "y": 1475}}
    rig["effectColors"] = {"darkEdge": "#1E2B22", "main": "#2E7D5B", "brightMiddle": "#FFD76A"}
    json.dump(rig, open(os.path.join(CHAR, "rig.json"), "w"), indent=2)
    write_character_txt(); B.write_effects(); B.write_animations()
    write_pose_sheet(); B.write_parts_sheet()
    os.rename(os.path.join(ROOT, "previews/shaman-01-parts-sheet.png"),
              os.path.join(ROOT, "previews/orun-01-parts-sheet.png"))
    write_preview(); B.verify_stack(design)
    print("done:", CHAR)
