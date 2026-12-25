import { createHash } from 'node:crypto';
// 에셋 목록 자동 생성 (사이트를 올릴 때마다 Cloudflare 가 실행해요)
//
// public/img/c/<캐릭터id>/sfw/   ← SFW 에셋
// public/img/c/<캐릭터id>/event/ ← 이벤트 에셋
// public/img/c/<캐릭터id>/side/  ← 주변인물 (있을 때만 탭이 생겨요)
//
// 폴더에 그림(png, jpg, webp)을 넣기만 하면 여기서:
//  1. 사진 정보(EXIF·위치·NAI 프롬프트)를 지우고
//  2. 긴 쪽 1280px 이하 webp 로 바꾸고, 작은 그림(t/)도 만들고
//  3. public/assets-data.js 목록을 새로 써요.
// 원본 png/jpg 는 사이트에 올라가지 않아요 (변환된 webp 만 올라가요).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BASE = path.join(ROOT, 'public/img/c');
const OUT = path.join(ROOT, 'public/assets-data.js');
const CATS = ['sfw', 'event', 'xmas', 'side']; // side = 주변인물
const IMG = /\.(png|jpe?g|webp|avif|gif|bmp|tiff?)$/i;
const FULL = 1280, THUMB = 420;

const natural = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' });
let made = 0, kept = 0, removed = 0;

// webp 안에 EXIF/XMP 덩어리가 있는지 봐요
function webpHasMeta(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return true;
  for (let i = 12; i + 8 <= buf.length;) {
    const id = buf.toString('ascii', i, i + 4), sz = buf.readUInt32LE(i + 4);
    if (id === 'EXIF' || id === 'XMP ') return true;
    i += 8 + sz + (sz & 1);
  }
  return false;
}

async function handle(dir, file, taken) {
  const src = path.join(dir, file);
  const name = path.parse(file).name.replace(/[\\/:*?"<>|#%]/g, '_');
  let out = name + '.webp';
  const isWebp = /\.webp$/i.test(file);
  if (!isWebp) { let k = 2; while (taken.has(out.toLowerCase())) out = `${name}-${k++}.webp`; }
  taken.add(out.toLowerCase());
  const full = path.join(dir, out), thumb = path.join(dir, 't', out);
  const buf = fs.readFileSync(src);
  if (isWebp && fs.existsSync(thumb) && !webpHasMeta(buf)) {
    const m = await sharp(buf).metadata();
    if (Math.max(m.width, m.height) <= FULL) { kept++; return [out, m.width, m.height]; }
  }
  // 새로 그려서 저장 → 메타데이터는 따라오지 않아요
  const img = sharp(buf, { animated: false }).rotate();
  const big = await img.clone().resize({ width: FULL, height: FULL, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80, effort: 4 }).toBuffer({ resolveWithObject: true });
  fs.writeFileSync(full, big.data);
  fs.mkdirSync(path.join(dir, 't'), { recursive: true });
  await sharp(big.data).resize({ width: THUMB, height: THUMB, fit: 'inside', withoutEnlargement: true }).webp({ quality: 72, effort: 4 }).toFile(thumb);
  if (!isWebp) { fs.unlinkSync(src); removed++; }
  made++;
  return [out, big.info.width, big.info.height];
}

// public/img 바로 아래 그림(액자용 등)도 webp 로 바꾸고 메타데이터를 지워요. 'img/이름.png' 로 적어도 화면에서 .webp 로 바꿔 읽어요
{
  const dir = path.join(ROOT, 'public/img');
  const IMG_ROOT = /\.(png|jpe?g|webp)$/i;
  if (fs.existsSync(dir)) for (const file of fs.readdirSync(dir).sort()) {
    const src = path.join(dir, file);
    if (!IMG_ROOT.test(file) || !fs.statSync(src).isFile()) continue;
    const buf = fs.readFileSync(src), isWebp = /\.webp$/i.test(file);
    if (isWebp && !webpHasMeta(buf)) { const m = await sharp(buf).metadata(); if (Math.max(m.width, m.height) <= 1600) continue; }
    const out = path.join(dir, path.parse(file).name + '.webp');
    if (!isWebp && fs.existsSync(out)) { console.warn('[build-assets] 같은 이름의 webp 가 이미 있어서 건너뜀:', file); continue; }
    const o = await sharp(buf, { animated: false }).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82, effort: 4 }).toBuffer();
    fs.writeFileSync(out, o);
    if (!isWebp) { fs.unlinkSync(src); removed++; }
    made++;
  }
}

