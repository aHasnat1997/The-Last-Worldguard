"""Orun vs Kankal fight GIF on Verdara battleground, using drawn sprite frames.
Choreography: stance -> dash -> clash (hitstop) -> recoil -> launcher ->
air juggle -> ground slam -> getup -> reset. Drawn impact bursts, dust,
speed lines, shake, HUD health bars."""
from PIL import Image, ImageDraw, ImageFont
import math, random
random.seed(7)
BASE = 'workspace/the-last-worldguard'
bg = Image.open(f'{BASE}/battlegrounds/01-verdara-orun.webp').convert('RGBA').resize((1920,1080), Image.LANCZOS)
# darken slightly for character readability
dark = Image.new('RGBA',(1920,1080),(0,0,0,70)); bg.alpha_composite(dark)
W,H = 620,517
GROUND = 985
def frame(folder, i, flip=False):
    im = Image.open(f'{BASE}/{folder}/frames-full/frame-{i:02d}.png').convert('RGBA').resize((W,H), Image.LANCZOS)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return im
ORUN='action-frames'; KANK='kankal-frames'
cache={}
def get(folder,i,flip=False):
    k=(folder,i,flip)
    if k not in cache: cache[k]=frame(folder,i,flip)
    return cache[k]
try:
    F1=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',44)
    F2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',64)
except:
    F1=F2=ImageFont.load_default()
def burst(d,cx,cy,r,color):
    for a in range(0,360,24):
        rad=math.radians(a+random.randint(-6,6)); r2=r*random.uniform(0.7,1.25)
        d.line([(cx,cy),(cx+r2*math.cos(rad),cy+r2*math.sin(rad))],fill=color,width=10)
    d.ellipse([cx-r*0.35,cy-r*0.35,cx+r*0.35,cy+r*0.35],fill=(255,255,230,235))
def dust(d,cx,cy,n=14):
    for _ in range(n):
        x=cx+random.randint(-220,220); y=cy+random.randint(-18,10); r=random.randint(18,52)
        d.ellipse([x-r,y-r//2,x+r,y+r//2],fill=(210,195,160,110))
def speed(d,x,y,dirn=1):
    for i in range(7):
        yy=y+random.randint(-170,170); ln=random.randint(90,220)
        d.line([(x,yy),(x-dirn*ln,yy)],fill=(255,240,190,170),width=7)
# (orun_frame, orun_x, orun_yoff, kank_frame, kank_x, kank_yoff, ms, effect, label, kank_hp)
SEQ=[
 (32,430,0,32,1490,0,320,None,'ROUND 1 - VERDARA',100),
 (33,430,0,33,1490,0,320,None,'ROUND 1 - VERDARA',100),
 (32,430,0,32,1490,0,240,None,'FIGHT!',100),
 (37,620,0,32,1490,0,110,'speed',None,100),
 (38,860,0,41,1460,0,110,'speed',None,100),
 (16,1080,0,41,1380,0,90,'clash',None,92),
 (16,1080,0,41,1380,0,260,'clash',None,92),      # hitstop hold
 (17,1120,0,24,1460,0,150,'burst2',None,84),     # recoil
 (18,1160,0,25,1500,-170,170,'launch',None,74),  # launcher
 (50,1240,-190,25,1500,-300,150,'burst2',None,64), # air punch juggle
 (51,1280,-150,26,1520,-210,150,'burst2',None,54), # air kick
 (106,1260,0,26,1520,-90,130,'speeddown',None,54), # slam descent
 (106,1260,0,27,1520,0,120,'slam',None,38),      # ground slam
 (32,1180,0,27,1520,0,320,'dust',None,38),
 (32,1080,0,59,1500,0,320,None,None,38),         # getup
 (33,900,0,32,1490,0,300,None,None,38),
 (32,640,0,33,1490,0,300,None,None,38),
 (32,430,0,32,1490,0,420,None,None,100),         # reset loop
]
def build(slow=1.0):
    gif=[]; durs=[]
    for (of,ox,oy,kf,kx,ky,ms,fx,label,hp) in SEQ:
        g=bg.copy()
        shake=0
        if fx in ('clash','slam'): shake=random.randint(-14,14)
        d=ImageDraw.Draw(g,'RGBA')
        if fx=='dust' or fx=='slam': dust(d,kx,GROUND-6,20 if fx=='slam' else 12)
        if fx=='speed': speed(d,ox-140,720,1)
        # shadows
        for (cx,yoff) in [(ox,oy),(kx,ky)]:
            sw=210-max(0,-yoff)//3
            d.ellipse([cx-sw,GROUND-16,cx+sw,GROUND+16],fill=(0,0,0,110))
        g.alpha_composite(get(ORUN,of),(ox-W//2+shake,GROUND-H+oy))
        g.alpha_composite(get(KANK,kf,flip=True),(kx-W//2-shake,GROUND-H+ky))
        d=ImageDraw.Draw(g,'RGBA')
        if fx=='clash': burst(d,1245,640,190,(255,215,106,240))
        if fx=='burst2': burst(d,(ox+kx)//2+120,640+ky//2,130,(255,190,90,230))
        if fx=='launch': burst(d,1330,760,150,(255,215,106,240)); speed(d,kx,700,-1)
        if fx=='slam': burst(d,1400,GROUND-60,220,(255,170,80,240))
        # HUD
        d.rectangle([60,44,760,84],fill=(20,20,20,200)); d.rectangle([64,48,756,80],fill=(90,30,30,255))
        d.rectangle([64,48,756,80],fill=(255,215,106,255))
        d.rectangle([1160,44,1860,84],fill=(20,20,20,200)); d.rectangle([1164,48,1856,80],fill=(90,30,30,255))
        d.rectangle([1164,48,1164+int(692*hp/100),80],fill=(255,122,28,255))
        d.text((60,92),'ORUN',font=F1,fill=(255,255,255,255),stroke_width=3,stroke_fill=(0,0,0,255))
        tw=d.textlength('KANKAL',font=F1); d.text((1860-tw,92),'KANKAL',font=F1,fill=(255,255,255,255),stroke_width=3,stroke_fill=(0,0,0,255))
        if label:
            tw=d.textlength(label,font=F2)
            d.text(((1920-tw)//2,150),label,font=F2,fill=(255,240,190,255),stroke_width=5,stroke_fill=(30,30,30,255))
        gif.append(g.convert('RGB')); durs.append(int(ms*slow))
    return gif,durs
for slow,out in [(1.0,'previews/orun-vs-kankal-verdara-fight.gif'),(2.6,'previews/orun-vs-kankal-verdara-fight-slow.gif')]:
    gif,durs=build(slow)
    gif[0].save(f'{BASE}/{out}',save_all=True,append_images=gif[1:],duration=durs,loop=0,optimize=True)
    print(out,len(gif),'frames',sum(durs),'ms')
