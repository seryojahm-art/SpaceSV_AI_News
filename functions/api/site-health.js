import { json, requireAdmin } from './_auth.js';
import { firebaseConfig, ADMIN_UID, firebaseConfigured } from '../../public/firebase-config.js';

const TARGETS = [
  { id: 'spacesv', name: 'SpaceSV — основной сайт', url: 'https://spacesv.pages.dev/' },
  { id: 'lovable', name: 'SpaceSV — Lovable', url: 'https://spacesv.lovable.app/' },
  { id: 'aiNews', name: 'SpaceSV — новостной центр', url: 'https://spacesvai.seryojahm.workers.dev/' }
];

async function checkSite(site) {
  const started = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(site.url, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'Range': 'bytes=0-0', 'User-Agent': 'SpaceSV-Private-Site-Monitor/1.0' },
      signal: controller.signal
    });
    try { await response.body?.cancel(); } catch {}
    return { id: site.id, name: site.name, url: site.url, ok: response.ok, status: response.status, elapsedMs: Date.now() - started };
  } catch (error) {
    return {
      id: site.id, name: site.name, url: site.url, ok: false, status: null,
      elapsedMs: Date.now() - started,
      error: error?.name === 'AbortError' ? 'Превышено время ожидания' : 'Сайт не ответил'
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  const sites = await Promise.all(TARGETS.map(checkSite));
  const apiReady = Boolean(firebaseConfigured && firebaseConfig.apiKey && firebaseConfig.projectId && ADMIN_UID);
  return json({ checkedAt: new Date().toISOString(), sites, apiReady });
}
