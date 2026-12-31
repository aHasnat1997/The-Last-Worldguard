#!/usr/bin/env python3
"""Hand-drawn fight v3 — frame-by-frame feel, stickman/sprite references.
No cutout images move. Both fighters are DRAWN every frame from an
articulated skeleton: bending spine, tapered limbs, flowing feather/cape
strips, weapon smears, drawn dust/impact/cracks. Paper background,
black ground band, like the stickman references.
"""
import math, os, random
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
W, H, GROUND, DUR, FPS = 960, 540, 452, 5.0, 30
SCALE = 1.62
INK = (18, 18, 20, 255)

# ---- poses: joints in local space, hip origin, facing right, y down
# hip chest neck head shF elF handF shB elB handB kneeF footF kneeB footB weaponAngle
def P(**kw):
    base = dict(hip=(0,0), chest=(6,-52), neck=(11,-66), head=(18,-84),
                shF=(11,-58), elF=(38,-38), handF=(58,-54),
                shB=(1,-56), elB=(-26,-34), handB=(-42,-56),
                kneeF=(27,34), footF=(36,72), kneeB=(-25,30), footB=(-44,70), wpn=-82)
    base.update(kw); return base

POSES = {
 "stance": P(),
 "crouch": P(hip=(0,14), chest=(16,-30), neck=(24,-42), head=(34,-58),
             shF=(22,-36), elF=(8,-8), handF=(-14,-22), shB=(12,-34), elB=(-16,-12), handB=(-34,-30),
             kneeF=(38,38), footF=(46,72), kneeB=(-30,40), footB=(-52,70), wpn=-128),
 "dash": P(hip=(0,4), chest=(30,-34), neck=(42,-44), head=(56,-56),
           shF=(36,-40), elF=(66,-30), handF=(94,-44), shB=(24,-36), elB=(-8,-18), handB=(-38,-34),
           kneeF=(44,26), footF=(70,52), kneeB=(-38,22), footB=(-78,44), wpn=-18),
 "clash": P(hip=(0,8), chest=(26,-36), neck=(38,-47), head=(52,-60),
            shF=(32,-42), elF=(62,-58), handF=(88,-40), shB=(20,-38), elB=(-10,-20), handB=(-40,-40),
            kneeF=(46,34), footF=(62,72), kneeB=(-36,34), footB=(-70,70), wpn=-52),
 "recoil": P(hip=(0,6), chest=(-16,-44), neck=(-24,-58), head=(-34,-74),
             shF=(-10,-50), elF=(18,-70), handF=(40,-52), shB=(-20,-48), elB=(-48,-66), handB=(-66,-44),
             kneeF=(20,36), footF=(52,70), kneeB=(-18,38), footB=(-30,72), wpn=-118),
 "windup": P(hip=(0,12), chest=(-10,-38), neck=(-4,-54), head=(6,-72),
             shF=(-4,-44), elF=(-38,-70), handF=(-62,-98), shB=(-14,-42), elB=(14,-22), handB=(34,-40),
             kneeF=(36,38), footF=(48,72), kneeB=(-28,40), footB=(-56,70), wpn=-152),
 "slash": P(hip=(0,8), chest=(30,-32), neck=(44,-42), head=(60,-52),
            shF=(36,-38), elF=(70,-24), handF=(98,-6), shB=(24,-34), elB=(-12,-14), handB=(-44,-28),
            kneeF=(48,32), footF=(66,72), kneeB=(-38,30), footB=(-76,66), wpn=28),
 "guard": P(hip=(0,10), chest=(12,-40), neck=(20,-54), head=(30,-70),
            shF=(18,-46), elF=(42,-30), handF=(34,-62), shB=(8,-44), elB=(-20,-24), handB=(-6,-52),
            kneeF=(38,38), footF=(50,72), kneeB=(-26,40), footB=(-50,70), wpn=-96),
 "launch_crouch": P(hip=(0,18), chest=(20,-24), neck=(30,-36), head=(42,-50),
             shF=(26,-30), elF=(6,-2), handF=(-20,8), shB=(16,-28), elB=(-14,-6), handB=(-36,-18),
             kneeF=(42,40), footF=(52,72), kneeB=(-32,42), footB=(-58,70), wpn=52),
 "launcher": P(hip=(0,-6), chest=(14,-62), neck=(20,-78), head=(28,-96),
             shF=(20,-68), elF=(44,-96), handF=(62,-126), shB=(8,-66), elB=(-24,-84), handB=(-44,-62),
             kneeF=(30,30), footF=(40,68), kneeB=(-16,36), footB=(-34,74), wpn=-104),
 "air": P(hip=(0,0), chest=(22,-42), neck=(34,-54), head=(48,-68),
          shF=(28,-48), elF=(8,-78), handF=(-16,-100), shB=(16,-46), elB=(-18,-66), handB=(-42,-50),
          kneeF=(36,22), footF=(22,58), kneeB=(-20,28), footB=(-48,52), wpn=-148),
 "air_slash": P(hip=(0,4), chest=(32,-30), neck=(46,-40), head=(62,-50),
          shF=(38,-36), elF=(72,-18), handF=(100,4), shB=(26,-32), elB=(-10,-12), handB=(-42,-26),
          kneeF=(40,26), footF=(58,56), kneeB=(-30,24), footB=(-64,48), wpn=36),
 "slam": P(hip=(0,-2), chest=(26,-44), neck=(38,-56), head=(52,-70),
          shF=(32,-50), elF=(58,-78), handF=(78,-108), shB=(20,-48), elB=(-14,-70), handB=(-38,-50),
          kneeF=(34,28), footF=(48,62), kneeB=(-22,32), footB=(-46,64), wpn=-96),
 "land": P(hip=(0,20), chest=(24,-20), neck=(34,-32), head=(46,-46),
          shF=(30,-26), elF=(56,-8), handF=(74,16), shB=(20,-24), elB=(-10,-2), handB=(-34,10),
          kneeF=(44,42), footF=(56,72), kneeB=(-30,44), footB=(-58,70), wpn=64),
 "hit": P(hip=(0,4), chest=(-20,-40), neck=(-30,-54), head=(-44,-68),
          shF=(-14,-46), elF=(12,-76), handF=(34,-96), shB=(-24,-44), elB=(-54,-60), handB=(-72,-36),
          kneeF=(16,34), footF=(46,68), kneeB=(-22,36), footB=(-28,72), wpn=-140),
 "tumble": P(hip=(0,0), chest=(-8,-50), neck=(-14,-64), head=(-22,-82),
          shF=(-4,-56), elF=(24,-80), handF=(48,-66), shB=(-12,-54), elB=(-42,-72), handB=(-60,-46),
          kneeF=(30,20), footF=(12,54), kneeB=(-26,26), footB=(-52,44), wpn=-120),
 "knockdown": P(hip=(0,58), chest=(-44,44), neck=(-58,40), head=(-76,42),
          shF=(-40,50), elF=(-66,64), handF=(-92,58), shB=(-48,54), elB=(-30,72), handB=(-8,66),
          kneeF=(36,50), footF=(72,66), kneeB=(28,64), footB=(64,72), wpn=170),
 "getup": P(hip=(0,26), chest=(-6,-14), neck=(0,-28), head=(10,-44),
          shF=(0,-20), elF=(24,-2), handF=(30,24), shB=(-10,-18), elB=(-34,0), handB=(-44,24),
          kneeF=(40,44), footF=(52,72), kneeB=(-24,46), footB=(-48,70), wpn=40),
 "victory": P(hip=(0,2), chest=(4,-56), neck=(8,-70), head=(14,-88),
          shF=(10,-62), elF=(26,-92), handF=(34,-122), shB=(0,-60), elB=(-28,-40), handB=(-44,-62),
          kneeF=(26,34), footF=(36,72), kneeB=(-24,32), footB=(-42,70), wpn=-88),
}

