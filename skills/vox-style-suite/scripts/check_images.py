"""Check Nano Banana images against prompts.md and make sticker cut-outs.

Usage: python3 check_images.py <prompts.md> <img_dir>

prompts.md blocks look like:
    ### ch02_tank.png   (any note)
    Type: CUTOUT · Aspect: 1:1
For each block: reports MISSING / OK / WRONG ASPECT. Also accepts .jpg/.jpeg/.webp
with the same stem and converts it to .png. For Type CUTOUT it writes <stem>_cut.png,
removing the flat white background connected to the image edges (so whites inside
the object survive), with a soft 1 px edge.
Exit code 1 if anything is missing.
"""
import re
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

prompts, img_dir = Path(sys.argv[1]), Path(sys.argv[2])
def parse_prompts(text):
    """Blocks start with '### name.png'. Type/aspect come from 'Type: X · Aspect: a:b' lines or
    from the header, e.g. '### tank.png  (CUTOUT 1:1)'. Prompt = text after 'Prompt:' (or the
    block body), up to the first blank line."""
    out = []
    for block in re.split(r"^###\s+", text, flags=re.M)[1:]:
        head, _, body = block.partition("\n")
        name = (head.split() or [""])[0]
        if not name.lower().endswith(".png"):
            continue
        typ = re.search(r"Type:\s*(\w+)", body) or re.search(r"\b(CUTOUT|PLATE|FULL|ENGRAVING)\b", head, re.I)
        aspect = re.search(r"Aspect:\s*([\d.]+:[\d.]+)", body) or re.search(r"\b(\d+(?:\.\d+)?:\d+(?:\.\d+)?)\b", head)
        txt = "\n".join(l for l in body.splitlines() if not re.match(r"\s*(Type:|```)", l))
        m = re.search(r"Prompt:\s*(.*)", txt, re.S)
        prompt = re.split(r"\n\s*\n", (m.group(1) if m else txt).strip())[0]
        out.append({"name": name, "type": (typ.group(1) if typ else "").upper(),
                    "aspect": aspect.group(1) if aspect else "", "prompt": " ".join(prompt.split())})
    return out


blocks = [(b["name"], b["type"], b["aspect"]) for b in parse_prompts(prompts.read_text())]


def cutout(src: Path, dst: Path, tol=24):
    im = Image.open(src).convert("RGB")
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    white = (np.abs(a - 255).max(axis=2) <= tol)
    bg = np.zeros((h, w), bool)
    q = deque([(y, x) for x in range(w) for y in (0, h - 1)] + [(y, x) for y in range(h) for x in (0, w - 1)])
    while q:
        y, x = q.popleft()
        if 0 <= y < h and 0 <= x < w and not bg[y, x] and white[y, x]:
            bg[y, x] = True
            q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert("RGBA")
    out.putalpha(alpha)
    bbox = alpha.getbbox()
    out.crop(bbox).save(dst)


missing = 0
for name, typ, aspect in blocks:
    p = img_dir / name
    if not p.exists():
        alt = next((img_dir / (Path(name).stem + e) for e in (".jpg", ".jpeg", ".webp", ".PNG") if (img_dir / (Path(name).stem + e)).exists()), None)
        if alt:
            Image.open(alt).convert("RGB").save(p)
    if not p.exists():
        print(f"MISSING  {name}")
        missing += 1
        continue
    w, h = Image.open(p).size
    note = ""
    if aspect:
        aw, ah = map(float, aspect.split(":"))
        if abs((w / h) - (aw / ah)) > 0.08:
            note = f"  (WRONG ASPECT {w}x{h}, wanted {aspect})"
    if (typ or "").upper() == "CUTOUT":
        cutout(p, img_dir / f"{Path(name).stem}_cut.png")
        note += "  -> _cut.png"
    print(f"OK       {name} {w}x{h}{note}")
print(f"\n{len(blocks) - missing}/{len(blocks)} images ready")
sys.exit(1 if missing else 0)
