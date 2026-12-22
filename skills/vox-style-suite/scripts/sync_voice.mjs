// Bring the finished voice into the film. Run inside the project after narrate.py and align.py (every time they change).
//   node scripts/sync_voice.mjs
// newest voice/narration_vXX.wav -> public/vox/narration.wav; voice/chapters.json + words.json -> src/film/
import fs from "node:fs";
const takes = fs.readdirSync("voice").filter((f) => /^narration_v\d+\.wav$/.test(f)).sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));
if (!takes.length) throw new Error("no voice/narration_vXX.wav yet: run narrate.py (or save your recording there)");
if (!fs.existsSync("voice/words.json")) throw new Error("no voice/words.json yet: run align.py voice");
const words = JSON.parse(fs.readFileSync("voice/words.json", "utf8"));
const chapters = fs.existsSync("voice/chapters.json")
  ? JSON.parse(fs.readFileSync("voice/chapters.json", "utf8"))
  : [{ id: "ch01", start: 0, end: +(words.at(-1).e + 0.5).toFixed(3) }]; // one long recording: a single chapter
const wav = `voice/${takes.at(-1)}`;
if (fs.statSync("voice/words.json").mtimeMs < fs.statSync(wav).mtimeMs) console.warn("WARNING: words.json is older than the narration. Run align.py again.");
fs.copyFileSync(wav, "public/vox/narration.wav");
fs.writeFileSync("src/film/words.json", JSON.stringify(words));
fs.writeFileSync("src/film/chapters.json", JSON.stringify(chapters, null, 1));
console.log(`${wav}: ${chapters.length} chapter(s), ${words.length} words, ${chapters.at(-1).end}s -> film`);