# keys: t, x, y(hip height above ground), rot, pose, ease-to-next, squash
ORUN = [
 (0.00,215,118,0,"stance","inout",1),(0.45,215,118,0,"stance","in",1),
 (0.68,196,104,0,"crouch","snap",0.92),(0.86,408,124,6,"dash","hold",1.05),
 (1.02,408,124,4,"clash","out",1),(1.22,372,108,-4,"recoil","inout",0.96),
 (1.42,352,104,0,"windup","snap",0.93),(1.58,492,116,8,"slash","hold",1.04),
 (1.78,470,112,2,"stance","in",1),(1.96,442,100,0,"launch_crouch","snap",0.90),
 (2.12,540,142,-4,"launcher","out",1.06),(2.36,610,214,-6,"air","snap",1.02),
 (2.56,680,232,8,"air_slash","hold",1.03),(2.82,724,196,14,"slam","snap",1.04),
 (3.06,742,96,4,"land","out",0.88),(3.42,724,118,0,"victory","inout",1),
 (4.05,520,126,-6,"dash","inout",1),(4.55,215,118,0,"stance","inout",1),
 (5.00,215,118,0,"stance","inout",1),
]
KANKAL = [
 (0.00,745,118,0,"stance","inout",1),(0.45,745,118,0,"stance","in",1),
 (0.68,764,104,0,"crouch","snap",0.92),(0.86,578,124,-6,"dash","hold",1.05),
 (1.02,578,124,-4,"clash","out",1),(1.22,632,112,8,"recoil","inout",0.96),
 (1.42,656,110,0,"guard","hold",0.97),(1.58,700,122,-14,"hit","out",1),
 (1.80,742,106,6,"recoil","inout",0.95),(1.96,728,108,0,"guard","hold",0.97),
 (2.12,648,172,-38,"hit","out",1.04),(2.36,712,248,96,"tumble","inout",1),
 (2.56,768,270,188,"tumble","snap",1),(2.82,804,206,292,"tumble","snap",1),
 (3.06,820,74,352,"land","out",0.80),(3.28,818,58,360,"knockdown","hold",0.94),
 (3.85,812,66,360,"knockdown","inout",0.97),(4.18,786,102,360,"getup","inout",0.96),
 (4.55,745,118,360,"stance","inout",1),(5.00,745,118,360,"stance","inout",1),
]
FX = [  # t dur type x y size rot
 (0.70,0.18,"speed",330,300,1,0),(0.86,0.30,"burst",493,268,95,0),(0.86,0.34,"arc",493,268,150,-0.7),
 (0.86,0.12,"flash",0,0,1,0),(0.90,0.45,"dust",470,448,1.1,0),(1.10,0.4,"dust",390,448,0.9,0),
 (1.58,0.30,"arc",610,272,190,-0.35),(1.58,0.30,"burst",678,262,88,0),(1.58,0.12,"flash",0,0,1,0),
 (1.62,0.45,"dust",640,448,1,0),(2.12,0.22,"arc",612,282,160,2.65),(2.12,0.30,"burst",650,238,90,0),
 (2.12,0.12,"flash",0,0,1,0),(2.16,0.45,"dust",540,448,1,0),
 (2.56,0.30,"arc",736,196,185,-0.45),(2.56,0.30,"burst",778,188,92,0),(2.56,0.12,"flash",0,0,1,0),
 (3.06,0.55,"ring",820,450,1.5,0),(3.06,0.6,"dust",820,446,1.6,0),(3.06,0.32,"burst",820,410,82,0),
 (3.06,0.55,"cracks",820,452,1,0),(3.06,0.14,"flash",0,0,1,0),(3.10,0.45,"dust",742,448,1,0),
 (3.95,0.3,"speed",600,300,1,1),
]
FREEZE = [(0.86,0.98),(1.58,1.67),(2.12,2.21),(2.56,2.64),(3.06,3.18)]

