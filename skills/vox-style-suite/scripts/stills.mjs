// Contact sheets: a still every N seconds, tiled with timestamps, to check for overlaps before rendering.
//   node scripts/stills.mjs <entry.ts> <Composition> [--step 2] [--from 0] [--to end] [--scale 0.5] [--at 1.2,4.5] [--out out/check]
// Writes <out>/<Composition>/t0001.50.jpg ... and sheet_01.jpg ... (9 stills each; 3x3, or 5x2 for vertical video).
// Sheets need Pillow: ~/.cache/vox-style-suite/venv/bin/python, or any python3 that has it.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [entry, id, ...rest] = process.argv.slice(2);
if (!entry || !id) { console.error("usage: node scripts/stills.mjs <entry.ts> <Composition> [--step 2] [--at 1.2,4.5]"); process.exit(1); }
const opt = (k, d) => { const i = rest.indexOf(`--${k}`); return i < 0 ? d : rest[i + 1]; };
const serveUrl = await bundle({ entryPoint: path.resolve(entry) });
const browser = await openBrowser("chrome"); // one browser for every still: much faster
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser });
const dur = composition.durationInFrames / composition.fps;
const step = Number(opt("step", 2)), scale = Number(opt("scale", 0.5));
const dir = path.join(opt("out", "out/check"), id);
fs.rmSync(dir, { recursive: true, force: true }); // only this tool's own check images
fs.mkdirSync(dir, { recursive: true });
const times = [];
if (opt("at")) times.push(...opt("at").split(",").map(Number));
else for (let t = Number(opt("from", Math.min(0.5, step / 2))); t < Math.min(Number(opt("to", 1e9)), dur); t += step) times.push(t);
for (const t of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(t * composition.fps));
  await renderStill({ composition, serveUrl, puppeteerInstance: browser, frame, output: path.join(dir, `t${t.toFixed(2).padStart(7, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 75, scale });
}
await browser.close({ silent: true });
const py = `
import glob, os, sys
from PIL import Image, ImageDraw
d = sys.argv[1]; fs = sorted(glob.glob(d + "/t*.jpg")); w, h = Image.open(fs[0]).size
cols, rows = (3, 3) if w >= h else (5, 2)
tw = 1920 // cols; th = round(tw * h / w)
for k in range(0, len(fs), cols * rows):
    s = Image.new("RGB", (cols * tw, rows * th), "white"); g = ImageDraw.Draw(s)
    for i, f in enumerate(fs[k:k + cols * rows]):
        x, y = (i % cols) * tw, (i // cols) * th
        s.paste(Image.open(f).resize((tw - 4, th - 4)), (x, y)); g.rectangle([x, y, x + 58, y + 16], fill="black"); g.text((x + 4, y + 3), os.path.basename(f)[1:-4], fill="white")
    s.save(f"{d}/sheet_{k // (cols * rows) + 1:02d}.jpg", quality=82)
print(len(fs), "stills ->", d)
`;
const venv = path.join(process.env.VOX_CACHE ?? path.join(os.homedir(), ".cache/vox-style-suite"), "venv/bin/python");
const r = spawnSync(fs.existsSync(venv) ? venv : "python3", ["-c", py, dir], { stdio: "inherit" });
if (r.status !== 0) console.log(`Stills are in ${dir}; no sheets (Pillow missing: run setup_voice.sh --basic).`);
process.exit(0);
