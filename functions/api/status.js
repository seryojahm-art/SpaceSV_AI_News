import { json, requireAdmin } from './_auth.js';

export async function onRequestGet({ env } = {}) {
  const checks = {
    projectId: Boolean(env?.FIREBASE_PROJECT_ID),
    adminUid: Boolean(env?.ADMIN_UID),
    apiKey: Boolean(env?.FIREBASE_API_KEY)
  };
  return json({
    imageSearchReady: true,
    imageProvider: 'Wikimedia Commons',
    adminVerificationConfigured: Object.values(checks).every(Boolean),
    checks
  });
}

export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  return json({ ok: true, message: 'Серверная проверка Firebase и владельца прошла успешно.' });
}