def ease(u, kind):
    if kind == "snap": return 0 if u < 0.55 else ((u-0.55)/0.45) ** 0.6
    if kind == "hold": return min(1, u*3)
    if kind == "in": return u*u*u
    if kind == "out": return 1-(1-u)**3
    return u*u*(3-2*u)

def sample(keys, t):
    for a, b in zip(keys, keys[1:]):
        if a[0] <= t <= b[0]:
            u = ease((t-a[0])/(b[0]-a[0]), a[5]) if b[0] > a[0] else 0
            pa, pb = POSES[a[4]], POSES[b[4]]
            joints = {}
            for k in pa:
                if k == "wpn":
                    joints[k] = pa[k] + (pb[k]-pa[k])*u
                else:
                    joints[k] = (pa[k][0]+(pb[k][0]-pa[k][0])*u,
                                 pa[k][1]+(pb[k][1]-pa[k][1])*u)
            return (a[1]+(b[1]-a[1])*u, a[2]+(b[2]-a[2])*u,
                    a[3]+(b[3]-a[3])*u, joints, a[6]+(b[6]-a[6])*u)
    a = keys[-1]; return (a[1], a[2], a[3], POSES[a[4]], a[6])

def freeze(t):
    for a, b in FREEZE:
        if a <= t < b: return a
    return t

