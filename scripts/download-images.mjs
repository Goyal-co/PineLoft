import fs from 'fs';
import path from 'path';

const root = process.cwd();
const srcDir = path.join(root, 'src');
const outDir = path.join(root, 'public', 'images');
fs.mkdirSync(outDir, { recursive: true });

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(tsx|ts|jsx|js)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const urlRe = /https:\/\/slelguoygbfzlpylpxfs\.supabase\.co\/storage\/v1\/(?:render\/image|object)\/public\/[^\s"'`]+/g;
const files = walk(srcDir);
const urls = new Set();
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.match(urlRe) || []) {
    if (match.includes('/scripts/')) continue;
    urls.add(match);
  }
}

function toObjectUrl(url) {
  const clean = url.split('?')[0];
  return clean.replace('/storage/v1/render/image/public/', '/storage/v1/object/public/');
}

const map = new Map();
let i = 0;
for (const original of urls) {
  const objectUrl = toObjectUrl(original);
  const pathname = new URL(objectUrl).pathname;
  const base = decodeURIComponent(pathname.split('/').pop());
  const safe = base.replace(/[^a-zA-Z0-9._-]/g, '-');
  let filename = safe;
  while ([...map.values()].includes(`/images/${filename}`)) {
    i += 1;
    filename = `${i}-${safe}`;
  }
  map.set(original, { objectUrl, publicPath: `/images/${filename}`, filename });
}

let ok = 0;
let fail = 0;
for (const [original, info] of map) {
  const dest = path.join(outDir, info.filename);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
    console.log('skip', info.filename);
    ok += 1;
    continue;
  }
  try {
    const res = await fetch(info.objectUrl, { headers: { 'User-Agent': 'ThePineLoft/1.0' } });
    if (!res.ok) throw new Error(String(res.status));
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 100) throw new Error('too small');
    fs.writeFileSync(dest, buf);
    console.log('saved', info.filename, buf.length);
    ok += 1;
  } catch (error) {
    console.error('FAIL', info.filename, error.message);
    fail += 1;
  }
}

const manifest = {};
for (const [original, info] of map) manifest[original] = info.publicPath;
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

for (const file of files) {
  let text = fs.readFileSync(file, 'utf8');
  let changed = false;
  for (const [original, info] of map) {
    if (text.includes(original)) {
      text = text.split(original).join(info.publicPath);
      changed = true;
    }
  }
  if (changed) fs.writeFileSync(file, text);
}

console.log(`done ok=${ok} fail=${fail} unique=${map.size}`);
