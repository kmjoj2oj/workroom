// 므엉의 작업실: static site (public/) + ASK board API on D1
const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

async function hashPw(pw, saltB64) {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return { salt: b64(salt), hash: b64(bits) };
}
function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
function adminState(request, env) {
  let given = request.headers.get('x-admin-password');
  if (!given) return 'none';
  try { given = decodeURIComponent(given); } catch (e) {}
  const want = String(env.ADMIN_PASSWORD || '').trim();
  if (!want) return 'unset';
  return same(given.trim(), want) ? 'ok' : 'bad';
}

let ready = false;
async function ensureTable(env) {
  if (ready) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS asks (id TEXT PRIMARY KEY, nick TEXT, title TEXT, body TEXT, private INTEGER DEFAULT 0, salt TEXT, pw_hash TEXT, created_at INTEGER)').run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS asks_created ON asks (created_at)').run();
  for (const c of ['reply TEXT', 'reply_at INTEGER', 'edited_at INTEGER', 'notify_email TEXT', 'mailed_at INTEGER']) {
    try { await env.DB.prepare('ALTER TABLE asks ADD COLUMN ' + c).run(); } catch (e) { /* already there */ }
  }
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS ask_images (id TEXT PRIMARY KEY, ask_id TEXT, kind TEXT, mime TEXT, data TEXT, w INTEGER, h INTEGER, created_at INTEGER)').run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS ask_images_ask ON ask_images (ask_id)').run();
  ready = true;
}

// ----- 첨부 그림 (질문 kind='q', 답글 kind='r') -----
const MAX_IMGS = 4, MAX_BYTES = 1300000;
const rid = () => { const a = crypto.getRandomValues(new Uint8Array(16)); return b64(a).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
function checkImg(x) {
  if (!x || typeof x.data !== 'string') return null;
  let bytes;
  try { bytes = unb64(x.data); } catch (e) { return null; }
  if (bytes.length < 12 || bytes.length > MAX_BYTES) return null;
  const isWebp = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!isWebp && !isJpeg) return null;
  return { mime: isWebp ? 'image/webp' : 'image/jpeg', data: x.data, w: Math.max(1, Math.min(10000, x.w | 0)), h: Math.max(1, Math.min(10000, x.h | 0)) };
}
async function imgsOf(env, ids) {
  const out = {};
  if (!ids.length) return out;
  for (let i = 0; i < ids.length; i += 90) {
    const part = ids.slice(i, i + 90);
    const { results } = await env.DB.prepare('SELECT id, ask_id, kind, w, h FROM ask_images WHERE ask_id IN (' + part.map(() => '?').join(',') + ') ORDER BY created_at').bind(...part).all();
    for (const r of results) (out[r.ask_id] = out[r.ask_id] || { q: [], r: [] })[r.kind === 'r' ? 'r' : 'q'].push({ id: r.id, w: r.w, h: r.h });
  }
  return out;
}
// add: 새 그림 목록, remove: 지울 그림 id 목록. 한 글(종류별)에 최대 4장.
async function updateImgs(env, askId, kind, add, remove) {
  if (Array.isArray(remove) && remove.length) {
    for (const id of remove.slice(0, 20)) await env.DB.prepare('DELETE FROM ask_images WHERE id = ? AND ask_id = ? AND kind = ?').bind(String(id), askId, kind).run();
  }
  const list = (Array.isArray(add) ? add : []).map(checkImg);
  if (list.some(x => !x)) return '그림 파일을 읽지 못했어요. 다른 그림으로 해 주세요.';
  if (!list.length) return null;
  const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM ask_images WHERE ask_id = ? AND kind = ?').bind(askId, kind).first();
  if (n + list.length > MAX_IMGS) return '그림은 ' + MAX_IMGS + '장까지 붙일 수 있어요.';
  let t = Date.now();
  for (const x of list) await env.DB.prepare('INSERT INTO ask_images (id, ask_id, kind, mime, data, w, h, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(rid(), askId, kind, x.mime, x.data, x.w, x.h, t++).run();
  return null;
}
async function serveImg(request, env) {
  const id = new URL(request.url).searchParams.get('id') || '';
  const row = await env.DB.prepare('SELECT i.mime, i.data, a.private FROM ask_images i LEFT JOIN asks a ON a.id = i.ask_id WHERE i.id = ?').bind(id).first();
  if (!row) return new Response('not found', { status: 404 });
  return new Response(unb64(row.data), { headers: { 'content-type': row.mime, 'cache-control': row.private ? 'private, max-age=3600' : 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
}

async function listAsks(request, env) {
  const adm = adminState(request, env);
  if (adm === 'bad') return json({ error: 'bad admin password' }, 401);
  if (adm === 'unset') return json({ error: 'admin password not set', unset: true }, 401);
  const { results } = await env.DB.prepare('SELECT id, nick, title, body, private, created_at, reply, reply_at, edited_at, pw_hash FROM asks ORDER BY created_at DESC LIMIT 200').all();
  const posts = results.map(r => {
    const p = { id: r.id, nick: r.nick, private: !!r.private, at: r.created_at, title: r.title, body: r.body, reply: r.reply, replyAt: r.reply_at, edited: r.edited_at, hasReply: !!r.reply, canEdit: !!r.pw_hash };
    if (p.private && adm !== 'ok') { p.title = null; p.body = null; p.reply = null; }
    return p;
  });
  const im = await imgsOf(env, posts.filter(p => p.body != null).map(p => p.id));
  for (const p of posts) { const x = im[p.id]; p.imgs = x ? x.q : []; p.replyImgs = x ? x.r : []; if (x && x.r.length) p.hasReply = true; }
  return json({ posts, admin: adm === 'ok' });
}

// ----- 새 글 알림 (Cloudflare 비밀 변수 중 설정된 것만 보내요) -----
// DISCORD_WEBHOOK: 디스코드 채널 웹후크 주소
// NTFY_TOPIC: ntfy 앱에서 구독할 주제 이름 (남이 못 맞히게 길게)
// TELEGRAM_TOKEN + TELEGRAM_CHAT_ID: 텔레그램 봇
async function notify(env, origin, p) {
  const head = p.private ? '🔒 ASK에 비밀글이 올라왔어요' : '💌 ASK에 새 글이 올라왔어요';
  const lines = [head, p.private ? `작성자: ${p.nick}` : `${p.nick} · ${p.title}`];
  if (!p.private && p.body) lines.push(p.body.length > 120 ? p.body.slice(0, 120) + '…' : p.body);
  if (p.imgs) lines.push(`그림 ${p.imgs}장`);
  const link = origin + '/#ask', text = lines.join('\n') + '\n' + link;
  const jobs = [];
  if (env.DISCORD_WEBHOOK) jobs.push(fetch(env.DISCORD_WEBHOOK, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: text.slice(0, 1900), allowed_mentions: { parse: [] } }) }));
  if (env.NTFY_TOPIC) jobs.push(fetch('https://ntfy.sh/' + encodeURIComponent(env.NTFY_TOPIC), { method: 'POST', headers: { 'Title': encodeURIComponent(head), 'Click': link, 'Tags': 'love_letter' }, body: lines.slice(1).join('\n') }));
  if (env.TELEGRAM_TOKEN && env.TELEGRAM_CHAT_ID) jobs.push(fetch('https://api.telegram.org/bot' + env.TELEGRAM_TOKEN + '/sendMessage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }) }));
  await Promise.allSettled(jobs);
}

// ----- 답글 알림 메일 (Brevo) -----
// Cloudflare 비밀 변수: BREVO_API_KEY (Brevo API 키), MAIL_FROM (Brevo 에 인증한 보내는 메일 주소)
// 메일 주소는 알림을 보낼 때만 쓰고, 목록·관리자 화면 어디에도 내보내지 않아요. 보내고 나면 지워요.
const EMAIL_RE = /^[^\s@<>()",;:]{1,64}@[^\s@<>()",;:]{1,190}\.[a-z]{2,}$/i;
async function sendReplyMail(env, origin, to) {
  if (!env.BREVO_API_KEY || !env.MAIL_FROM) return false;
  const link = origin + '/#ask';
  const text = `작업실 ASK에 남겨주신 글에 답변이 달렸어요.\n아래 링크에서 확인해 보세요!\n\n${link}\n\n- 얼레벌레 작업실`;
  const html = `<div style="font-family:sans-serif;line-height:1.7;color:#3f2c22"><p>작업실 ASK에 남겨주신 글에 답변이 달렸어요.<br>아래 버튼을 눌러 확인해 보세요!</p><p><a href="${link}" style="display:inline-block;background:#7a5236;color:#fff6e8;padding:10px 20px;border-radius:999px;text-decoration:none">답변 확인하러 가기</a></p><p style="font-size:13px;color:#8a6f5c">${link}<br>- 얼레벌레 작업실</p></div>`;
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: { name: '얼레벌레 작업실', email: env.MAIL_FROM }, to: [{ email: to }], subject: 'ASK 답변이 도착했습니다', textContent: text, htmlContent: html })
  });
  return r.ok;
}