# ---------- drawing primitives (hand-drawn feel: tapered, ink outline)
def limb(d, a, b, w0, w1, fill):
    dx, dy = b[0]-a[0], b[1]-a[1]; L = max(1, math.hypot(dx, dy))
    nx, ny = -dy/L, dx/L
    pts = [(a[0]+nx*w0, a[1]+ny*w0), (b[0]+nx*w1, b[1]+ny*w1),
           (b[0]-nx*w1, b[1]-ny*w1), (a[0]-nx*w0, a[1]-ny*w0)]
    d.polygon(pts, fill=fill, outline=INK)
    d.ellipse([a[0]-w0, a[1]-w0, a[0]+w0, a[1]+w0], fill=fill, outline=INK)
    d.ellipse([b[0]-w1, b[1]-w1, b[0]+w1, b[1]+w1], fill=fill, outline=INK)

def strip(d, base, angle, length, width, fill, wave, t, seed):
    pts_l, pts_r = [], []
    for i in range(6):
        u = i/5
        a = angle + math.sin(t*9 + seed + u*3.2) * 0.16 * u + wave*u
        x = base[0] + math.cos(a)*length*u
        y = base[1] + math.sin(a)*length*u + 26*u*u
        wdt = width*(1-u*0.75)
        pts_l.append((x-wdt, y)); pts_r.append((x+wdt, y))
    d.polygon(pts_l + pts_r[::-1], fill=fill, outline=INK)

def transform(state, facing):
    x, hip_h, rot, joints, squash = state
    cx, cy = x, GROUND - hip_h
    a = math.radians(rot)
    out = {}
    for k, v in joints.items():
        if k == "wpn": out[k] = v; continue
        lx, ly = v[0]*facing*SCALE*(2-squash)*0.97, v[1]*SCALE*squash
        out[k] = (cx + lx*math.cos(a) - ly*math.sin(a),
                  cy + lx*math.sin(a) + ly*math.cos(a))
    out["_cx"], out["_cy"], out["_rot"] = cx, cy, rot
    return out

