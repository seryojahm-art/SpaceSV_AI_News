import { json } from './_auth.js';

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
