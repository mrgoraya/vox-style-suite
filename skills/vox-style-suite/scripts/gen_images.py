"""Generate every image in prompts.md with the Gemini API (Nano Banana), no browser needed.

Usage:
  python3 gen_images.py <prompts.md> <img_dir> [--model NAME] [--only file.png] [--force] [--dry-run]
  python3 gen_images.py --list-models

API key (never paste it into chat or commit it), first one found wins:
  1. env GEMINI_API_KEY   (or GOOGLE_API_KEY)
  2. a .env file next to prompts.md, or in the current folder:  GEMINI_API_KEY=...
Get a key at https://aistudio.google.com/apikey. Image generation through the API is usually
billed per image: check AI Studio pricing before a big batch.

Model: --model, else env VOX_IMAGE_MODEL, else the default below. Run --list-models to see the
image models your key can use (names containing "image").

prompts.md blocks (written by the skill):
  ### ch02_tank.png   (any note)
  Type: CUTOUT · Aspect: 1:1
  Prompt:
  Generate an image: ...
Existing files are skipped unless --force. After generating, run check_images.py to make the
cut-outs and check aspects. Only needs the Python standard library (+ Pillow to convert to PNG).
"""
import base64
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

DEFAULT_MODEL = "gemini-2.5-flash-image"
API = "https://generativelanguage.googleapis.com/v1beta"
ASPECTS = {"1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9"}

args = sys.argv[1:]
flag = lambda f: f in args
def opt(name, default=None):
    if name in args:
        i = args.index(name)
        return args[i + 1] if i + 1 < len(args) else default
    return default
positional = [a for i, a in enumerate(args) if not a.startswith("--") and (i == 0 or args[i - 1] not in ("--model", "--only"))]


def find_key(base: Path):
    k = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if k:
        return k.strip()
    for env in (base / ".env", Path.cwd() / ".env"):
        if env.exists():
            for line in env.read_text().splitlines():
                m = re.match(r"\s*(?:export\s+)?(GEMINI_API_KEY|GOOGLE_API_KEY)\s*=\s*['\"]?([^'\"\s]+)", line)
                if m:
                    return m.group(2)
    return None


def call(url, key, body=None, timeout=180):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"x-goog-api-key": key, "Content-Type": "application/json"},
                                 method="POST" if body is not None else "GET")
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read())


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


def save_image(data: bytes, mime: str, dst: Path):
    try:
        from io import BytesIO
        from PIL import Image
        Image.open(BytesIO(data)).convert("RGB").save(dst)
    except ImportError:  # no Pillow: keep the original bytes, check_images.py converts later
        ext = ".jpg" if "jpeg" in mime else ".png"
        dst.with_suffix(ext).write_bytes(data)


def generate(item, key, model, dst):
    body = {"contents": [{"parts": [{"text": item["prompt"]}]}], "generationConfig": {"responseModalities": ["IMAGE"]}}
    if item["aspect"] in ASPECTS:
        body["generationConfig"]["imageConfig"] = {"aspectRatio": item["aspect"]}
    url = f"{API}/models/{model}:generateContent"
    for attempt in range(5):
        try:
            res = call(url, key, body)
            parts = [p for c in res.get("candidates", []) for p in c.get("content", {}).get("parts", [])]
            img = next((p.get("inlineData") or p.get("inline_data") for p in parts if p.get("inlineData") or p.get("inline_data")), None)
            if not img:
                why = " ".join(p.get("text", "") for p in parts)[:200] or json.dumps(res.get("promptFeedback", res))[:200]
                return f"NO IMAGE ({why})"
            save_image(base64.b64decode(img["data"]), img.get("mimeType", img.get("mime_type", "image/png")), dst)
            return "OK"
        except urllib.error.HTTPError as e:
            raw = e.read().decode(errors="ignore")
            try:
                msg = json.loads(raw)["error"]["message"]
            except Exception:
                msg = raw[:300]
            if e.code == 429 and "limit: 0" in raw:
                return ("NO QUOTA: this key is on the free tier, which allows 0 image generations. "
                        "Turn on billing for the key's project in AI Studio (aistudio.google.com > Billing), "
                        "or make the images for free in the Gemini app.")
            if e.code in (429, 500, 502, 503, 504) and attempt < 4:
                wait = 10 * (attempt + 1)
                print(f"   {e.code}, retrying in {wait}s")
                time.sleep(wait)
                continue
            if e.code == 400 and "imageConfig" in body["generationConfig"] and "aspect" in msg.lower():
                body["generationConfig"].pop("imageConfig")  # older model without aspect support: aspect stays in the prompt text
                continue
            return f"HTTP {e.code}: {msg}"
        except urllib.error.URLError as e:
            if attempt < 4:
                time.sleep(5)
                continue
            return f"NETWORK: {e.reason}"
    return "FAILED after retries"


def main():
    if flag("--list-models"):
        key = find_key(Path.cwd())
        if not key:
            sys.exit("No API key: set GEMINI_API_KEY (see the top of this file).")
        res = call(f"{API}/models?pageSize=1000", key)
        names = [m["name"].split("/")[-1] for m in res.get("models", []) if "image" in m["name"]]
        print("Image models for this key:\n  " + "\n  ".join(names or ["(none — check the key / billing)"]))
        return
    if len(positional) < 2:
        sys.exit(__doc__)
    prompts_p, img_dir = Path(positional[0]), Path(positional[1])
    img_dir.mkdir(parents=True, exist_ok=True)
    items = parse_prompts(prompts_p.read_text())
    only = opt("--only")
    if only:
        items = [i for i in items if i["name"] == only]
    model = opt("--model") or os.environ.get("VOX_IMAGE_MODEL") or DEFAULT_MODEL
    todo = [i for i in items if flag("--force") or not (img_dir / i["name"]).exists()]
    print(f"{len(items)} prompts, {len(todo)} to generate, model {model}")
    if flag("--dry-run"):
        for i in todo:
            print(f"- {i['name']}  [{i['type'] or '?'} {i['aspect'] or '?'}]  {i['prompt'][:90]}…")
        return
    key = find_key(prompts_p.parent)
    if not key:
        sys.exit("No API key: set GEMINI_API_KEY in your shell or a .env file (see the top of this file).")
    fails = 0
    for n, i in enumerate(todo, 1):
        print(f"[{n}/{len(todo)}] {i['name']} …", flush=True)
        r = generate(i, key, model, img_dir / i["name"])
        print(f"   {r}")
        fails += r != "OK"
        if r.startswith("NO QUOTA"):
            break
        time.sleep(1.5)
    print(f"\nDone: {len(todo) - fails} ok, {fails} failed. Next: python3 check_images.py {prompts_p} {img_dir}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