def draw_orun(d, j, t, vel, ghost=0):
    skin = (138, 90, 52, 255); skin_d = (104, 64, 38, 255)
    green = (31, 92, 64, 255); green_d = (18, 58, 40, 255)
    gold = (255, 190, 60, 255); cream = (238, 226, 198, 255); feather = (22, 44, 34, 255)
    if ghost:
        skin = skin_d = green = green_d = feather = (90, 140, 110, ghost)
        gold = cream = (200, 220, 180, ghost)
    lag = max(-0.7, min(0.7, -vel*0.0016))
    # feather skirt strips
    for i in range(6):
        strip(d, (j["hip"][0]-14+i*7, j["hip"][1]+4), math.pi/2 + (i-2.5)*0.22 + lag,
              104, 11, green_d if i % 2 else green, lag*0.8, t, i*1.7)
    # back limbs
    limb(d, j["hip"], j["kneeB"], 15, 11, skin_d); limb(d, j["kneeB"], j["footB"], 11, 8, skin_d)
    limb(d, j["shB"], j["elB"], 13, 10, skin_d); limb(d, j["elB"], j["handB"], 10, 8, cream)
    # torso (bent spine: hip -> mid -> chest)
    mid = ((j["hip"][0]+j["chest"][0])/2 - 4, (j["hip"][1]+j["chest"][1])/2)
    limb(d, j["hip"], mid, 21, 24, skin); limb(d, mid, j["chest"], 24, 27, skin)
    # loincloth panel
    strip(d, (j["hip"][0]+8, j["hip"][1]+6), math.pi/2 - 0.12 + lag, 96, 17, green, lag, t, 4.2)
    # belt + beads
    d.line([j["hip"][0]-24, j["hip"][1]-2, j["hip"][0]+26, j["hip"][1]+2], fill=gold, width=9)
    for i in range(5):
        bx = j["hip"][0]-16+i*10; by = j["hip"][1]+12+abs(i-2)*3+math.sin(t*10+i)*2
        d.ellipse([bx-4,by-4,bx+4,by+4], fill=cream, outline=INK)
    # front leg
    limb(d, j["hip"], j["kneeF"], 16, 12, skin); limb(d, j["kneeF"], j["footF"], 12, 8, skin)
    # gold tattoo zigzag on front shin + torso
    d.line([j["kneeF"], ((j["kneeF"][0]+j["footF"][0])/2+9, (j["kneeF"][1]+j["footF"][1])/2), j["footF"]],
           fill=gold, width=4)
    d.line([(j["chest"][0]-18, j["chest"][1]+8), (j["chest"][0]-4, j["chest"][1]+26),
            (j["chest"][0]-16, j["chest"][1]+44)], fill=gold, width=4)
    # chest core
    cx, cy = j["chest"][0]+12, j["chest"][1]+20
    d.ellipse([cx-17,cy-17,cx+17,cy+17], fill=gold, outline=INK)
    d.ellipse([cx-8,cy-8,cx+8,cy+8], fill=(255,240,184,255))
    # front arm
    limb(d, j["shF"], j["elF"], 14, 11, skin); limb(d, j["elF"], j["handF"], 11, 9, cream)
    d.ellipse([j["shF"][0]-15,j["shF"][1]-6,j["shF"][0]+15,j["shF"][1]+12], fill=gold, outline=INK)
    # staff
    ang = math.radians(j["wpn"])
    hx, hy = j["handF"]
    butt = (hx - math.cos(ang)*86, hy - math.sin(ang)*86)
    tip = (hx + math.cos(ang)*168, hy + math.sin(ang)*168)
    d.line([butt, tip], fill=(74, 50, 30, 255) if not ghost else gold, width=11)
    d.line([butt, tip], fill=INK, width=2)
    # orb + orbiting rings
    d.ellipse([tip[0]-21,tip[1]-21,tip[0]+21,tip[1]+21], fill=gold, outline=INK)
    d.ellipse([tip[0]-10,tip[1]-10,tip[0]+10,tip[1]+10], fill=(255,246,210,255))
    for k in range(2):
        ra = t*4.2 + k*math.pi/2
        rx, ry = 36*abs(math.cos(ra))+8, 13
        d.ellipse([tip[0]-rx,tip[1]-ry,tip[0]+rx,tip[1]+ry], outline=(120,110,90,255), width=5)
    # feather crown (fan of long feathers, lagging)
    hx2, hy2 = j["head"]
    for i in range(8):
        fa = math.pi + (i-3.5)*0.30 + lag*0.9 + math.sin(t*8+i)*0.03
        strip(d, (hx2-6, hy2-8), fa, 118 - abs(i-3.5)*9, 10,
              feather if i % 2 else green_d, lag*0.6, t, i*2.3)
    # mask head
    d.polygon([(hx2-20,hy2-26),(hx2+16,hy2-30),(hx2+28,hy2-6),(hx2+18,hy2+26),
               (hx2-4,hy2+34),(hx2-20,hy2+12)], fill=cream, outline=INK)
    d.polygon([(hx2-20,hy2-26),(hx2+16,hy2-30),(hx2+10,hy2-44),(hx2-12,hy2-42)], fill=gold, outline=INK)
    d.ellipse([hx2+8,hy2-8,hx2+20,hy2+2], fill=(255,190,60,255), outline=INK)
    d.line([(hx2+16,hy2+14),(hx2+24,hy2+22)], fill=INK, width=3)
    # planet ring shards behind shoulders
    for i, (ox, oy) in enumerate([(-64,-30),(-78,26),(58,-64)]):
        px, py = j["chest"][0]+ox+math.sin(t*2.4+i*2)*5, j["chest"][1]+oy+math.cos(t*2.1+i)*5
        d.polygon([(px,py-14),(px+10,py),(px,py+14),(px-10,py)], fill=(110,100,82,255), outline=INK)

