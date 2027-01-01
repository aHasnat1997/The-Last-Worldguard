#!/usr/bin/env python3
"""Clash fight-scene v2: Orun vs Kankal, choreographed to clash_loop.gif.
Wide arena, small fighters, fast dashes, huge smear arcs, launcher/juggle,
hitstop, afterimages, dust, shake. Renders GIF proof + preview-v2.html.
"""
import json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
import build_orun01 as O
import build_shaman01 as B

ROOT = os.path.join(os.path.dirname(__file__), "..")
CHAR = os.path.join(ROOT, "resources/new-characters/orun-01")
W, H, GROUND = 960, 420, 356
DUR = 4.2

# Orun keys: t, x, y(up-), rot, squashY, bones
STANCE = {"body":8,"head-mask":-4,"front-upper-arm":-34,"front-forearm":22,"front-fist":14,
          "back-upper-arm":18,"back-forearm":-16,"front-thigh":-16,"front-shin":18,"back-thigh":14,"back-shin":12}
ORUN = [
 (0.00,190,0,0,1.0,STANCE),
 (0.30,205,6,-3,0.92,{**STANCE,"body":-6,"front-upper-arm":18,"front-forearm":-12,"front-thigh":-24,"front-shin":28,"back-thigh":20}),
 (0.48,435,-6,7,1.04,{"body":20,"head-mask":-8,"front-upper-arm":-74,"front-forearm":40,"front-fist":30,"back-upper-arm":38,"front-thigh":-38,"front-shin":16,"back-thigh":42,"back-shin":30,"feather-crown-back":10,"loincloth-lower":14,"staff-rings":50}),
 (0.62,395,4,-5,0.95,{"body":-12,"head-mask":10,"front-upper-arm":30,"front-forearm":-20,"back-upper-arm":-30,"front-thigh":16,"back-thigh":-14}),
 (0.88,315,10,-4,0.90,{"body":-16,"head-mask":8,"front-upper-arm":-98,"front-forearm":-38,"front-fist":78,"back-upper-arm":28,"front-thigh":-22,"front-shin":30,"back-thigh":18,"staff-rings":-40}),
 (1.06,475,0,9,1.05,{"body":24,"head-mask":-8,"front-upper-arm":-14,"front-forearm":66,"front-fist":-36,"back-upper-arm":-40,"front-thigh":-34,"front-shin":14,"back-thigh":36,"feather-crown-front":-10,"staff-rings":70}),
 (1.28,430,4,2,0.97,{**STANCE,"body":12}),
 (1.52,365,12,-3,0.89,{"body":12,"front-upper-arm":28,"front-forearm":-22,"front-thigh":-26,"front-shin":34,"back-thigh":16,"back-shin":22}),
 (1.70,505,-34,6,1.06,{"body":14,"head-mask":-12,"front-upper-arm":-152,"front-forearm":26,"front-fist":66,"back-upper-arm":-44,"front-thigh":-20,"front-shin":24,"staff-rings":-60}),
 (1.96,565,-96,4,1.03,{"body":6,"front-upper-arm":-170,"front-forearm":10,"front-fist":72,"back-upper-arm":-30,"front-thigh":-34,"front-shin":48,"back-thigh":24,"back-shin":42,"loincloth-lower":18,"feather-crown-back":12}),
 (2.16,620,-82,10,1.0,{"body":22,"head-mask":-6,"front-upper-arm":-36,"front-forearm":58,"front-fist":-30,"back-upper-arm":-42,"front-thigh":-26,"front-shin":30,"back-thigh":28,"staff-rings":80}),
 (2.42,650,-64,8,1.02,{"body":20,"front-upper-arm":-8,"front-forearm":50,"front-fist":-28,"back-upper-arm":-36,"front-thigh":-18,"back-thigh":20}),
 (2.62,655,8,3,0.86,{"body":16,"head-mask":4,"front-upper-arm":-4,"front-forearm":36,"front-fist":-16,"front-thigh":-28,"front-shin":36,"back-thigh":18,"back-shin":24,"feather-crown-back":-8}),
 (3.05,560,0,0,1.0,STANCE),
 (3.55,360,-4,-6,1.02,{**STANCE,"body":-12,"front-thigh":30,"back-thigh":-34,"back-upper-arm":36}),
 (4.20,190,0,0,1.0,STANCE),
]
# Kankal keys: t, x, y, rot, squashY, flash
KANKAL = [
 (0.00,775,0,0,1.0,0),(0.30,752,6,3,0.93,0),(0.48,565,-4,-9,1.03,1),
 (0.62,685,-34,20,1.0,0),(0.88,728,2,4,0.96,0),(1.06,655,-18,-22,1.0,1),
 (1.28,765,-62,46,1.0,0),(1.52,742,6,8,0.92,0),(1.70,628,-86,-32,1.05,1),
 (1.96,705,-112,118,1.0,0),(2.16,762,-128,196,1.0,1),(2.42,802,-126,292,1.0,0),
 (2.62,812,10,356,0.78,1),(2.86,812,-38,360,1.02,0),(3.10,800,4,360,0.94,0),
 (3.55,782,0,360,1.0,0),(4.20,775,0,360,1.0,0),
]
# effects: t, dur, type, x, y, size, rot
FX = [
 (0.34,0.16,"speed",300,250,1,0),(0.48,0.24,"arc",505,215,150,-0.6),
 (0.48,0.30,"burst",505,215,86,0),(0.48,0.42,"ring",505,330,1,0),(0.48,0.10,"flash",0,0,1,0),
 (0.50,0.4,"dust",430,352,1,0),(0.92,0.16,"arc",470,190,120,-2.2),
 (1.06,0.26,"arc",590,205,185,-0.4),(1.06,0.30,"burst",650,205,92,0),(1.06,0.10,"flash",0,0,1,0),
 (1.10,0.45,"dust",560,352,1,0),(1.70,0.26,"arc",585,220,165,2.6),(1.70,0.30,"burst",628,190,88,0),
 (1.70,0.10,"flash",0,0,1,0),(1.74,0.4,"dust",520,352,1,0),
 (2.16,0.26,"arc",700,120,175,-0.5),(2.16,0.30,"burst",762,105,90,0),(2.16,0.10,"flash",0,0,1,0),
 (2.62,0.5,"ring",812,352,1.4,0),(2.62,0.55,"dust",812,350,1.5,0),(2.62,0.4,"burst",812,318,76,0),
 (2.62,0.12,"flash",0,0,1,0),(3.30,0.28,"speed",460,250,1,1),
]
FREEZE = [(0.48,0.56),(1.06,1.13),(1.70,1.77),(2.16,2.22),(2.62,2.72)]

