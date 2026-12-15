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
  for (const c of ['reply TEXT', 'reply_at INTEGER', 'edited_at INTEGER']) {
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
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const { salt, hash } = await hashPw(pw);
  await env.DB.prepare('INSERT INTO asks (id, nick, title, body, private, salt, pw_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, nick, title, body, priv ? 1 : 0, salt, hash, Date.now()).run();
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

async function replyAsk(request, env) {
  if (adminState(request, env) !== 'ok') return json({ error: '관리자만 답글을 달 수 있어요.' }, 403);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: '잘못된 요청이에요.' }, 400); }
  const reply = String(b.reply || '').trim().slice(0, 2000);
  const exists = await env.DB.prepare('SELECT id FROM asks WHERE id = ?').bind(String(b.id || '')).first();
  if (!exists) return json({ error: '없는 글이에요.' }, 404);
  const err = await updateImgs(env, String(b.id), 'r', b.images, b.removeImages);
  if (err) return json({ error: err }, 400);
  await env.DB.prepare('UPDATE asks SET reply = ?, reply_at = ? WHERE id = ?').bind(reply || null, reply ? Date.now() : null, String(b.id || '')).run();
  return json({ ok: true });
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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        await ensureTable(env);
        if (url.pathname === '/api/asks') {
          if (request.method === 'GET') return listAsks(request, env);
          if (request.method === 'POST') return createAsk(request, env, ctx);
          if (request.method === 'DELETE') return deleteAsk(request, env);
          if (request.method === 'PUT') return editAsk(request, env);
        }
        if (url.pathname === '/api/asks/reply' && request.method === 'POST') return replyAsk(request, env);
        if (url.pathname === '/api/asks/open' && request.method === 'POST') return openAsk(request, env);
        if (url.pathname === '/api/asks/img' && request.method === 'GET') return serveImg(request, env);
        return json({ error: 'not found' }, 404);
      } catch (e) {
        return json({ error: '서버에서 문제가 생겼어요.' }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
