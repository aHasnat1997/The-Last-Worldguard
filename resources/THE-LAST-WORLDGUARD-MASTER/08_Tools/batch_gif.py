"""Labeled left-to-right GIF for a frame range.
Usage: batch_gif.py <frames_dir> <start> <end_exclusive> <out> <stroke_rgb> <labels...>
Labels: one per frame, use _ for spaces."""
import sys
from PIL import Image, ImageDraw, ImageFont
frames_dir, start, end, out, stroke = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
labels = [l.replace('_', ' ') for l in sys.argv[6:]]
stroke = tuple(int(x) for x in stroke.split(',')) + (255,)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 60)
gif = []
for j, i in enumerate(range(start, end)):
    fr = Image.open(f'{frames_dir}/frames-full/frame-{i:02d}.png').convert('RGBA').resize((1080,900), Image.LANCZOS)
    g = Image.new('RGBA', (1920,1080), (0,0,0,0))
    g.alpha_composite(fr, (int(40+760*j/max(1,(end-start-1))), 90))
    d = ImageDraw.Draw(g)
    d.text((60,36), labels[j], font=F, fill=(24,24,24,255), stroke_width=5, stroke_fill=stroke)
    gif.append(g)
gif[0].save(out, save_all=True, append_images=gif[1:], duration=300, loop=0, disposal=2, transparency=0, optimize=True)
print('gif done', out)
