#!/usr/bin/env python3
"""Optical-flow inbetweening between painted keyframes -> 60fps frames.
Warps both keyframes to the intermediate position (DIS flow) instead of
crossfading, so fighters move instead of ghosting over each other.
Run with the venv python that has opencv.
"""
import os
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..")
W, H = 640, 360
SEQ = [
    ('previews/orun-kankal-anchor.webp', 0.50), ('keyframes/01a-crouch.webp', 0.20),
    ('keyframes/01b-dash.webp', 0.20), ('keyframes/02-clash.webp', 0.42),
    ('keyframes/02a-separate.webp', 0.22), ('keyframes/02b-recoil.webp', 0.30),
    ('keyframes/03-slash.webp', 0.45), ('keyframes/03a-launchcrouch.webp', 0.24),
    ('keyframes/03b-launcher.webp', 0.28), ('keyframes/04-juggle.webp', 0.50),
    ('keyframes/04a-fall.webp', 0.26), ('keyframes/05-slam.webp', 0.80),
    ('keyframes/05b-getup.webp', 0.50), ('previews/orun-kankal-anchor.webp', 0.50),
]

def load(p):
    im = Image.open(os.path.join(ROOT, p)).convert('RGB')
    w, h = im.size; tw = int(h * 16 / 9)
    if tw < w: im = im.crop(((w - tw) // 2, 0, (w + tw) // 2, h))
    return np.asarray(im.resize((W, H), Image.LANCZOS)).astype(np.float32)

def main():
    keys = [load(p) for p, _ in SEQ]
    dis = cv2.DISOpticalFlow.create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    dis.setUseSpatialPropagation(True)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    frames = []
    for (a, b, (_, dur)) in zip(keys, keys[1:], SEQ):
        n = max(2, round(dur * 60))
        ga = cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2GRAY)
        gb = cv2.cvtColor(b.astype(np.uint8), cv2.COLOR_RGB2GRAY)
        flow_ab = dis.calc(ga, gb, None)
        flow_ba = dis.calc(gb, ga, None)
        for i in range(n):
            u = i / n
            # ease: fast start on attacks, settle on holds
            ue = u * u * (3 - 2 * u)
            map_a = np.stack([xx - flow_ab[:, :, 0] * ue,
                              yy - flow_ab[:, :, 1] * ue], axis=2)
            map_b = np.stack([xx - flow_ba[:, :, 0] * (1 - ue),
                              yy - flow_ba[:, :, 1] * (1 - ue)], axis=2)
            wa = cv2.remap(a, map_a, None, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            wb = cv2.remap(b, map_b, None, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            frame = wa * (1 - ue) + wb * ue
            frames.append(Image.fromarray(np.clip(frame, 0, 255).astype(np.uint8)))
        print('segment done, frames so far', len(frames))
    outdir = '/tmp/worldguard/flowframes'
    os.makedirs(outdir, exist_ok=True)
    for i, f in enumerate(frames):
        f.save(os.path.join(outdir, f'{i:04d}.png'))
    print('total frames', len(frames))

if __name__ == '__main__':
    main()
