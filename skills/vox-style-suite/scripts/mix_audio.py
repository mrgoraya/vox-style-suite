"""Mix narration + SFX cues into one track with ffmpeg (no Python audio libs needed).

Usage: python3 mix_audio.py <narration.wav> <cues.json> <sfx_dir> <out.wav> [duration_s]
cues.json: [{"at": 12.3, "src": "pop", "vol": 0.25}, ...]  (src = <sfx_dir>/<src>.wav)
<narration.wav> can be "none" for a film without a voice: SFX only, and no loudness change.
Loudness: two-pass loudnorm to -14 LUFS / -1.5 dBTP (YouTube level).
"""
import json
import subprocess
import sys

narr, cues_p, sfx_dir, out = sys.argv[1:5]
dur = float(sys.argv[5]) if len(sys.argv) > 5 else None
cues = json.load(open(cues_p))

inputs = ["-i", narr] if narr != "none" else ["-f", "lavfi", "-t", str(dur or 1), "-i", "anullsrc=r=48000:cl=stereo"]
for c in cues:
    inputs += ["-i", f"{sfx_dir}/{c['src']}.wav"]
parts = ["[0:a]aresample=48000,aformat=channel_layouts=stereo[n]"]
labels = ["[n]"]
for i, c in enumerate(cues, start=1):
    ms = int(round(c["at"] * 1000))
    parts.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={c.get('vol', 0.25)},adelay={ms}|{ms}[s{i}]")
    labels.append(f"[s{i}]")
pad = f",apad=whole_dur={dur}" if dur else ""
trim = f",atrim=0:{dur}" if dur else ""
parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:dropout_transition=0{pad}{trim}[mix]")

if narr == "none":
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(parts), "-map", "[mix]", "-ar", "48000", "-c:a", "pcm_s16le", out], check=True)
    sys.exit(print("wrote", out, f"({len(cues)} cues, no voice)"))

# pass 1: measure
fc = ";".join(parts) + ";[mix]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]"
r = subprocess.run(["ffmpeg", "-hide_banner", "-y", *inputs, "-filter_complex", fc, "-map", "[o]", "-f", "null", "-"], capture_output=True, text=True)
txt = r.stderr
m = json.loads(txt[txt.rindex("{"): txt.rindex("}") + 1])
# pass 2: apply linear normalisation
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
      f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
fc2 = ";".join(parts) + f";[mix]{ln},aresample=48000[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc2, "-map", "[o]", "-c:a", "pcm_s16le", out], check=True)
print("wrote", out, f"({len(cues)} cues)")