def draw_kankal(d, j, t, vel, ghost=0):
    bone = (232, 220, 192, 255); bone_d = (196, 178, 146, 255)
    cape = (92, 42, 30, 255); cape_d = (64, 28, 20, 255); ember = (255, 122, 28, 255)
    if ghost:
        bone = bone_d = cape = cape_d = (200, 150, 120, ghost); ember = (255, 180, 120, ghost)
    lag = max(-0.7, min(0.7, -vel*0.0016))  # vel already signed for facing left
    # cape strips (behind, flowing right = behind him)
    for i in range(5):
        strip(d, (j["chest"][0]+10, j["chest"][1]+2+i*4), math.pi/2 + 0.55 + i*0.14 + lag,
              138, 15, cape_d if i % 2 else cape, lag, t, i*1.9)
    limb(d, j["hip"], j["kneeB"], 13, 10, bone_d); limb(d, j["kneeB"], j["footB"], 10, 7, bone_d)
    limb(d, j["shB"], j["elB"], 11, 9, bone_d); limb(d, j["elB"], j["handB"], 9, 7, bone_d)
    mid = ((j["hip"][0]+j["chest"][0])/2 + 4, (j["hip"][1]+j["chest"][1])/2)
    limb(d, j["hip"], mid, 17, 20, bone_d); limb(d, mid, j["chest"], 20, 23, bone)
    # ribcage arcs
    for i in range(4):
        ry = j["chest"][1] + 8 + i*15
        d.arc([j["chest"][0]-26, ry-12, j["chest"][0]+24, ry+14], 300, 140, fill=INK, width=4)
    cx, cy = j["chest"][0]-10, j["chest"][1]+24
    d.ellipse([cx-15,cy-15,cx+15,cy+15], fill=ember, outline=INK)
    d.ellipse([cx-7,cy-7,cx+7,cy+7], fill=(255,220,150,255))
    # tattered skirt
    for i in range(5):
        strip(d, (j["hip"][0]+12-i*7, j["hip"][1]+4), math.pi/2 + (i-2)*0.2 + lag,
              88, 10, cape if i % 2 else cape_d, lag*0.8, t, i*1.4)
    limb(d, j["hip"], j["kneeF"], 14, 11, bone); limb(d, j["kneeF"], j["footF"], 11, 8, bone)
    limb(d, j["shF"], j["elF"], 12, 10, bone); limb(d, j["elF"], j["handF"], 10, 8, bone)
    # skull pauldron
    d.ellipse([j["shF"][0]-20,j["shF"][1]-24,j["shF"][0]+20,j["shF"][1]+14], fill=bone, outline=INK)
    d.ellipse([j["shF"][0]-12,j["shF"][1]-10,j["shF"][0]-2,j["shF"][1]+2], fill=INK)
    # sun-disc greatblade (weapon angle mirrored)
    ang = math.radians(180 - j["wpn"])
    hx, hy = j["handF"]
    grip = (hx - math.cos(ang)*30, hy - math.sin(ang)*30)
    tip = (hx + math.cos(ang)*158, hy + math.sin(ang)*158)
    nx, ny = -math.sin(ang), math.cos(ang)
    d.polygon([(grip[0]+nx*13,grip[1]+ny*13),(tip[0]+nx*4,tip[1]+ny*4),
               (tip[0]+math.cos(ang)*26,tip[1]+math.sin(ang)*26),
               (tip[0]-nx*13,tip[1]-ny*13),(grip[0]-nx*13,grip[1]-ny*13)],
              fill=(150,138,116,255) if not ghost else bone, outline=INK)
    disc = (hx + math.cos(ang)*52, hy + math.sin(ang)*52)
    d.ellipse([disc[0]-19,disc[1]-19,disc[0]+19,disc[1]+19], fill=ember, outline=INK)
    d.ellipse([disc[0]-9,disc[1]-9,disc[0]+9,disc[1]+9], fill=(255,220,150,255))
    # skull head + horn crown
    hx2, hy2 = j["head"]
    for sgn in (-1, 1):
        d.arc([hx2-8+sgn*6, hy2-58, hx2+34+sgn*10, hy2-8], 200 if sgn < 0 else 290,
              340 if sgn < 0 else 70, fill=bone_d, width=9)
    d.polygon([(hx2-24,hy2-28),(hx2+18,hy2-32),(hx2+26,hy2-4),(hx2+12,hy2+28),
               (hx2-12,hy2+30),(hx2-24,hy2+8)], fill=bone, outline=INK)
    d.ellipse([hx2-20,hy2-10,hx2-6,hy2+4], fill=ember, outline=INK)
    for i in range(4):
        d.line([(hx2-14+i*8,hy2+18),(hx2-14+i*8,hy2+28)], fill=INK, width=3)
    for i, (ox, oy) in enumerate([(64,-34),(78,22),(-56,-66)]):
        px, py = j["chest"][0]+ox+math.sin(t*2.2+i*2)*5, j["chest"][1]+oy+math.cos(t*2+i)*5
        d.polygon([(px,py-13),(px+9,py),(px,py+13),(px-9,py)], fill=(120,96,76,255), outline=INK)

