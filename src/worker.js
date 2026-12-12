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
  ready = true;
}

async function listAsks(request, env) {
  const adm = adminState(request, env);
  if (adm === 'bad') return json({ error: 'bad admin password' }, 401);
  const { results } = await env.DB.prepare('SELECT id, nick, title, body, private, created_at FROM asks ORDER BY created_at DESC LIMIT 200').all();
  const posts = results.map(r => {
    const p = { id: r.id, nick: r.nick, private: !!r.private, at: r.created_at, title: r.title, body: r.body };
    if (p.private && adm !== 'ok') { p.title = null; p.body = null; }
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
  if (priv && pw.length < 4) return json({ error: '비공개 글은 4자 이상 비밀번호가 필요해요.' }, 400);
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  let salt = null, hash = null;
  if (priv) ({ salt, hash } = await hashPw(pw));
  await env.DB.prepare('INSERT INTO asks (id, nick, title, body, private, salt, pw_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, nick, title, body, priv ? 1 : 0, salt, hash, Date.now()).run();
  return json({ id });
}

async function deleteAsk(request, env) {
  if (adminState(request, env) !== 'ok') return json({ error: '관리자만 지울 수 있어요.' }, 403);
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return json({ error: 'id가 없어요.' }, 400);
  await env.DB.prepare('DELETE FROM asks WHERE id = ?').bind(id).run();
  return json({ ok: true });
}

async function openAsk(request, env) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: '잘못된 요청이에요.' }, 400); }
  const row = await env.DB.prepare('SELECT title, body, private, salt, pw_hash FROM asks WHERE id = ?').bind(String(b.id || '')).first();
  if (!row) return json({ error: '없는 글이에요.' }, 404);
  if (!row.private || adminState(request, env) === 'ok') return json({ title: row.title, body: row.body });
  const { hash } = await hashPw(String(b.password || ''), row.salt);
  if (!same(hash, row.pw_hash)) return json({ error: '비밀번호가 맞지 않아요.' }, 403);
  return json({ title: row.title, body: row.body });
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
        }
        if (url.pathname === '/api/asks/open' && request.method === 'POST') return openAsk(request, env);
        return json({ error: 'not found' }, 404);
      } catch (e) {
        return json({ error: '서버에서 문제가 생겼어요.' }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
