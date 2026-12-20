import { firebaseConfig, ADMIN_UID } from '../../public/firebase-config.js';

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export async function requireAdmin(request, env) {
  const header = request.headers.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return { ok: false, response: json({ error: 'Требуется вход в аккаунт автора.' }, 401) };

  // Firebase web config and the owner UID are already present in the public client
  // config. Use them as defaults so the Worker does not fail solely because
  // duplicate optional Worker variables were never configured. Cloudflare
  // environment values may still override these defaults.
  const apiKey = env?.FIREBASE_API_KEY || firebaseConfig.apiKey;
  const projectId = env?.FIREBASE_PROJECT_ID || firebaseConfig.projectId;
  const adminUid = env?.ADMIN_UID || ADMIN_UID;

  if (!apiKey || !projectId || !adminUid) {
    return { ok: false, response: json({ error: 'Не найдены настройки Firebase для серверной проверки администратора.' }, 503) };
  }

  try {
    const verify = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: token })
    });
    if (!verify.ok) return { ok: false, response: json({ error: 'Сессия недействительна. Войди снова.' }, 401) };
    const data = await verify.json();
    const user = data.users?.[0];
    if (!user || user.localId !== adminUid) return { ok: false, response: json({ error: 'Нет доступа к панели: требуется аккаунт владельца.' }, 403) };
    return { ok: true, user };
  } catch {
    return { ok: false, response: json({ error: 'Не удалось проверить вход в Firebase.' }, 502) };
  }
}