async function createAsk(request, env, ctx) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: '잘못된 요청이에요.' }, 400); }
  const nick = String(b.nick || '').trim().slice(0, 20) || '익명';
  const title = String(b.title || '').trim().slice(0, 60);
  const body = String(b.body || '').trim().slice(0, 2000);
  const priv = !!b.private;
  const pw = String(b.password || '');
  if (!title || !body) return json({ error: '제목과 내용을 적어 주세요.' }, 400);
  if (pw.length < 4) return json({ error: '비밀번호를 4자 이상 적어 주세요.' }, 400);
  const imgs = (Array.isArray(b.images) ? b.images : []).map(checkImg);
  if (imgs.some(x => !x)) return json({ error: '그림 파일을 읽지 못했어요. 다른 그림으로 해 주세요.' }, 400);
  if (imgs.length > MAX_IMGS) return json({ error: '그림은 ' + MAX_IMGS + '장까지 붙일 수 있어요.' }, 400);
  const email = String(b.email || '').trim().slice(0, 254);
  if (email && !EMAIL_RE.test(email)) return json({ error: '메일 주소를 다시 확인해 주세요.' }, 400);
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const { salt, hash } = await hashPw(pw);
  await env.DB.prepare('INSERT INTO asks (id, nick, title, body, private, salt, pw_hash, created_at, notify_email) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, nick, title, body, priv ? 1 : 0, salt, hash, Date.now(), email || null).run();
  const err = await updateImgs(env, id, 'q', b.images, null);
  const job = notify(env, new URL(request.url).origin, { nick, title, body, private: priv, imgs: err ? 0 : imgs.length }).catch(() => {});
  if (ctx && ctx.waitUntil) ctx.waitUntil(job);
  if (err) return json({ error: err, id }, 400);
  return json({ id });
}

async function authorOrAdmin(request, env, id, password) {
  const row = await env.DB.prepare('SELECT title, body, private, salt, pw_hash, reply, reply_at FROM asks WHERE id = ?').bind(String(id || '')).first();
  if (!row) return { err: json({ error: '없는 글이에요.' }, 404) };
  if (adminState(request, env) === 'ok') return { row, admin: true };
  if (!row.pw_hash) return { err: json({ error: '이 글은 비밀번호가 없어서 관리자만 고칠 수 있어요.' }, 403) };
  const { hash } = await hashPw(String(password || ''), row.salt);
  if (!same(hash, row.pw_hash)) return { err: json({ error: '비밀번호가 맞지 않아요.' }, 403) };
  return { row };
}

