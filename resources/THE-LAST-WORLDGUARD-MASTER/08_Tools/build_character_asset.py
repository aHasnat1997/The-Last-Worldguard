"""Build full character asset: clips, sheets, animations.json, README, GIFs.
Usage: build_character_asset.py <slug> <char_no> <display_name> <design_path> <frames_dir> <effect_color> <label_stroke_rgb>
Frames assumed 0-127 in <frames_dir>/frames-full with standard move layout."""
import sys, os, json, shutil
from PIL import Image, ImageDraw, ImageFont

slug, no, display, design, frames_dir, color, stroke = sys.argv[1:8]
stroke = tuple(int(x) for x in stroke.split(',')) + (255,)
clips = {
 'idle':[32,95,33],'walk':[34,35],'walk_back':[36],'run':[37],
 'dash':[38,39],'backdash':[47],'dodge':list(range(64,72)),
 'crouch':[40],'block':[41,42],'jump':[43,44,45,46],
 'punch':[0,72,1,73,74,2,75,3],'heavy_punch':[4,76,77,5,6,78,79,7],
 'kick':[8,80,81,9,82,10,83,11],'flying_kick':[12,84,13,85,86,14,15,87],
 'combo':[16,88,17,89,18,90],'normal_power':[91,19,92],
 'super_power':[20,93,21,94,22,23],'uppercut':[48],'sweep':[49],
 'air_punch':[50],'air_kick':[51],'dive':[52],'throw':[53,54],'taunt':[55],
 'hit':[56,24,57],'launched_fall':[25,26,27],'knockdown':[58],'getup':[59],
 'dizzy':[60],'guard_break':[61],'charge':[62],'intro':[63],
 'death':[28,29],'win':[30,31],
 'ground_slam':[96,97,98,99],'tornado_kick':[100,101,102,103],
 'spirit_summon':[104,105,106,107],'heal':[108,109,110,111],
 'rage':[112,113,114,115],'ultimate':[116,117,118,119],
 'shoulder_charge':[120,121,122,123],'elbow_back_kick':[124,125,126,127]}
root = f'{slug}-character{no}-asset'
if os.path.exists(root): shutil.rmtree(root)
os.makedirs(root+'/clips'); os.makedirs(root+'/sheets'); os.makedirs(root+'/previews')
anim = {'character': display, 'game': 'The Last Worldguard',
 'frame_size': [768,640], 'anchor': [384,576], 'facing': 'right',
 'note': 'Play clips on a 120fps timeline; hold impact frames 2-4 ticks. All frames transparent PNG, full character, no cut edges.',
 'clips': {}}
for name, frames in clips.items():
    d = f'{root}/clips/{name}'; os.makedirs(d); imgs = []
    for j, i in enumerate(frames):
        p = f'{frames_dir}/frames-full/frame-{i:02d}.png'
        shutil.copy(p, f'{d}/{name}_{j:02d}.png'); imgs.append(Image.open(p).convert('RGBA'))
    sheet = Image.new('RGBA', (768*len(imgs), 640), (0,0,0,0))
    for j, img in enumerate(imgs): sheet.alpha_composite(img, (768*j, 0))
    sheet.save(f'{root}/sheets/{name}.png')
    anim['clips'][name] = {'frames': len(frames), 'source_frames': frames,
        'sheet': f'sheets/{name}.png', 'loop': name in ('idle','walk','walk_back','run','charge','dizzy')}
json.dump(anim, open(root+'/animations.json','w'), indent=2)
shutil.copy(design, root+'/design.webp')
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 60)
def make_gif(seq, labels, out, dur):
    gif = []
    for j, i in enumerate(seq):
        fr = Image.open(f'{frames_dir}/frames-full/frame-{i:02d}.png').convert('RGBA').resize((1080,900), Image.LANCZOS)
        g = Image.new('RGBA', (1920,1080), (0,0,0,0))
        g.alpha_composite(fr, (int(40+760*j/max(1,len(seq)-1)), 90))
        d = ImageDraw.Draw(g)
        d.text((60,36), labels[j], font=F, fill=(24,24,24,255), stroke_width=5, stroke_fill=stroke)
        gif.append(g)
    gif[0].save(out, save_all=True, append_images=gif[1:], duration=dur, loop=0, disposal=2, transparency=0, optimize=True)
seq, labs = [], []
for name, clip in anim['clips'].items():
    seq += clip['source_frames']; labs += [name.replace('_',' ').upper()]*len(clip['source_frames'])
for out, dur in [(f'previews/{slug}-all-moves-left-to-right.gif',70),
                 (f'previews/{slug}-all-moves-left-to-right-slow.gif',280)]:
    make_gif(seq, labs, out, dur)
    shutil.copy(out, root+'/previews/'+os.path.basename(out))
for g in [f'{slug}-batch1-left-to-right.gif', f'{slug}-batch2-left-to-right.gif',
          f'{slug}-dodge.gif', f'{slug}-new-moves.gif']:
    if os.path.exists('previews/'+g):
        shutil.copy('previews/'+g, root+'/previews/'+g)
readme = f"""# Character {no} — {display.upper()} (full game asset)
The Last Worldguard. Hand-drawn frames, transparent PNG, full character in every frame, no cut edges (audited).

## Contents
- design.webp — legendary design
- clips/<move>/ — individual transparent frames per animation ({len(clips)} clips, 128 drawn frames)
- sheets/<move>.png — sprite sheet per clip (768x640 per frame)
- animations.json — clip list, frame counts, loop flags, anchor
- previews/ — all-moves left-to-right GIFs (smooth + slow), batch GIFs, dodge, new moves

## Use in game
Frame size 768x640, anchor (384,576) feet center, facing right (flip X for left).
Run the game at 120fps; advance drawn frames every 2-6 ticks by move speed,
hold impact frames longer. Idle/walk/run/charge/dizzy loop. Effect color {color}.

## Clips
""" + "\n".join(f"- {k}: {len(v)} frames" for k, v in clips.items())
open(root+'/README.md','w').write(readme)
print('clips', len(clips), 'sequence', len(seq), 'asset built', root)
