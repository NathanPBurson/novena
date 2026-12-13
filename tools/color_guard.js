// Flags grayscale and sepia chapter collages so a nightly run will not treat them as finished art.
// Samples the interior of the picture (away from the gold frame, torn-paper corners, and the caption bar)
// and requires real pigment: saturated red, blue, or green, not a brown wash over a print.
// Uses ffmpeg when it is on PATH, otherwise Python with Pillow. If neither can read the file, the
// picture is not accepted.
const { execFileSync } = require("child_process");
const fs = require("fs");
const cache = new Map();

function sample(file) {
  try {
    return execFileSync("ffmpeg", [
      "-v", "error", "-i", file,
      "-vf", "crop=iw*7/10:ih*6/10:iw*3/20:ih/10,scale=48:28",
      "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"
    ], { maxBuffer: 2e6 });
  } catch (e) { /* try Pillow */ }
  const py = [
    "import sys",
    "from PIL import Image",
    "im=Image.open(sys.argv[1]).convert('RGB')",
    "w,h=im.size",
    "im=im.crop((int(w*.15),int(h*.10),int(w*.85),int(h*.70))).resize((48,28))",
    "sys.stdout.buffer.write(im.tobytes())"
  ].join("\n");
  return execFileSync("python3", ["-c", py, file], { maxBuffer: 2e6 });
}

function classify(file) {
  const st = fs.statSync(file);
  const key = file + ":" + st.mtimeMs + ":" + st.size;
  if (cache.has(key)) return cache.get(key);
  let buf;
  try { buf = sample(file); } catch (e) {
    const bad = { ok: false, kind: "unreadable", mean: 0, variety: 0 };
    cache.set(key, bad);
    return bad;
  }
  const n = Math.floor(buf.length / 3);
  let mean = 0, pure = 0, chromaN = 0;
  const hues = [];
  for (let i = 0; i < n; i++) {
    const r = buf[i * 3], g = buf[i * 3 + 1], b = buf[i * 3 + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const sat = mx < 1 ? 0 : (mx - mn) / mx;
    mean += sat;
    if ((r > g + 28 && r > b + 28) || (b > r + 12 && b > g + 8) || (g > r + 12 && g > b + 8)) pure++;
    if (sat > 0.08) {
      chromaN++;
      const rr = r / 255, gg = g / 255, bb = b / 255, d = mx / 255 - mn / 255;
      let h = 0;
      if (d > 1e-6) {
        if (mx === r) h = ((gg - bb) / d) % 6;
        else if (mx === g) h = (bb - rr) / d + 2;
        else h = (rr - gg) / d + 4;
        h = (h * 60 + 360) % 360;
      }
      hues.push(h * Math.PI / 180);
    }
  }
  mean = n ? mean / n : 0;
  const variety = n ? pure / n : 0;
  let hue = 0, hstd = 180;
  if (hues.length) {
    const s = hues.reduce((a, x) => a + Math.sin(x), 0) / hues.length;
    const c = hues.reduce((a, x) => a + Math.cos(x), 0) / hues.length;
    const R = Math.max(Math.hypot(s, c), 1e-9);
    hstd = Math.sqrt(Math.max(0, -Math.log(R * R))) * 180 / Math.PI;
    hue = (Math.atan2(s, c) * 180 / Math.PI + 360) % 360;
  }
  const brown = hue >= 15 && hue <= 55;
  let kind = "color";
  if (mean < 0.06 && variety < 0.02) kind = "grayscale";
  else if (variety < 0.05 && brown && hstd < 14) kind = "sepia";
  else if (mean >= 0.12 && variety >= 0.06) kind = "color";
  // A warm oil painting can sit mostly in flesh tones and still show a real spread of hues (sky, robe, ground).
  else if (mean >= 0.22 && hstd >= 20 && variety >= 0.03) kind = "color";
  else kind = "sepia";
  const out = { ok: kind === "color", kind, mean: +mean.toFixed(3), variety: +variety.toFixed(3), hue: +hue.toFixed(1), hstd: +hstd.toFixed(1) };
  cache.set(key, out);
  return out;
}

function isFullColor(file) { return classify(file); }

if (require.main === module) {
  const files = process.argv.slice(2);
  let bad = 0;
  for (const f of files) {
    const r = classify(f);
    console.log((r.ok ? "FULL_COLOR" : r.kind.toUpperCase()) + "\t" + f + "\t" + JSON.stringify(r));
    if (!r.ok) bad++;
  }
  process.exit(bad ? 1 : 0);
}

module.exports = { classify, isFullColor };
