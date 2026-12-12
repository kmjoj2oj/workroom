import { hashPw, adminState, same, json } from '../../_shared.js';

// POST /api/asks/open {id, password} : open one private post
export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: '잘못된 요청이에요.' }, 400); }
  const row = await env.DB.prepare('SELECT title, body, private, salt, pw_hash FROM asks WHERE id = ?').bind(String(b.id || '')).first();
  if (!row) return json({ error: '없는 글이에요.' }, 404);
  if (!row.private || adminState(request, env) === 'ok') return json({ title: row.title, body: row.body });
  const { hash } = await hashPw(String(b.password || ''), row.salt);
  if (!same(hash, row.pw_hash)) return json({ error: '비밀번호가 맞지 않아요.' }, 403);
  return json({ title: row.title, body: row.body });
}
