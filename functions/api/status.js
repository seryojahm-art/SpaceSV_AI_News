import { json, requireAdmin } from './_auth.js';
import { firebaseConfig, ADMIN_UID, firebaseConfigured } from '../../public/firebase-config.js';

export async function onRequestGet() {
  // Match the same fallback configuration used by the real server-side token check.
  const configured = Boolean(
    firebaseConfigured &&
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    ADMIN_UID
  );
  return json({
    imageSearchReady: true,
    imageProvider: 'Wikimedia Commons',
    adminVerificationConfigured: configured,
    checks: {
      projectId: Boolean(firebaseConfig.projectId),
      adminUid: Boolean(ADMIN_UID),
      apiKey: Boolean(firebaseConfig.apiKey)
    }
  });
}

export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  return json({ ok: true, message: 'Серверная проверка Firebase и владельца прошла успешно.' });
}