async function editAsk(request, env) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: '잘못된 요청이에요.' }, 400); }
  const chk = await authorOrAdmin(request, env, b.id, b.password);
  if (chk.err) return chk.err;
  const title = String(b.title || '').trim().slice(0, 60);
  const body = String(b.body || '').trim().slice(0, 2000);
  if (!title || !body) return json({ error: '제목과 내용을 적어 주세요.' }, 400);
  const priv = typeof b.private === 'boolean' ? (b.private ? 1 : 0) : chk.row.private;
  const err = await updateImgs(env, String(b.id), 'q', b.images, b.removeImages);
  if (err) return json({ error: err }, 400);
  await env.DB.prepare('UPDATE asks SET title = ?, body = ?, private = ?, edited_at = ? WHERE id = ?').bind(title, body, priv, Date.now(), String(b.id)).run();
  return json({ ok: true });
}

async function replyAsk(request, env, ctx) {
  if (adminState(request, env) !== 'ok') return json({ error: '관리자만 답글을 달 수 있어요.' }, 403);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: '잘못된 요청이에요.' }, 400); }
  const reply = String(b.reply || '').trim().slice(0, 2000);
  const exists = await env.DB.prepare('SELECT id, notify_email, mailed_at FROM asks WHERE id = ?').bind(String(b.id || '')).first();
  if (!exists) return json({ error: '없는 글이에요.' }, 404);
  const err = await updateImgs(env, String(b.id), 'r', b.images, b.removeImages);
  if (err) return json({ error: err }, 400);
  await env.DB.prepare('UPDATE asks SET reply = ?, reply_at = ? WHERE id = ?').bind(reply || null, reply ? Date.now() : null, String(b.id || '')).run();
  // 처음 답글을 달 때 한 번만 메일을 보내요. 보내고 나면 주소는 지워요.
  let mailed = null;
  if ((reply || (Array.isArray(b.images) && b.images.length)) && exists.notify_email && !exists.mailed_at) {
    const job = sendReplyMail(env, new URL(request.url).origin, exists.notify_email).then(ok => ok
      ? env.DB.prepare('UPDATE asks SET mailed_at = ?, notify_email = NULL WHERE id = ?').bind(Date.now(), exists.id).run() : null).catch(() => {});
    if (ctx && ctx.waitUntil) ctx.waitUntil(job);
    mailed = env.BREVO_API_KEY && env.MAIL_FROM ? 'sending' : 'no-mail-setup';
  }
  return json({ ok: true, mailed });
}

async function deleteAsk(request, env) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return json({ error: 'id가 없어요.' }, 400);
  if (adminState(request, env) !== 'ok') {
    let b = {};
    try { b = await request.json(); } catch (e) {}
    const chk = await authorOrAdmin(request, env, id, b.password);
    if (chk.err) return chk.err;
  }
  await env.DB.prepare('DELETE FROM asks WHERE id = ?').bind(id).run();
  await env.DB.prepare('DELETE FROM ask_images WHERE ask_id = ?').bind(id).run();
  return json({ ok: true });
}

async function openAsk(request, env) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: '잘못된 요청이에요.' }, 400); }
  const chk = await authorOrAdmin(request, env, b.id, b.password);
  if (chk.err) return chk.err;
  const x = (await imgsOf(env, [String(b.id)]))[String(b.id)];
  return json({ title: chk.row.title, body: chk.row.body, reply: chk.row.reply, replyAt: chk.row.reply_at, imgs: x ? x.q : [], replyImgs: x ? x.r : [] });
}