def draw_fx(d, t):
    for ft, dur, typ, x, y, size, rot in FX:
        if not (ft <= t < ft+dur): continue
        u = (t-ft)/dur
        if typ == "arc":
            R = size*(0.5+0.6*u); a0 = rot-1.2+u*1.8; a1 = rot+1.05+u*1.8
            pts = [(x+R*math.cos(a0+(a1-a0)*k/26), y+R*math.sin(a0+(a1-a0)*k/26)) for k in range(27)]
            pts += [(x+R*0.68*math.cos(a1-(a1-a0)*k/26), y+R*0.68*math.sin(a1-(a1-a0)*k/26)) for k in range(27)]
            d.polygon(pts, fill=(255,214,110,int(225*(1-u*0.5))), outline=(146,84,20,255))
            pts2 = [(x+R*0.86*math.cos(a0+(a1-a0)*k/26), y+R*0.86*math.sin(a0+(a1-a0)*k/26)) for k in range(27)]
            d.line(pts2, fill=(255,255,255,int(255*(1-u))), width=6)
        elif typ == "burst":
            R = size*(0.35+0.9*u); pts = []
            for i in range(20):
                a = i*math.pi/10 + u*1.4; r = R if i % 2 == 0 else R*0.36
                pts.append((x+r*math.cos(a), y+r*math.sin(a)))
            d.polygon(pts, fill=(255,150,30,int(245*(1-u*0.35))), outline=(110,36,8,255))
            d.ellipse([x-R*0.32,y-R*0.32,x+R*0.32,y+R*0.32], fill=(255,248,220,255), outline=INK)
        elif typ == "ring":
            rx, ry = (36+320*u)*size, (7+40*u)*size
            d.ellipse([x-rx,y-ry,x+rx,y+ry], outline=(90,80,66,int(220*(1-u))), width=6)
        elif typ == "dust":
            rng = random.Random(int(ft*100))
            for k in range(13):
                dx = (k-6)*(15+26*u)*size; dy = -abs(k-6)*3 - 26*u + rng.randint(-5,5)
                r = (15+27*u)*size
                d.ellipse([x+dx-r,y+dy-r*0.5,x+dx+r,y+dy+r*0.5],
                          fill=(216,208,190,int(190*(1-u))), outline=(120,112,96,int(200*(1-u))))
        elif typ == "speed":
            for k in range(15):
                yy = 150 + (k*41) % 280; xx = x + ((k*97) % 340) - u*190*(1 if rot == 0 else -1)
                d.line([(xx,yy),(xx+110,yy)], fill=(40,40,44,int(200*(1-u))), width=4)
        elif typ == "cracks":
            rng = random.Random(7)
            for k in range(9):
                a = math.pi + k*0.16; px, py = x, y
                for s in range(4):
                    nx2 = px + math.cos(a+rng.uniform(-0.3,0.3))*(26+30*u)
                    ny2 = py + abs(math.sin(a))*7 + rng.randint(-2,5)
                    d.line([(px,py),(nx2,ny2)], fill=(30,28,26,int(255*(1-u*0.4))), width=4)
                    px, py = nx2, ny2
        elif typ == "flash":
            d.rectangle([0,0,W,H], fill=(255,252,238,int(52*(1-u))))

