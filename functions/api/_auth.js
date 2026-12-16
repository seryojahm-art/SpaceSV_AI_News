export function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export async function requireAdmin(request, env) {
  const header = request.headers.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return { ok: false, response: json({ error: 'Требуется вход в аккаунт автора.' }, 401) };
  if (!env.FIREBASE_API_KEY || !env.FIREBASE_PROJECT_ID || !env.ADMIN_UID) {
    return { ok: false, response: json({ error: 'Серверная проверка администратора ещё не настроена.' }, 503) };
  }
  try {
    const verify = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(env.FIREBASE_API_KEY)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: token })
    });
    if (!verify.ok) return { ok: false, response: json({ error: 'Сессия недействительна. Войди снова.' }, 401) };
    const data = await verify.json();
    const user = data.users?.[0];
    if (!user || user.localId !== env.ADMIN_UID) return { ok: false, response: json({ error: 'Нет доступа к генерации: требуется аккаунт владельца.' }, 403) };
    return { ok: true, user };
  } catch {
    return { ok: false, response: json({ error: 'Не удалось проверить вход в Firebase.' }, 502) };
  }
}