def ease(u): return u*u*(3-2*u)
def interp(keys, t):
    if t <= keys[0][0]: return keys[0]
    for a, b in zip(keys, keys[1:]):
        if a[0] <= t <= b[0]:
            u = ease((t-a[0])/(b[0]-a[0])) if b[0] > a[0] else 0
            out = [t] + [a[i]+(b[i]-a[i])*u for i in range(1, 5)]
            if isinstance(a[5], dict):
                bones = {k: a[5].get(k,0)+(b[5].get(k,0)-a[5].get(k,0))*u
                         for k in set(a[5]) | set(b[5])}
                out.append(bones)
            else:
                out.append(b[5] if u > 0.5 else a[5])
            return out
    return keys[-1]

def freeze_time(t):
    for a, b in FREEZE:
        if a <= t < b: return a
    return t

# ---- load parts cropped
PART_IMGS = []
for name, poly, pivot, parent, kind, spring in B.PARTS:
    im = Image.open(os.path.join(CHAR, "parts", name + ".png"))
    bbox = im.getchannel("A").getbbox()
    PART_IMGS.append((name, pivot, parent, im.crop(bbox), bbox))
BY_ID = {B.bone_key(p[0]): p for p in B.PARTS}

def mat_mul(m, n): return m @ n
def render_orun(pose, t):
    _, x, y, rot, squash, bones = pose
    # secondary sway
    bones = dict(bones)
    for bid, amt in [("feather-crown-back",6),("feather-crown-front",-7),("loincloth-lower",8),
                     ("feather-skirt-back",7),("feather-skirt-front",-6),("bead-tassel",9),
                     ("planet-ring-left",8),("planet-ring-right",-8),("mask-tassel",7)]:
        bones[bid] = bones.get(bid, 0) + math.sin(t*7 + len(bid)) * amt * 0.35
    bones["staff-rings"] = bones.get("staff-rings", 0) + math.sin(t*9) * 18
    scale = 0.150
    base = (np.array([[1,0,x],[0,1,GROUND+y],[0,0,1]], float)
            @ np.array([[scale*(2-squash)*0.96,0,0],[0,scale*squash,0],[0,0,1]], float)
            @ np.array([[1,0,-500],[0,1,-1490],[0,0,1]], float)
            @ B.mat_rot_about(500, 760, rot))
    cache = {}
    def world(bid):
        if bid in cache: return cache[bid]
        name, poly, pivot, parent, kind, spring = BY_ID[bid]
        m = B.mat_rot_about(pivot[0], pivot[1], bones.get(bid, 0))
        if parent != "root":
            pid = parent if parent in BY_ID else B.bone_key(B.BONE_OF[parent])
            m = world(pid) @ m
        cache[bid] = m; return m
    layer = Image.new("RGBA", (W, H), (0,0,0,0))
    for name, pivot, parent, crop, bbox in PART_IMGS:
        m = base @ world(B.bone_key(name))
        corners = [m @ np.array([cx, cy, 1]) for cx, cy in
                   [(bbox[0],bbox[1]),(bbox[2],bbox[1]),(bbox[0],bbox[3]),(bbox[2],bbox[3])]]
        xs = [c[0] for c in corners]; ys = [c[1] for c in corners]
        x0, x1 = max(0,int(min(xs))-2), min(W,int(max(xs))+3)
        y0, y1 = max(0,int(min(ys))-2), min(H,int(max(ys))+3)
        if x1 <= x0 or y1 <= y0: continue
        inv = np.linalg.inv(m)
        # map region pixel -> crop pixel: crop origin is bbox top-left
        adj = np.array([[1,0,-bbox[0]],[0,1,-bbox[1]],[0,0,1]], float) @ inv @ \
              np.array([[1,0,x0],[0,1,y0],[0,0,1]], float)
        warped = crop.transform((x1-x0, y1-y0), Image.AFFINE,
                                (adj[0,0],adj[0,1],adj[0,2],adj[1,0],adj[1,1],adj[1,2]),
                                resample=Image.BILINEAR)
        layer.alpha_composite(warped, (x0, y0))
    return layer

