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
  const given = request.headers.get('x-admin-password');
  if (!given) return 'none';
  return env.ADMIN_PASSWORD && same(given, env.ADMIN_PASSWORD) ? 'ok' : 'bad';
}

let ready = false;
async function ensureTable(env) {
  if (ready) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS asks (id TEXT PRIMARY KEY, nick TEXT, title TEXT, body TEXT, private INTEGER DEFAULT 0, salt TEXT, pw_hash TEXT, created_at INTEGER)').run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS asks_created ON asks (created_at)').run();
  for (const c of ['reply TEXT', 'reply_at INTEGER', 'edited_at INTEGER']) {
    try { await env.DB.prepare('ALTER TABLE asks ADD COLUMN ' + c).run(); } catch (e) { /* already there */ }
  }
  ready = true;
}

async function listAsks(request, env) {
  const adm = adminState(request, env);
  if (adm === 'bad') return json({ error: 'bad admin password' }, 401);
  const { results } = await env.DB.prepare('SELECT id, nick, title, body, private, created_at, reply, reply_at, edited_at, pw_hash FROM asks ORDER BY created_at DESC LIMIT 200').all();
  const posts = results.map(r => {
    const p = { id: r.id, nick: r.nick, private: !!r.private, at: r.created_at, title: r.title, body: r.body, reply: r.reply, replyAt: r.reply_at, edited: r.edited_at, hasReply: !!r.reply, canEdit: !!r.pw_hash };
    if (p.private && adm !== 'ok') { p.title = null; p.body = null; p.reply = null; }
    return p;
  });
  return json({ posts, admin: adm === 'ok' });
}

async function createAsk(request, env) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: '잘못된 요청이에요.' }, 400); }
  const nick = String(b.nick || '').trim().slice(0, 20) || '익명';
  const title = String(b.title || '').trim().slice(0, 60);
  const body = String(b.body || '').trim().slice(0, 2000);
  const priv = !!b.private;
  const pw = String(b.password || '');
  if (!title || !body) return json({ error: '제목과 내용을 적어 주세요.' }, 400);
  if (pw.length < 4) return json({ error: '비밀번호를 4자 이상 적어 주세요.' }, 400);
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const { salt, hash } = await hashPw(pw);
  await env.DB.prepare('INSERT INTO asks (id, nick, title, body, private, salt, pw_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, nick, title, body, priv ? 1 : 0, salt, hash, Date.now()).run();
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
  await env.DB.prepare('UPDATE asks SET title = ?, body = ?, private = ?, edited_at = ? WHERE id = ?').bind(title, body, priv, Date.now(), String(b.id)).run();
  return json({ ok: true });
}

async function replyAsk(request, env) {
  if (adminState(request, env) !== 'ok') return json({ error: '관리자만 답글을 달 수 있어요.' }, 403);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: '잘못된 요청이에요.' }, 400); }
  const reply = String(b.reply || '').trim().slice(0, 2000);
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
  return json({ ok: true });
}

async function openAsk(request, env) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: '잘못된 요청이에요.' }, 400); }
  const chk = await authorOrAdmin(request, env, b.id, b.password);
  if (chk.err) return chk.err;
  return json({ title: chk.row.title, body: chk.row.body, reply: chk.row.reply, replyAt: chk.row.reply_at });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        await ensureTable(env);
        if (url.pathname === '/api/asks') {
          if (request.method === 'GET') return listAsks(request, env);
          if (request.method === 'POST') return createAsk(request, env);
          if (request.method === 'DELETE') return deleteAsk(request, env);
          if (request.method === 'PUT') return editAsk(request, env);
        }
        if (url.pathname === '/api/asks/reply' && request.method === 'POST') return replyAsk(request, env);
        if (url.pathname === '/api/asks/open' && request.method === 'POST') return openAsk(request, env);
        return json({ error: 'not found' }, 404);
      } catch (e) {
        return json({ error: '서버에서 문제가 생겼어요.' }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