const data = {};
for (const id of fs.existsSync(BASE) ? fs.readdirSync(BASE).sort() : []) {
  const cdir = path.join(BASE, id);
  if (!fs.statSync(cdir).isDirectory()) continue;
  const entry = {};
  for (const cat of CATS) {
    const dir = path.join(cdir, cat);
    entry[cat] = [];
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter(f => IMG.test(f) && fs.statSync(path.join(dir, f)).isFile());
    // webp 를 먼저 두어서 같은 이름의 png 가 들어와도 덮어쓰지 않게 해요
    files.sort((a, b) => (/\.webp$/i.test(b) - /\.webp$/i.test(a)) || natural.compare(a, b));
    const taken = new Set(), items = [];
    for (const f of files) {
      try {
        const [out, w, h] = await handle(dir, f, taken);
        items.push([out, path.parse(out).name, w, h]);
      } catch (e) { console.warn(`[건너뜀] ${id}/${cat}/${f}: ${e.message}`); }
    }
    // 원본이 없어진 작은 그림 정리
    const tdir = path.join(dir, 't');
    if (fs.existsSync(tdir)) for (const t of fs.readdirSync(tdir)) if (!items.some(x => x[0] === t)) fs.unlinkSync(path.join(tdir, t));
    items.sort((a, b) => natural.compare(a[0], b[0]));
    entry[cat] = items;
  }
  data[id] = entry;
}
fs.writeFileSync(OUT, '// 자동 생성 파일이에요 (tools/build-assets.mjs). 직접 고치지 않아도 돼요.\nwindow.ASSETS = ' + JSON.stringify(data) + ';\n');
console.log(`에셋 목록: 캐릭터 ${Object.keys(data).length}명 · 새로 변환 ${made}장 · 그대로 ${kept}장 · 원본 정리 ${removed}장`);

// ----- 링크용 그림 보관함: public/u/<폴더>/<그림> -----
// 크랙 소개글처럼 그림 주소가 필요할 때 쓰는 곳이에요.
// 형식(png·jpg·webp·gif)과 크기는 그대로 두고, 사진 정보(NAI 프롬프트·EXIF·위치)만 지워요.
// 목록은 public/u/list.js 에 써요 → https://사이트주소/u/ 에서 링크를 복사할 수 있어요.
{
  const UDIR = path.join(ROOT, 'public/u'), list = [];
  let cleaned = 0;
  const walk = async (dir, rel) => {
    for (const f of fs.readdirSync(dir).sort((a, b) => a.localeCompare(b, 'ko'))) {
      const p = path.join(dir, f), r = rel ? rel + '/' + f : f;
      if (f.startsWith('.')) continue;
      if (fs.statSync(p).isDirectory()) { await walk(p, r); continue; }
      const ext = path.extname(f).toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)) continue;
      try {
        let buf = fs.readFileSync(p);
        if (ext !== '.gif') {
          // 같은 형식으로 다시 저장하면 사진 정보가 빠져요 (sharp 는 기본으로 메타데이터를 안 남겨요)
          let img = sharp(buf).rotate();
          img = ext === '.png' ? img.png({ compressionLevel: 9, adaptiveFiltering: true })
            : ext === '.webp' ? img.webp({ quality: 92, effort: 4 })
            : img.jpeg({ quality: 93, mozjpeg: true });
          buf = await img.toBuffer(); fs.writeFileSync(p, buf); cleaned++;
        }
        const m = await sharp(buf, { animated: ext === '.gif' }).metadata();
        // 그림이 바뀌면 주소 끝 ?v= 가 바뀌어서 브라우저·크랙이 예전 그림을 다시 쓰지 않아요
        const v = createHash('sha1').update(buf).digest('hex').slice(0, 8);
        list.push([r, m.width, m.pageHeight || m.height, buf.length, v]);
      } catch (e) { console.warn('[build-assets] 링크 보관함: 읽을 수 없는 그림이라 건너뜀:', r); }
    }
  };
  if (fs.existsSync(UDIR)) await walk(UDIR, '');
  if (fs.existsSync(UDIR)) fs.writeFileSync(path.join(UDIR, 'list.js'), '// 자동 생성 파일이에요 (tools/build-assets.mjs).\nwindow.ULIST = ' + JSON.stringify(list) + ';\n');
  console.log(`링크 보관함: 그림 ${list.length}장 · 사진 정보 지움 ${cleaned}장`);
}