def load_kankal():
    src = Image.open(os.path.join(ROOT, "redesigns/03-kankal-legendary.webp"))
    cut = O.remove_background(src) if False else None
    # generic bg removal (protect ember core approx)
    import build_shaman01 as BS
    cut = BS.remove_background(src)
    bbox = cut.getchannel("A").getbbox()
    cut = cut.crop(bbox).transpose(Image.FLIP_LEFT_RIGHT)
    arr = np.asarray(cut).copy(); alpha = arr[:, :, 3] > 40
    seen = np.zeros(alpha.shape, bool)
    from collections import deque as _dq
    for sy in range(alpha.shape[0]):
        for sx in range(alpha.shape[1]):
            if alpha[sy, sx] and not seen[sy, sx]:
                q = _dq([(sy, sx)]); seen[sy, sx] = True; comp = []
                while q:
                    cy, cx = q.popleft(); comp.append((cy, cx))
                    for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                        ny, nx = cy+dy, cx+dx
                        if 0 <= ny < alpha.shape[0] and 0 <= nx < alpha.shape[1] and alpha[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True; q.append((ny, nx))
                if len(comp) < 10000:
                    for cy, cx in comp: arr[cy, cx, 3] = 0
    arr[40:270, 35:230, 3] = 0  # pale ring shard that reads as a white dot
    cut = Image.fromarray(arr)
    cut.save(os.path.join(CHAR, "opponent-kankal.png"))
    return cut

KANKAL_IMG = load_kankal()
def render_kankal(pose, t=0):
    pose = list(pose); pose[5] = 1 if any(k[5] and abs(t-k[0])<0.07 for k in KANKAL) else 0
    _, x, y, rot, squash, flash = pose
    h = int(222 * squash); w = int(KANKAL_IMG.width * h / KANKAL_IMG.height * (2-squash)*0.96)
    im = KANKAL_IMG.resize((max(1,w), max(1,h)), Image.LANCZOS)
    if flash:
        white = Image.new("RGBA", im.size, (255,246,220,255))
        white.putalpha(im.getchannel("A").point(lambda v: int(v*0.35)))
        im = Image.alpha_composite(im, white)
    im = im.rotate(-rot, resample=Image.BILINEAR, expand=True)
    layer = Image.new("RGBA", (W, H), (0,0,0,0))
    layer.alpha_composite(im, (int(x-im.width/2), int(GROUND+y-im.height)))
    return layer

def draw_fx(d, t, rng):
    for ft, dur, typ, x, y, size, rot in FX:
        if not (ft <= t < ft+dur): continue
        u = (t-ft)/dur
        if typ == "arc":
            R = size * (0.55 + 0.55*u); a0 = rot - 1.15 + u*1.7; a1 = rot + 1.0 + u*1.7
            pts = [(x+R*math.cos(a0+(a1-a0)*k/28), y+R*math.sin(a0+(a1-a0)*k/28)) for k in range(29)]
            pts += [(x+R*0.74*math.cos(a1-(a1-a0)*k/28), y+R*0.74*math.sin(a1-(a1-a0)*k/28)) for k in range(29)]
            d.polygon(pts, fill=(255,240,184,int(205*(1-u*0.6))), outline=(255,160,40,255))
            pts2 = [(x+R*0.8*math.cos(a0+(a1-a0)*k/28), y+R*0.8*math.sin(a0+(a1-a0)*k/28)) for k in range(29)]
            d.line(pts2, fill=(255,255,255,int(255*(1-u))), width=5)
        elif typ == "burst":
            R = size * (0.4 + 0.85*u)
            pts = []
            for i in range(18):
                a = i*math.pi/9 + u*1.2; r = R if i % 2 == 0 else R*0.4
                pts.append((x+r*math.cos(a), y+r*math.sin(a)))
            d.polygon(pts, fill=(255,150,30,int(240*(1-u*0.4))), outline=(120,40,10,255))
            d.ellipse([x-R*0.34,y-R*0.34,x+R*0.34,y+R*0.34], fill=(255,246,210,255))
            for k in range(10):
                a = k*0.63 + u; r0, r1 = R*0.8, R*1.35
                d.line([(x+r0*math.cos(a),y+r0*math.sin(a)),(x+r1*math.cos(a),y+r1*math.sin(a))],
                       fill=(255,240,184,255), width=4)
        elif typ == "ring":
            rx, ry = (40+300*u)*size, (8+42*u)*size
            d.ellipse([x-rx,y-ry,x+rx,y+ry], outline=(255,240,184,int(230*(1-u))), width=6)
        elif typ == "dust":
            for k in range(14):
                dx = (k-6.5) * (13+22*u) * size; dy = -abs(k-6.5)*2.2 - 20*u
                r = (13+24*u) * size
                d.ellipse([x+dx-r,y+dy-r*0.45,x+dx+r,y+dy+r*0.45],
                          fill=(205,198,180,int(165*(1-u))), outline=(140,132,115,int(140*(1-u))))
        elif typ == "speed":
            for k in range(16):
                yy = 120 + (k*37) % 230; xx = x + ((k*83) % 320) - u*160*(1 if rot==0 else -1)
                d.line([(xx,yy),(xx+95,yy)], fill=(255,255,255,int(190*(1-u))), width=3)
        elif typ == "flash":
            d.rectangle([0,0,W,H], fill=(255,250,230,int(42*(1-u))))

def background():
    im = Image.new("RGB", (W, H))
    px = np.zeros((H, W, 3), np.uint8)
    for yy in range(H):
        u = yy / H
        px[yy, :, :] = [int(38+70*u), int(52+72*u), int(58+66*u)] if yy < GROUND else [52,48,42]
    im = Image.fromarray(px).convert("RGBA")
    d = ImageDraw.Draw(im, "RGBA")
    d.ellipse([60,GROUND-16,W-60,GROUND+34], fill=(190,185,168,52))
    d.line([(0,GROUND+8),(W,GROUND+8)], fill=(255,240,184,120), width=2)
    return im

BG = background()
try:
    FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 17)
    FONT_S = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
