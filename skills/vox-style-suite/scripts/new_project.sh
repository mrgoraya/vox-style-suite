#!/usr/bin/env bash
# Make a ready-to-run Remotion project with the Vox kit in it.
#   bash new_project.sh <folder> [--demo] [--vertical]
#     --demo      also adds the three 15 s demos (entry: src/demo.ts)
#     --vertical  9:16 instead of 16:9
# Refuses to touch a folder that isn't empty. Needs Node 20.19+ and ffmpeg.
set -euo pipefail
[ $# -ge 1 ] || { sed -n '2,6p' "$0"; exit 1; }
DIR=$1; shift
DEMO=0; FORMAT="16:9"
for a in "$@"; do case $a in --demo) DEMO=1;; --vertical) FORMAT="9:16";; *) echo "unknown option $a"; exit 1;; esac; done
need() { command -v "$1" >/dev/null 2>&1 || { echo "MISSING: $1. $2"; exit 1; }; }
need node "Install Node 20.19 or newer from https://nodejs.org"
need ffmpeg "Install it: macOS 'brew install ffmpeg', Windows 'winget install ffmpeg', Linux 'sudo apt install ffmpeg'."
if [ -d "$DIR" ] && [ -n "$(ls -A "$DIR")" ]; then echo "STOP: $DIR is not empty. Pick a new folder."; exit 1; fi

T=$(cd "$(dirname "$0")/../templates" && pwd); S=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$DIR"; DIR=$(cd "$DIR" && pwd)
mkdir -p "$DIR"/{src/vox,src/film,public/vox/img,research,voice,map,scripts,out}
cp "$T"/project/{package.json,tsconfig.json,remotion.config.ts} "$DIR/"
cp "$T/project/gitignore" "$DIR/.gitignore"
cp "$T"/project/{index.ts,Root.tsx,Thumbnail.tsx} "$DIR/src/"
cp "$T"/{VoxKit,VoxStyles}.tsx "$DIR/src/vox/"
cp "$T/LongForm.tsx" "$T/project/ch01.tsx" "$DIR/src/film/"
cp "$T"/assets/* "$DIR/public/vox/"
cp "$S"/{stills.mjs,build_map.mjs,sync_voice.mjs} "$DIR/scripts/"
cp "$S/example.map.config.json" "$DIR/map/"
cp "$T/YOUTUBE.md" "$DIR/"
echo '[{"id":"ch01","start":0,"end":6}]' > "$DIR/src/film/chapters.json"
echo '[]' > "$DIR/src/film/words.json"
echo '[]' > "$DIR/src/film/cues.json"
cat > "$DIR/vox.config.json" <<JSON
{ "topic": "", "lengthSec": 60, "style": "mix", "theme": "classic", "format": "$FORMAT", "voice": "kokoro:am_michael", "speed": 1.0, "images": "chrome" }
JSON
if [ $DEMO = 1 ]; then
  cp "$T"/{SuezTest,WallDemo,DeskDemo,RootVox}.tsx "$T"/{words,wall.words,desk.words,suez.map}.json "$DIR/src/vox/"
  cp "$T/project/demo.ts" "$DIR/src/"
  cp "$T"/demo-assets/*.wav "$DIR/public/vox/"; cp "$T"/demo-assets/img/* "$DIR/public/vox/img/"
fi
echo "== installing packages (1-3 min)"
(cd "$DIR" && npm install --no-fund --no-audit --loglevel=error)
echo "== ready: $DIR"
echo "   preview: cd \"$DIR\" && npx remotion studio"
[ $DEMO = 1 ] && echo "   demo:    npx remotion render src/demo.ts VoxTest out/atlas.mp4   (also WallDemo, DeskDemo)"
exit 0
