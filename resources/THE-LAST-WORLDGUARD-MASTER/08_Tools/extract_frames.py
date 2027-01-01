"""Extract sprite-sheet frames: magenta key, connected components, 768x640 canvas.
Usage: extract_frames.py <frames_dir> <start_idx> <sheet1> [sheet2 ...]
Sheets are <frames_dir>/<sheet>.webp, frames go to <frames_dir>/frames-full/frame-NN.png
Prints total and cut-frame audit for frames 0..end."""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

def extract(frames_dir, name, idx):
    im = Image.open(f'{frames_dir}/{name}.webp').convert('RGB'); W, H = im.size
    arr = np.asarray(im).astype(int)
    mag = (arr[:, :, 0] > 150) & (arr[:, :, 2] > 110) & (arr[:, :, 1] < arr[:, :, 0] - 60)
    lab, n = ndimage.label(~mag)
    rgba = np.dstack([arr, np.where(mag, 0, 255)]).astype(np.uint8)
    fringe = (rgba[:, :, 3] > 0) & (rgba[:, :, 0] > 120) & (rgba[:, :, 2] > 90) & (rgba[:, :, 1] < 90)
    rgba[fringe, 0] = rgba[fringe, 1] + 40; rgba[fringe, 2] = rgba[fringe, 1] + 30
    cells = {}
    for k, sl in enumerate(ndimage.find_objects(lab), 1):
        m = lab[sl] == k
        if m.sum() < 120: continue
        ys, xs = np.where(m); cx = xs.mean() + sl[1].start; cy = ys.mean() + sl[0].start
        cells.setdefault((min(1, int(cy / (H / 2))), min(3, int(cx / (W / 4)))), []).append((k, sl))
    os.makedirs(f'{frames_dir}/frames-full', exist_ok=True)
    for r in range(2):
        for c in range(4):
            canvas = np.zeros((640, 768, 4), dtype=np.uint8)
            for k, sl in cells.get((r, c), []):
                ys, xs = np.where(lab[sl] == k); ys = ys + sl[0].start; xs = xs + sl[1].start
                tx = xs - c * W // 4 + 192; ty = ys - r * H // 2 + 64
                ok = (tx >= 0) & (tx < 768) & (ty >= 0) & (ty < 640)
                canvas[ty[ok], tx[ok]] = rgba[ys[ok], xs[ok]]
            Image.fromarray(canvas).save(f'{frames_dir}/frames-full/frame-{idx:02d}.png'); idx += 1
    return idx

if __name__ == '__main__':
    frames_dir, idx, sheets = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
    for s in sheets:
        idx = extract(frames_dir, s, idx)
    print('total frames', idx)
    cut = []
    for i in range(idx):
        p = f'{frames_dir}/frames-full/frame-{i:02d}.png'
        if not os.path.exists(p): continue
        al = np.asarray(Image.open(p).convert('RGBA'))[:, :, 3] > 10
        if al[:, :3].any() or al[:, -3:].any() or al[:3, :].any() or al[-3:, :].any():
            cut.append(i)
    print('cut frames:', cut)