try:
    FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
except Exception:
    FONT = ImageFont.load_default()

def render(t, prev):
    ft = freeze(t)
    shake = 8 if any(a <= t < b+0.07 for a, b in FREEZE) else 0
    rng = random.Random(int(t*997))
    ox = rng.randint(-shake, shake) if shake else 0
    oy = rng.randint(-shake//2, shake//2) if shake else 0
    im = Image.new("RGBA", (W, H), (246, 243, 234, 255))
    d = ImageDraw.Draw(im, "RGBA")
    # paper grain specks
    for k in range(60):
        gx, gy = (k*173) % W, (k*269) % GROUND
        d.point((gx, gy), fill=(225,220,205,255))
    d.rectangle([0, GROUND, W, H], fill=(16,16,18,255))
    d.line([(0,GROUND),(W,GROUND)], fill=INK, width=3)
    o_state, k_state = sample(ORUN, ft), sample(KANKAL, ft)
    o_prev, k_prev = prev
    o_vel = (o_state[0]-o_prev[0])*FPS if o_prev else 0
    k_vel = (k_state[0]-k_prev[0])*FPS if k_prev else 0
    # shadows
    for st in (o_state, k_state):
        sh = max(34, 96 - (st[1]-118)*0.28)
        d.ellipse([st[0]-sh,GROUND+8,st[0]+sh,GROUND+24], fill=(0,0,0,70))
    layer = Image.new("RGBA", (W, H), (0,0,0,0))
    ld = ImageDraw.Draw(layer, "RGBA")
    # smear ghosts on fast moves
    if abs(o_vel) > 430 and o_prev:
        draw_orun(ld, transform(o_prev, 1), ft, o_vel, ghost=42)
    if abs(k_vel) > 430 and k_prev:
        draw_kankal(ld, transform(k_prev, -1), ft, -k_vel, ghost=42)
    draw_kankal(ld, transform(k_state, -1), ft, -k_vel)
    draw_orun(ld, transform(o_state, 1), ft, o_vel)
    im.alpha_composite(layer, (ox, oy))
    fx = Image.new("RGBA", (W, H), (0,0,0,0))
    draw_fx(ImageDraw.Draw(fx, "RGBA"), ft)
    im.alpha_composite(fx, (ox, oy))
    d = ImageDraw.Draw(im, "RGBA")
    d.text((26,18), "ORUN", font=FONT, fill=(24,70,48,255))
    d.text((W-116,18), "KANKAL", font=FONT, fill=(140,52,24,255))
    if 0.80 < ft < 1.10:
        d.text((W//2-52,44), "CLASH!", font=FONT, fill=INK)
    hits = sum(1 for a in [0.86,1.58,2.12,2.56,3.06] if ft >= a)
    if hits and ft < 3.7:
        d.text((W-128,48), f"{hits} HITS", font=FONT, fill=(160,90,16,255))
    return im.convert("RGB"), (o_state, k_state)

def main():
    frames, prev = [], (None, None)
    for i in range(int(DUR*FPS)):
        frame, prev = render(i/FPS, prev)
        frames.append(frame)
    out = os.path.join(ROOT, "previews/orun-handdrawn-fight-v3.gif")
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=33, loop=0)
    idx = [6, 20, 26, 32, 40, 47, 58, 64, 72, 77, 85, 92, 104, 128]
    sheet = Image.new("RGB", (480*2, 270*7+20*7), (24,24,24)); d = ImageDraw.Draw(sheet)
    for j, i in enumerate(idx):
        f = frames[min(i, len(frames)-1)].resize((480,270))
        x, y = (j%2)*480, (j//2)*290+20
        sheet.paste(f, (x,y)); d.text((x+8,y-16), f"{i/FPS:.2f}s", fill=(255,240,184))
    sheet.save(os.path.join(ROOT, "previews/orun-handdrawn-fight-v3-sheet.png"))
    print(out, len(frames), "frames", os.path.getsize(out)//1024, "KB")

if __name__ == "__main__":
    main()
