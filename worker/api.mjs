const respond = (value, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const collections = ['routines', 'sessions', 'meals', 'products', 'recipes', 'weights', 'estimates'];

export async function api(request, env) {
  const url = new URL(request.url);
  const user = request.headers.get('oai-authenticated-user-id');
  if (!user) return respond({ error: 'Entre na sua conta para acessar os registros.' }, 401);
  if (url.pathname === '/api/account' && request.method === 'GET') {
    return respond({ id: user, email: request.headers.get('oai-authenticated-user-email') || '' });
  }
  if (url.pathname !== '/api/state') return respond({ error: 'Recurso indisponível.' }, 404);
  if (request.method === 'GET') {
    const row = await env.DB.prepare('SELECT version, data FROM user_records WHERE user_id = ?').bind(user).first();
    return respond(row ? { version: row.version, data: JSON.parse(row.data) } : { version: 0, data: null });
  }
  if (request.method !== 'PUT') return respond({ error: 'Método indisponível.' }, 405);
  if (request.headers.get('Origin') !== url.origin) return respond({ error: 'Origem inválida.' }, 403);
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return respond({error:'Use JSON.'},415);
  if (+request.headers.get('Content-Length') > 4000000) return respond({error:'Limite de armazenamento por envio atingido.'},413);
  const text = await request.text();
  if (text.length > 4000000) return respond({error:'Limite de armazenamento por envio atingido.'},413);
  let body;
  try { body = JSON.parse(text); } catch { return respond({error:'JSON inválido.'},400); }
  const { version, data } = body;
  if (!Number.isSafeInteger(version) || version < 0 || !data || typeof data !== 'object' || !data.profile ||
      collections.some(name => !Array.isArray(data[name]) || data[name].length > 20000) || typeof data.complete !== 'object') {
    return respond({error:'Os registros enviados são inválidos.'},400);
  }
  const encoded = JSON.stringify(data);
  let result;
  if (version === 0) {
    result = await env.DB.prepare('INSERT INTO user_records (user_id, version, data, updated_at) VALUES (?, 1, ?, ?) ON CONFLICT(user_id) DO NOTHING')
      .bind(user, encoded, new Date().toISOString()).run();
  } else {
    result = await env.DB.prepare('UPDATE user_records SET version = version + 1, data = ?, updated_at = ? WHERE user_id = ? AND version = ?')
      .bind(encoded, new Date().toISOString(), user, version).run();
  }
  if (result.meta.changes !== 1) return respond({ error: 'Os registros foram atualizados em outro aparelho.' }, 409);
  return respond({version:version+1});
}
