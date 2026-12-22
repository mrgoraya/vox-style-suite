#!/usr/bin/env bash
# Render the film: every chapter muted, joined, then narration + SFX mixed to -14 LUFS.
# Works for any length (a Short is one chapter). One long render tends to crash Chrome; chapters
# also let you redo only what changed.
#   bash render_long.sh <project> [--scale 0.5] [--only ch03] [--force] [--entry src/index.ts]
#     --scale 0.5  low-res draft (540p); --scale 2 = 4K. Each scale keeps its own chapter files.
#     --only chNN  re-render that chapter, reuse the others, and join again
#     --force      re-render every chapter
# Reads src/film/chapters.json, src/film/cues.json and public/vox/ (see sync_voice.mjs).
# Writes out/film_vXX.mp4 (drafts: out/draft_vXX.mp4). Old versions are never overwritten.
set -euo pipefail
P=$(cd "$1" && pwd); shift
ONLY=""; SCALE=1; FORCE=0; ENTRY=src/index.ts
while [ $# -gt 0 ]; do case $1 in --only) ONLY=$2; shift 2;; --scale) SCALE=$2; shift 2;; --entry) ENTRY=$2; shift 2;; --force) FORCE=1; shift;; *) echo "unknown option $1"; exit 1;; esac; done
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$P"
NARR=public/vox/narration.wav
if [ ! -f $NARR ]; then
  if grep -q '"voice": *"none"' vox.config.json; then NARR=none
  else echo "No $NARR: run node scripts/sync_voice.mjs first (or set \"voice\": \"none\" in vox.config.json)"; exit 1; fi
fi
CH="out/chapters_x$SCALE"; mkdir -p "$CH"
# id + exact frame count: a chapter runs until the next one starts, so the pauses between chapters stay in the picture
LIST=$(node -e 'const c=JSON.parse(require("fs").readFileSync("src/film/chapters.json"));const f=s=>Math.round(s*30);c.forEach((x,i)=>console.log(x.id, f(i+1<c.length?c[i+1].start:x.end)-f(x.start)))')
if [ -n "$ONLY" ] && ! grep -q "^$ONLY " <<<"$LIST"; then echo "No chapter $ONLY in src/film/chapters.json"; exit 1; fi
echo "== bundling"; npx remotion bundle "$ENTRY" --out-dir "out/.bundle" --log=error >/dev/null
: > "$CH/list.txt"
while read -r ID FRAMES <&3; do
  OUT="$CH/$ID.mp4"; HAVE=0
  [ -f "$OUT" ] && HAVE=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$OUT" || echo 0)
  if [ "$HAVE" != "$FRAMES" ] || [ $FORCE = 1 ] || [ "$ID" = "$ONLY" ]; then
    echo "== rendering $ID ($FRAMES frames)"
    npx remotion render "out/.bundle" "$ID" "$OUT" --muted --codec=h264 --crf=16 --concurrency=4 --scale="$SCALE" --overwrite --log=error </dev/null
  else echo "== $ID already rendered (after a code change use --only $ID or --force)"; fi
  echo "file '$ID.mp4'" >> "$CH/list.txt"
done 3<<<"$LIST"
echo "== joining"
ffmpeg -v error -y -f concat -safe 0 -i "$CH/list.txt" -c copy "$CH/picture.mp4"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$CH/picture.mp4")
echo "== mixing audio ($DUR s)"
python3 "$HERE/mix_audio.py" $NARR src/film/cues.json public/vox "$CH/audio.wav" "$DUR"
NAME=film; [ "$SCALE" = 1 ] || NAME="draft_x$SCALE"
V=1; while [ -e "out/${NAME}_v$(printf %02d $V).mp4" ]; do V=$((V+1)); done
FINAL="out/${NAME}_v$(printf %02d $V).mp4"
ffmpeg -v error -i "$CH/picture.mp4" -i "$CH/audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "$FINAL"
echo "== done: $P/$FINAL"