// ----- 구글 시트 → 캐릭터 목록 (sheet-data.js) -----
// site-data.js 의 sheet: '구글 시트 주소' 를 읽어서, 탭(크랙/케이브덕/로판/루모/유니챗)마다 표를 가져와요.
// 시트는 '링크가 있는 모든 사용자 - 뷰어' 로 공유돼 있어야 해요. 5분 동안 저장해 두고 써요.
const SHEET_TABS = ['크랙', '케이브덕', '로판', '루모', '유니챗'];
function parseCsv(t) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += ch;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim() !== ''));
}
function sheetDate(v) {
  const n = String(v || '').match(/\d+/g);
  if (!n || n.length < 3) return '';
  let [a, b, c] = n.map(Number);
  if (a < 1000 && c >= 1000) [a, b, c] = [c, a, b]; // 11/12/2026 꼴
  return `${a}.${String(b).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
}
const COLS = { date: /공개일|제작일|등록일|날짜/, name: /^제목$|이름/, intro: /소개/, link: /캐릭터\s*링크|^링크$|주소/, id: /에셋\s*id|에셋\s*폴더|^id$/i, tags: /^태그$/, postype: /포스타입|포타/, cover: /대표/, hide: /숨김/ };
function rowsToChars(rows) {
  if (!rows.length) return [];
  const head = rows[0].map(h => h.trim()), idx = {};
  for (const k in COLS) idx[k] = head.findIndex(h => COLS[k].test(h));
  if (idx.name < 0) return null;
  const get = (r, k) => (idx[k] >= 0 ? String(r[idx[k]] || '').trim() : '');
  return rows.slice(1).map(r => ({
    name: get(r, 'name'), date: sheetDate(get(r, 'date')), intro: get(r, 'intro'), link: get(r, 'link'),
    id: get(r, 'id').toLowerCase().replace(/[^a-z0-9_-]/g, ''), postype: get(r, 'postype'), cover: get(r, 'cover'),
    tags: get(r, 'tags') ? get(r, 'tags').split(/[,#]/).map(x => x.trim()).filter(Boolean).slice(0, 12) : null,
    hide: /^(o|y|yes|true|숨김|✓|✔|1)$/i.test(get(r, 'hide')),
  })).filter(c => c.name && !c.hide);
}
// ----- 비설 뽑기: 시트의 '비설' 탭 (캐릭터 | 비설 | 숨김) -----
// 기계마다 탭이 따로예요. 이름은 둘 중 아무거나 쓰면 돼요
const SECRET_TABS = { hol: ['홀와몰 TMI', '비설', '홀와몰 비설'], crack: ['김므엉 TMI', '므엉 TMI', '크랙 비설', '므엉 비설'] };
function rowsToSecrets(rows) {
  if (!rows.length) return null;
  const head = rows[0].map(h => h.trim());
  const ti = head.findIndex(h => /^(비설|TMI)(\s*내용)?$/i.test(h)); // 다른 탭이 잘못 와도 섞이지 않게 'TMI'(또는 '비설') 칸이 꼭 있어야 해요
  if (ti < 0) return null;
  let wi = head.findIndex(h => /^(캐릭터(\s*이름)?|이름|제목)$/.test(h));
  if (wi < 0) wi = head.findIndex(h => /캐릭터|이름/.test(h) && !/일|날짜|링크|id/i.test(h)); // '제작일' 같은 칸은 이름으로 안 써요
  const ii = head.findIndex(h => COLS.id.test(h)), hi = head.findIndex(h => COLS.hide.test(h));
  const get = (r, i) => (i >= 0 ? String(r[i] || '').trim() : '');
  return rows.slice(1).map(r => ({ who: get(r, wi), id: get(r, ii).toLowerCase().replace(/[^a-z0-9_-]/g, ''), text: get(r, ti).slice(0, 2000), hide: /^(o|y|yes|true|숨김|✓|✔|1)$/i.test(get(r, hi)) }))
    .filter(x => x.text && !x.hide).map(({ hide, ...x }) => x);
}

// ----- 링크 보관함 관리 (/u/): 관리자가 올리고 지우면 깃허브 public/u/ 에 커밋해요 → 1~2분 뒤 배포 -----
// 필요한 비밀: GITHUB_TOKEN (이 저장소 Contents 읽기/쓰기 권한), 선택: GITHUB_REPO (기본 kmjoj2oj/workroom)
const U_EXT = /\.(png|jpe?g|webp|gif)$/i, U_MAX = 20 * 1024 * 1024;
function uPath(p) {
  const parts = String(p || '').replace(/\\/g, '/').split('/').map(x => x.trim()).filter(Boolean);
  if (!parts.length || parts.length > 6) return null;
  for (const x of parts) if (x === '.' || x === '..' || x.startsWith('.') || /[<>:"|?*\u0000-\u001f]/.test(x) || x.length > 100) return null;
  const path = parts.join('/');
  if (!U_EXT.test(path) || /^(index\.html|list\.js)$/i.test(path)) return null;
  return path;
}
const b64big = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
// 사진 정보(NAI 프롬프트·EXIF·XMP) 빼기 — 그림 자체는 그대로 (다시 압축하지 않아요)
function stripMeta(u8, path) {
  const ext = path.split('.').pop().toLowerCase(), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const out = [];
  try {
    if (ext === 'png') {
      out.push(u8.subarray(0, 8));
      for (let i = 8; i + 8 <= u8.length;) {
        const len = dv.getUint32(i), type = String.fromCharCode(...u8.subarray(i + 4, i + 8)), end = i + 12 + len;
        if (!['tEXt', 'iTXt', 'zTXt', 'eXIf', 'tIME'].includes(type)) out.push(u8.subarray(i, end));
        i = end; if (type === 'IEND') break;
      }
    } else if (ext === 'jpg' || ext === 'jpeg') {
      out.push(u8.subarray(0, 2));
      let i = 2;
      while (i + 4 <= u8.length && u8[i] === 0xFF) {
        const m = u8[i + 1];
        if (m === 0xDA) { out.push(u8.subarray(i)); i = u8.length; break; }
        const len = dv.getUint16(i + 2), end = i + 2 + len;
        if (!(m === 0xE1 || m === 0xED || m === 0xFE)) out.push(u8.subarray(i, end)); // EXIF/XMP · IPTC · 주석 빼기
        i = end;
      }
      if (i < u8.length) out.push(u8.subarray(i));
    } else if (ext === 'webp') {
      const chunks = [];
      for (let i = 12; i + 8 <= u8.length;) {
        const type = String.fromCharCode(...u8.subarray(i, i + 4)), len = dv.getUint32(i + 4, true), end = i + 8 + len + (len & 1);
        if (type !== 'EXIF' && type !== 'XMP ') {
          const c = u8.slice(i, end);
          if (type === 'VP8X') c[8] &= ~0x0C; // EXIF/XMP 표시 끄기
          chunks.push(c);
        }
        i = end;
      }
      const size = chunks.reduce((a, c) => a + c.length, 0) + 4, head = new Uint8Array(12);
      head.set(u8.subarray(0, 12)); new DataView(head.buffer).setUint32(4, size, true);
      out.push(head, ...chunks);
    } else return u8; // gif 는 그대로
  } catch (e) { return null; }
  const total = out.reduce((a, c) => a + c.length, 0), r = new Uint8Array(total);
  let o = 0; for (const c of out) { r.set(c, o); o += c.length; }
  return r;
}
async function gh(env, method, path, body) {
  const repo = env.GITHUB_REPO || 'kmjoj2oj/workroom';
  const r = await fetch(`https://api.github.com/repos/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`, {
    method, headers: { authorization: 'Bearer ' + env.GITHUB_TOKEN, accept: 'application/vnd.github+json', 'user-agent': 'workroom-admin', 'x-github-api-version': '2022-11-28', 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}
async function uAdmin(request, env, url) {
  const st = adminState(request, env);
  if (st === 'unset') return json({ error: '관리자 비밀번호(ADMIN_PASSWORD)가 아직 설정되지 않았어요.' }, 500);
  if (st !== 'ok') return json({ error: st === 'none' ? '관리자 비밀번호를 입력해 주세요.' : '비밀번호가 맞지 않아요.' }, 401);
  if (url.pathname === '/api/u/check') return json({ ok: true, token: !!env.GITHUB_TOKEN });
  if (!env.GITHUB_TOKEN) return json({ error: '깃허브 열쇠(GITHUB_TOKEN)가 아직 등록되지 않았어요.' }, 500);
  if (url.pathname === '/api/u/upload') {
    const path = uPath(url.searchParams.get('path'));
    if (!path) return json({ error: '파일 이름이나 폴더 이름을 쓸 수 없어요. (png·jpg·webp·gif 만)' }, 400);
    const raw = new Uint8Array(await request.arrayBuffer());
    if (!raw.length || raw.length > U_MAX) return json({ error: '20MB 이하 그림만 올릴 수 있어요.' }, 413);
    const clean = stripMeta(raw, path);
    if (!clean) return json({ error: '그림 파일을 읽지 못했어요.' }, 400);
    const full = 'public/u/' + path, old = await gh(env, 'GET', full);
    if (old.status === 200 && url.searchParams.get('overwrite') !== '1') return json({ error: '같은 이름의 그림이 이미 있어요.', exists: true }, 409);
    const r = await gh(env, 'PUT', full, { message: '링크 보관함: ' + path + ' 올림', content: b64big(clean), branch: 'main', ...(old.status === 200 ? { sha: old.data.sha } : {}) });
    if (r.status >= 300) return json({ error: '깃허브에 올리지 못했어요 (' + r.status + '). ' + (r.data.message || '') }, 502);
    return json({ ok: true, path, bytes: clean.length, removed: raw.length - clean.length });
  }
  if (url.pathname === '/api/u/delete') {
    const path = uPath(url.searchParams.get('path'));
    if (!path) return json({ error: '지울 수 없는 경로예요.' }, 400);
    const full = 'public/u/' + path, old = await gh(env, 'GET', full);
    if (old.status === 404) return json({ ok: true, gone: true });
    if (old.status !== 200) return json({ error: '깃허브에서 찾지 못했어요 (' + old.status + ').' }, 502);
    const r = await gh(env, 'DELETE', full, { message: '링크 보관함: ' + path + ' 지움', sha: old.data.sha, branch: 'main' });
    if (r.status >= 300) return json({ error: '지우지 못했어요 (' + r.status + '). ' + (r.data.message || '') }, 502);
    return json({ ok: true });
  }
  if (url.pathname === '/api/u/rename') {
    // 폴더나 그림 이름 바꾸기: 깃허브 트리를 한 번에 고쳐서 커밋 하나로 옮겨요
    const clean = p => String(p || '').replace(/\\/g, '/').split('/').map(x => x.trim()).filter(Boolean);
    const from = clean(url.searchParams.get('from')), to = clean(url.searchParams.get('to'));
    const bad = parts => !parts.length || parts.length > 6 || parts.some(x => x === '.' || x === '..' || x.startsWith('.') || /[<>:"|?*\u0000-\u001f]/.test(x) || x.length > 100);
    if (bad(from) || bad(to)) return json({ error: '쓸 수 없는 이름이에요.' }, 400);
    const F = 'public/u/' + from.join('/'), T = 'public/u/' + to.join('/');
    if (F === T) return json({ ok: true, moved: 0 });
    if ((T + '/').startsWith(F + '/')) return json({ error: '폴더를 자기 안으로 옮길 수 없어요.' }, 400);
    const repo = env.GITHUB_REPO || 'kmjoj2oj/workroom', H = { authorization: 'Bearer ' + env.GITHUB_TOKEN, accept: 'application/vnd.github+json', 'user-agent': 'workroom-admin', 'x-github-api-version': '2022-11-28', 'content-type': 'application/json' };
    const g = async (m, path, body) => { const r = await fetch(`https://api.github.com/repos/${repo}/${path}`, { method: m, headers: H, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, data: await r.json().catch(() => ({})) }; };
    const ref = await g('GET', 'git/ref/heads/main');
    if (ref.status !== 200) return json({ error: '깃허브를 읽지 못했어요 (' + ref.status + ').' }, 502);
    const head = ref.data.object.sha, cm = await g('GET', 'git/commits/' + head), tree = await g('GET', 'git/trees/' + cm.data.tree.sha + '?recursive=1');
    if (tree.status !== 200 || tree.data.truncated) return json({ error: '깃허브 목록을 읽지 못했어요.' }, 502);
    const blobs = tree.data.tree.filter(e => e.type === 'blob');
    const moving = blobs.filter(e => e.path === F || e.path.startsWith(F + '/'));
    if (!moving.length) return json({ error: '옮길 그림을 찾지 못했어요.' + (blobs.some(e => e.path === T || e.path.startsWith(T + '/')) ? ' 이미 "' + to.join('/') + '" 으로 바뀌어 있어요.' : '') }, 404);
    const isFile = moving.length === 1 && moving[0].path === F;
    if (isFile && !U_EXT.test(T)) return json({ error: '그림 이름은 .png .jpg .webp .gif 로 끝나야 해요.' }, 400);
    const taken = new Set(blobs.map(e => e.path)), entries = [];
    for (const e of moving) {
      const np = T + e.path.slice(F.length);
      if (taken.has(np)) return json({ error: '바꿀 이름에 이미 같은 그림이 있어요: ' + np.slice(9) }, 409);
      entries.push({ path: np, mode: e.mode, type: 'blob', sha: e.sha }, { path: e.path, mode: e.mode, type: 'blob', sha: null });
    }
    const nt = await g('POST', 'git/trees', { base_tree: cm.data.tree.sha, tree: entries });
    if (nt.status >= 300) return json({ error: '이름을 바꾸지 못했어요 (' + nt.status + ').' }, 502);
    const nc = await g('POST', 'git/commits', { message: '링크 보관함: ' + from.join('/') + ' → ' + to.join('/'), tree: nt.data.sha, parents: [head] });
    const up = nc.status < 300 ? await g('PATCH', 'git/refs/heads/main', { sha: nc.data.sha }) : nc;
    if (up.status >= 300) return json({ error: '이름을 바꾸지 못했어요 (' + up.status + '). 잠시 뒤 다시 해 주세요.' }, 502);
    return json({ ok: true, moved: moving.length });
  }
  return json({ error: 'not found' }, 404);
}


// ----- 작업실 관리자: 캐릭터 에셋 올리기 · 지우기 · 분류 옮기기 · 대표 그림 (커밋 하나로) -----
const C_PATH = /^public\/img\/c\/[a-z0-9_-]{1,40}\/(sfw|event|xmas|side)\/[^/<>:"|?*\\]{1,120}\.(png|jpe?g|webp|gif)$/i;
const okAdminPath = p => typeof p === 'string' && !p.includes('..') && !/\/\./.test(p) && (C_PATH.test(p) || /^public\/u\/[^<>:"|?*\\]{1,400}\.(png|jpe?g|webp|gif)$/i.test(p)
  || /^public\/img\/hidden\/[a-z0-9_-]{1,40}\.webp$/.test(p) || /^public\/img\/frame-[a-z0-9_-]{1,60}\.(png|jpe?g|webp)$/.test(p));
const okImgRef = v => typeof v === 'string' && /^img\/[^'"\\\n<>]{1,200}$/.test(v) && !v.includes('..');
// 관리자 모드에서 캐릭터 추가·정보 고치기. site-data.js 의 siteChars 표에 한 줄씩 들어가요
function cleanChar(c) {
  if (!c || typeof c !== 'object') return '캐릭터 정보를 읽지 못했어요.';
  const id = String(c.id || '');
  if (!/^[a-z0-9][a-z0-9_-]{1,39}$/.test(id)) return '폴더 이름은 영어 소문자·숫자·-·_ 로 2~40자여야 해요.';
  const o = { id }, str = (k, max) => { if (c[k] === undefined) return true; const v = String(c[k]).replace(/\r/g, '').trim(); if (v.length > max) return false; o[k] = v; return true; };
  if (!str('platform', 20) || !str('name', 80) || !str('intro', 400) || !str('date', 10) || !str('link', 500) || !str('postype', 500)) return '글자가 너무 길어요.';
  if (o.date && !/^\d{4}\.\d{2}\.\d{2}$/.test(o.date)) return '공개일은 2026.12.26 처럼 적어 주세요.';
  for (const k of ['link', 'postype']) if (o[k] && !/^https:\/\/[^\s"'<>\\]+$/.test(o[k])) return (k === 'link' ? '대화 링크' : '포스타입 링크') + '는 https:// 로 시작하는 주소여야 해요.';
  if (c.tags !== undefined) {
    if (!Array.isArray(c.tags) || c.tags.length > 12) return '태그를 읽지 못했어요.';
    o.tags = c.tags.map(t => String(t).trim()).filter(Boolean).slice(0, 12);
    if (o.tags.some(t => t.length > 20)) return '태그가 너무 길어요.';
  }
  return o;
}

async function adminCommit(request, env) {
  const st = adminState(request, env);
  if (st !== 'ok') return json({ error: st === 'unset' ? '관리자 비밀번호가 아직 설정되지 않았어요.' : '관리자 비밀번호가 맞지 않아요.' }, 401);
  if (!env.GITHUB_TOKEN) return json({ error: '깃허브 열쇠(GITHUB_TOKEN)가 아직 등록되지 않았어요.' }, 500);
  const b = await request.json().catch(() => null);
  if (!b) return json({ error: '요청을 읽지 못했어요.' }, 400);
  const add = Array.isArray(b.add) ? b.add : [], del = Array.isArray(b.del) ? b.del : [], move = Array.isArray(b.move) ? b.move : [];
  for (const a of add) if (!okAdminPath(a.path) || typeof a.b64 !== 'string') return json({ error: '올릴 수 없는 경로예요: ' + a.path }, 400);
  for (const d of del) if (!okAdminPath(d)) return json({ error: '지울 수 없는 경로예요: ' + d }, 400);
  for (const m of move) if (!Array.isArray(m) || !okAdminPath(m[0]) || !okAdminPath(m[1])) return json({ error: '옮길 수 없는 경로예요.' }, 400);
  const cover = b.cover && /^[a-z0-9_-]{1,40}$/.test(b.cover.id) && /^(sfw|event|xmas|side)\/[^'\\/\n]{1,120}$/.test(b.cover.file) ? b.cover : null;
  // 액자 (site-data.js frames / shelfFrames 의 i 번째) · 미공개 썸네일 (hidden 의 id 줄 image)
  const setFrame = b.setFrame && ['frames', 'shelfFrames'].includes(b.setFrame.list) && Number.isInteger(b.setFrame.i) && b.setFrame.i >= 0 && b.setFrame.i < 30 && okImgRef(b.setFrame.value) ? b.setFrame : null;
  if (b.setFrame && !setFrame) return json({ error: '액자 그림 주소가 올바르지 않아요.' }, 400);
  const hiddenImg = b.hiddenImage && /^[a-z0-9_-]{1,40}$/.test(b.hiddenImage.id) && okImgRef(b.hiddenImage.image) ? b.hiddenImage : null;
  const chr = b.char ? cleanChar(b.char) : null;
  if (typeof chr === 'string') return json({ error: chr }, 400);
  const repo = env.GITHUB_REPO || 'kmjoj2oj/workroom', H = { authorization: 'Bearer ' + env.GITHUB_TOKEN, accept: 'application/vnd.github+json', 'user-agent': 'workroom-admin', 'x-github-api-version': '2022-11-28', 'content-type': 'application/json' };
  const g = async (m, path, body) => { const r = await fetch(`https://api.github.com/repos/${repo}/${path}`, { method: m, headers: H, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, data: await r.json().catch(() => ({})) }; };
  const ref = await g('GET', 'git/ref/heads/main');
  if (ref.status !== 200) return json({ error: '깃허브를 읽지 못했어요 (' + ref.status + ').' }, 502);
  const head = ref.data.object.sha, cm = await g('GET', 'git/commits/' + head), tree = await g('GET', 'git/trees/' + cm.data.tree.sha + '?recursive=1');
  if (tree.status !== 200 || tree.data.truncated) return json({ error: '깃허브 목록을 읽지 못했어요.' }, 502);
  const blobs = tree.data.tree.filter(e => e.type === 'blob'), byPath = new Map(blobs.map(e => [e.path, e]));
  // 캐릭터 에셋은 화면엔 .webp 로 보여도 저장소엔 .png 등일 수 있어서, 같은 이름(확장자 무관) + 썸네일(t/)까지 같이 다뤄요
  const siblings = p => {
    if (!C_PATH.test(p)) return byPath.has(p) ? [p] : [];
    const dir = p.slice(0, p.lastIndexOf('/')), base = p.slice(dir.length + 1).replace(/\.[^.]+$/, '');
    return blobs.filter(e => { const d = e.path.slice(0, e.path.lastIndexOf('/')), n = e.path.slice(d.length + 1).replace(/\.[^.]+$/, ''); return n === base && (d === dir || d === dir + '/t'); }).map(e => e.path);
  };
  const entries = [], gone = new Set();
  for (const d of del) for (const p of siblings(d)) if (!gone.has(p)) { gone.add(p); entries.push({ path: p, mode: '100644', type: 'blob', sha: null }); }
  for (const [from, to] of move) {
    const fdir = from.slice(0, from.lastIndexOf('/')), tdir = to.slice(0, to.lastIndexOf('/')), tbase = to.slice(tdir.length + 1).replace(/\.[^.]+$/, '');
    const src = siblings(from); if (!src.length) return json({ error: '옮길 그림을 찾지 못했어요: ' + from.split('/').pop() }, 404);
    for (const p of src) {
      const inT = p.slice(0, p.lastIndexOf('/')).endsWith('/t'), ext = p.slice(p.lastIndexOf('.'));
      const np = C_PATH.test(from) ? (inT ? tdir + '/t/' : tdir + '/') + tbase + ext : to;
      if (byPath.has(np) && !gone.has(np)) return json({ error: '옮길 곳에 같은 이름이 있어요: ' + np.split('/').pop() }, 409);
      entries.push({ path: np, mode: '100644', type: 'blob', sha: byPath.get(p).sha }, { path: p, mode: '100644', type: 'blob', sha: null }); gone.add(p);
    }
  }
  for (const a of add) {
    let u8; try { u8 = Uint8Array.from(atob(a.b64), c => c.charCodeAt(0)); } catch (e) { return json({ error: '그림을 읽지 못했어요.' }, 400); }
    if (u8.length > U_MAX) return json({ error: '20MB 이하 그림만 올릴 수 있어요: ' + a.path.split('/').pop() }, 413);
    const clean = stripMeta(u8, a.path); if (!clean) return json({ error: '그림 파일을 읽지 못했어요: ' + a.path.split('/').pop() }, 400);
    const bl = await g('POST', 'git/blobs', { content: b64big(clean), encoding: 'base64' });
    if (bl.status >= 300) return json({ error: '깃허브에 올리지 못했어요 (' + bl.status + ').' }, 502);
    entries.push({ path: a.path, mode: '100644', type: 'blob', sha: bl.data.sha });
  }
  if (cover || setFrame || hiddenImg || chr) {
    const sd = byPath.get('public/site-data.js'), blob = sd && await g('GET', 'git/blobs/' + sd.sha);
    if (!blob || blob.status !== 200) return json({ error: 'site-data.js 를 읽지 못했어요.' }, 502);
    let text = new TextDecoder().decode(Uint8Array.from(atob(blob.data.content.replace(/\n/g, '')), c => c.charCodeAt(0)));
    if (cover) {
      const start = text.indexOf('  covers: {'); if (start < 0) return json({ error: 'covers 표를 찾지 못했어요.' }, 500);
      const end = text.indexOf('\n  },', start), body = text.slice(start, end), line = `    '${cover.id}': '${cover.file}',`;
      const re = new RegExp(`\\n    '${cover.id}': '[^']*',`);
      const nb = re.test(body) ? body.replace(re, '\n' + line) : body.replace('  covers: {', '  covers: {\n' + line);
      text = text.slice(0, start) + nb + text.slice(end);
    }
    if (setFrame) {
      const key = `\n  ${setFrame.list}: [`, start = text.indexOf(key); if (start < 0) return json({ error: '액자 목록을 찾지 못했어요.' }, 500);
      const end = text.indexOf('\n  ]', start); let body = text.slice(start, end), n = -1, done = false;
      body = body.split('\n').map(ln => {
        if (done || /^\s*\/\//.test(ln)) return ln;
        const m = ln.match(/^(\s*)'([^']*)'(.*)$/); if (!m) return ln;
        if (++n !== setFrame.i) return ln;
        done = true; return `${m[1]}'${setFrame.value}'${m[3]}`;
      }).join('\n');
      if (!done) { // 칸이 모자라면 끝에 붙여요
        const lines = body.split('\n'); for (let k = lines.length - 1; k >= 0; k--) if (/^\s*'[^']*'\s*$/.test(lines[k])) { lines[k] = lines[k].replace(/\s*$/, ','); break; }
        while (++n < setFrame.i) lines.push(`    'img/frame1.webp',`);
        lines.push(`    '${setFrame.value}'`); body = lines.join('\n');
      }
      text = text.slice(0, start) + body + text.slice(end);
    }
    if (hiddenImg) {
      const re = new RegExp(`(\\{[^{}\\n]*id: '${hiddenImg.id}'[^{}\\n]*image: ')[^']*(')`);
      if (!re.test(text)) return json({ error: '미공개 캐릭터를 찾지 못했어요: ' + hiddenImg.id }, 404);
      text = text.replace(re, `$1${hiddenImg.image}$2`);
    }
    if (chr) {
      if (chr.platform && !text.includes(`name: '${chr.platform}'`)) return json({ error: '플랫폼을 찾지 못했어요: ' + chr.platform }, 400);
      let start = text.indexOf('\n  siteChars: {');
      if (start < 0) {
        const at = text.indexOf('\n  platforms: ['); if (at < 0) return json({ error: 'site-data.js 모양이 달라서 넣지 못했어요.' }, 500);
        text = text.slice(0, at) + '\n  // 관리자 모드에서 추가하거나 고친 캐릭터 (시트보다 먼저 적용돼요)\n  siteChars: {\n  },' + text.slice(at);
        start = text.indexOf('\n  siteChars: {');
      }
      const end = text.indexOf('\n  },', start); let body = text.slice(start, end);
      // 이미 있는 줄이면 보낸 칸만 덮어써요
      const { id, ...rest } = chr, re = new RegExp(`\\n    "${id}": (.*),`), had = body.match(re);
      let merged = rest; if (had) { try { merged = Object.assign(JSON.parse(had[1]), rest); } catch (e) {} }
      const line = `\n    ${JSON.stringify(id)}: ${JSON.stringify(merged)},`;
      body = had ? body.replace(re, () => line) : body + line;
      text = text.slice(0, start) + body + text.slice(end);
    }
    entries.push({ path: 'public/site-data.js', mode: '100644', type: 'blob', content: text });
  }
  if (!entries.length) return json({ ok: true, changed: 0 });
  const nt = await g('POST', 'git/trees', { base_tree: cm.data.tree.sha, tree: entries });
  if (nt.status >= 300) return json({ error: '바꾸지 못했어요 (' + nt.status + ').' }, 502);
  const nc = await g('POST', 'git/commits', { message: '관리자: ' + String(b.msg || '에셋 수정').slice(0, 80), tree: nt.data.sha, parents: [head] });
  const up = nc.status < 300 ? await g('PATCH', 'git/refs/heads/main', { sha: nc.data.sha }) : nc;
  if (up.status >= 300) return json({ error: '바꾸지 못했어요 (' + up.status + '). 잠시 뒤 다시 해 주세요.' }, 502);
  return json({ ok: true, changed: entries.length });
}

async function sheetData(request, env, ctx) {
  const out = body => new Response(body, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache' } });
  try {
    const cache = caches.default, key = new Request(new URL('/__sheet-cache', request.url).toString());
    const hit = await cache.match(key);
    if (hit && new URL(request.url).searchParams.get('fresh') === null) return out(await hit.text());
    const sd = await (await env.ASSETS.fetch(new Request(new URL('/site-data.js', request.url)))).text();
    const m = sd.match(/sheet\s*:\s*['"]([^'"]+)['"]/), id = m && (m[1].match(/\/d\/([a-zA-Z0-9_-]{20,})/) || [])[1];
    if (!id) return out('window.SHEET = null; // site-data.js 에 sheet 주소가 없어요\n');
    const platforms = {};
    await Promise.all(SHEET_TABS.map(async tab => {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
      try {
        const r = await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`, { signal: ctl.signal });
        if (!r.ok) return;
        const txt = await r.text();
        if (/^\s*</.test(txt)) return; // 공유가 안 돼서 로그인 화면이 온 경우
        const list = rowsToChars(parseCsv(txt));
        if (list) platforms[tab] = list;
      } catch (e) {} finally { clearTimeout(t); }
    }));
    const secrets = {};
    const getTab = async tab => {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
      try {
        const r = await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`, { signal: ctl.signal });
        const txt = r.ok ? await r.text() : '';
        return txt && !/^\s*</.test(txt) ? rowsToSecrets(parseCsv(txt)) : null;
      } catch (e) { return null; } finally { clearTimeout(t); }
    };
    await Promise.all(Object.entries(SECRET_TABS).map(async ([k, names]) => {
      for (const n of names) { const list = await getTab(n); if (list) { secrets[k] = list; return; } }
    }));
    const js = 'window.SHEET = ' + JSON.stringify({ at: Date.now(), platforms, secrets }) + ';\n';
    if (Object.keys(platforms).length) ctx.waitUntil(cache.put(key, new Response(js, { headers: { 'cache-control': 'max-age=300' } })));
    return out(js);
  } catch (e) {
    return out('window.SHEET = null;\n');
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        await ensureTable(env);
        if (url.pathname.startsWith('/api/u/') && request.method === 'POST') return uAdmin(request, env, url);
        if (url.pathname === '/api/admin/commit' && request.method === 'POST') return adminCommit(request, env);
        if (url.pathname === '/api/asks') {
          if (request.method === 'GET') return listAsks(request, env);
          if (request.method === 'POST') return createAsk(request, env, ctx);
          if (request.method === 'DELETE') return deleteAsk(request, env);
          if (request.method === 'PUT') return editAsk(request, env);
        }
        if (url.pathname === '/api/asks/reply' && request.method === 'POST') return replyAsk(request, env, ctx);
        if (url.pathname === '/api/asks/open' && request.method === 'POST') return openAsk(request, env);
        if (url.pathname === '/api/asks/img' && request.method === 'GET') return serveImg(request, env);
        return json({ error: 'not found' }, 404);
      } catch (e) {
        return json({ error: '서버에서 문제가 생겼어요.' }, 500);
      }
    }
    if (url.pathname === '/sheet-data.js') return sheetData(request, env, ctx);
    return env.ASSETS.fetch(request);
  }
};
