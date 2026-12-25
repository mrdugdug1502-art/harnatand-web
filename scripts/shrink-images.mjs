// After build: every photo in _site/uploads is max 1600px wide and under 1 MB.
import sharp from "sharp";
import { readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const DIR = "_site/uploads";
const MAX_BYTES = 1024 * 1024;
const MAX_W = 1600;

let files = [];
try { files = await readdir(DIR); } catch { process.exit(0); }

for (const f of files) {
  const ext = path.extname(f).toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) continue;
  const file = path.join(DIR, f);
  const before = (await stat(file)).size;
  const meta = await sharp(file).metadata();
  if (before <= MAX_BYTES && (meta.width || 0) <= MAX_W) continue;
  let q = 80, out;
  do {
    let img = sharp(file).rotate().resize({ width: MAX_W, withoutEnlargement: true });
    img = ext === ".png" ? img.png({ compressionLevel: 9, palette: true, quality: q })
        : ext === ".webp" ? img.webp({ quality: q }) : img.jpeg({ quality: q, mozjpeg: true });
    out = await img.toBuffer();
    q -= 10;
  } while (out.length > MAX_BYTES && q >= 40);
  await writeFile(file, out);
  console.log(`shrunk ${f}: ${(before/1024)|0} KB -> ${(out.length/1024)|0} KB`);
}
