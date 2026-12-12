import { hashPw, adminState, json } from '../_shared.js';

// GET /api/asks : list (private posts hidden unless admin)
export async function onRequestGet({ request, env }) {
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

// POST /api/asks : new post
export async function onRequestPost({ request, env }) {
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

// DELETE /api/asks?id=... : admin only
export async function onRequestDelete({ request, env }) {
  if (adminState(request, env) !== 'ok') return json({ error: '관리자만 지울 수 있어요.' }, 403);
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return json({ error: 'id가 없어요.' }, 400);
  await env.DB.prepare('DELETE FROM asks WHERE id = ?').bind(id).run();
  return json({ ok: true });
}