except Exception:
    FONT = FONT_S = ImageFont.load_default()

def hp(t, who):
    if who == "orun": return 100 - (14 if t > 0.48 else 0)
    return 100 - (10 if t > 0.48 else 0) - (18 if t > 1.06 else 0) - (20 if t > 1.70 else 0) \
           - (18 if t > 2.16 else 0) - (16 if t > 2.62 else 0)

def render_frame(t, prev_layers):
    ft = freeze_time(t)
    shake = 0
    for a, b in FREEZE:
        if a <= t < b + 0.08: shake = 7
    rng = random.Random(int(t*1000))
    ox = rng.randint(-shake, shake) if shake else 0
    oy = rng.randint(-shake//2, shake//2) if shake else 0
    frame = BG.copy()
    # shadows
    d = ImageDraw.Draw(frame, "RGBA")
    op, kp = interp(ORUN, ft), interp(KANKAL, ft)
    for pose, wdt in [(op,95),(kp,85)]:
        sh = max(30, wdt + pose[2]*0.35)
        d.ellipse([pose[1]-sh,GROUND+2,pose[1]+sh,GROUND+18], fill=(0,0,0,95))
    k_layer = render_kankal(kp, ft)
    o_layer = render_orun(op, ft)
    # afterimages during dashes / air chase
    if (0.30 < ft < 0.52) or (1.70 < ft < 2.45) or (3.25 < ft < 3.65):
        for i, prev in enumerate(prev_layers[-3:]):
            ghost = prev.copy()
            a = ghost.getchannel("A").point(lambda v: int(v * (0.10 + 0.09*i)))
            ghost.putalpha(a)
            frame.alpha_composite(ghost, (-14*(3-i), 0))
    frame.alpha_composite(k_layer)
    frame.alpha_composite(o_layer)
    fx = Image.new("RGBA", (W, H), (0,0,0,0))
    draw_fx(ImageDraw.Draw(fx, "RGBA"), ft, rng)
    frame.alpha_composite(fx)
    # HUD
    d = ImageDraw.Draw(frame, "RGBA")
    for x0, name, val, flip in [(28,"ORUN",hp(ft,"orun"),False),(W-28,"KANKAL",hp(ft,"kankal"),True)]:
        bw = 330
        x1 = x0-bw if flip else x0+bw
        d.rectangle([min(x0,x1),18,max(x0,x1),36], fill=(20,20,20,200), outline=(255,240,184,255))
        fw = bw*val/100
        d.rectangle([x0 if not flip else x0-fw,20,(x0+fw) if not flip else x0,34],
                    fill=(255,190,60,255) if val > 35 else (255,70,50,255))
        d.text((x0 if not flip else x0-90,40), name, font=FONT_S, fill=(255,240,184,255))
    hits = sum(1 for a in [0.48,1.06,1.70,2.16,2.62] if ft >= a)
    if hits and ft < 3.2:
        d.text((W-150,64), f"{hits} HITS", font=FONT, fill=(255,215,106,255))
    if 0.44 < ft < 0.72:
        d.text((W//2-52,54), "CLASH!", font=FONT, fill=(255,255,255,255))
    if shake:
        shifted = Image.new("RGBA", (W, H), (30,38,42,255))
        shifted.alpha_composite(frame, (ox, oy)); frame = shifted
    return frame.convert("RGB"), o_layer

def main():
    frames, prev = [], []
    n = int(DUR * 25)
    for i in range(n):
        t = i / 25
        frame, layer = render_frame(t, prev)
        prev.append(layer)
        frames.append(frame.resize((800, 350), Image.LANCZOS))
    out = os.path.join(ROOT, "previews/orun-clash-fight-v2.gif")
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=40, loop=0)
    # contact sheet
    idx = [0, 9, 12, 16, 27, 43, 54, 66, 80, 100]
    sheet = Image.new("RGB", (400*2, 175*5+20), (18,20,20)); d = ImageDraw.Draw(sheet)
    for j, i in enumerate(idx):
        f = frames[min(i, len(frames)-1)].resize((400,175))
        x, y = (j%2)*400, (j//2)*175+20
        sheet.paste(f, (x,y)); d.text((x+8,y-16), f"{i/25:.2f}s", fill=(255,240,184))
    sheet.save(os.path.join(ROOT, "previews/orun-clash-fight-v2-sheet.png"))
    print(out, len(frames), "frames", os.path.getsize(out)//1024, "KB")

if __name__ == "__main__":
    main()
