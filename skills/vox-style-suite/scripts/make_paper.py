"""Make the Vox-style paper textures (no downloads, pure numpy).
Usage: python3 make_paper.py <out_dir> [width height]
Writes:
  paper.png  – off-white archival paper: soft mottling, fibres, specks (full frame background)
  grain.png  – transparent film grain tile (overlay at 6-10 % opacity, jitter position each frame)
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

out = sys.argv[1]
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1920
H = int(sys.argv[3]) if len(sys.argv) > 3 else 1080
rng = np.random.default_rng(7)


def blur_noise(scale, sigma):
    n = rng.random((H // scale + 2, W // scale + 2)).astype(np.float32)
    img = Image.fromarray((n * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    img = img.filter(ImageFilter.GaussianBlur(sigma))
    return np.asarray(img).astype(np.float32) / 255.0 - 0.5


base = np.array([236, 233, 226], np.float32)  # #ECE9E2 archival off-white
mottle = blur_noise(64, 40) * 0.9 + blur_noise(16, 8) * 0.5 + blur_noise(4, 1.2) * 0.25
lum = 1 + mottle * 0.06
img = base[None, None, :] * lum[..., None]

# fibres: short faint darker strokes
fib = Image.new("L", (W, H), 0)
from PIL import ImageDraw
d = ImageDraw.Draw(fib)
for _ in range(int(W * H / 2600)):
    x, y = rng.random() * W, rng.random() * H
    a = rng.random() * np.pi
    L = 6 + rng.random() * 22
    d.line([(x, y), (x + np.cos(a) * L, y + np.sin(a) * L)], fill=int(20 + rng.random() * 30), width=1)
fib = np.asarray(fib.filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32) / 255.0
img *= (1 - fib[..., None] * 0.35)

# specks
sp = rng.random((H, W)) > 0.9993
img[sp] *= 0.6

# edge darkening (very soft vignette baked into paper)
yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
img *= (1 - np.clip(r - 0.75, 0, 1) * 0.10)[..., None]

Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(f"{out}/paper.png", optimize=True)

g = rng.normal(0, 1, (512, 512)).astype(np.float32)
alpha = np.clip(np.abs(g) * 70, 0, 255).astype(np.uint8)
val = np.where(g > 0, 255, 0).astype(np.uint8)
Image.fromarray(np.dstack([val, val, val, alpha]), "RGBA").save(f"{out}/grain.png", optimize=True)
print("paper.png + grain.png ->", out)
