import { json, requireAdmin } from './_auth.js';

const allowed = /^(CC0|CC BY(?:-SA)?(?: [1-4]\.0)?|Public domain|Public Domain Mark)$/i;

export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  let input;
  try { input = await request.json(); } catch { return json({ error: 'Некорректный запрос.' }, 400); }
  const title = typeof input?.title === 'string' ? input.title.trim().slice(0, 140) : '';
  const body = typeof input?.text === 'string' ? input.text.trim().slice(0, 5000) : '';
  if (!title || !body) return json({ error: 'Добавь заголовок и текст новости.' }, 400);
  const terms = (title + ' ' + body.slice(0, 500)).replace(/[^\p{L}\p{N}\s-]/gu, ' ').split(/\s+/).filter(w => w.length > 3).slice(0, 8).join(' ');
  const api = new URL('https://commons.wikimedia.org/w/api.php');
  api.search = new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrsearch: 'filetype:bitmap ' + terms,
    gsrnamespace: '6', gsrlimit: '15', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '1200'
  }).toString();
  try {
    const response = await fetch(api, { headers: { 'User-Agent': 'SpaceSV-AINews/1.0 (news image search)' } });
    if (!response.ok) return json({ error: 'Сервис поиска фотографий временно недоступен.' }, 502);
    const data = await response.json();
    const pages = Object.values(data.query?.pages || {});
    for (const page of pages) {
      const info = page.imageinfo?.[0];
      const meta = info?.extmetadata || {};
      const license = (meta.LicenseShortName?.value || meta.UsageTerms?.value || '').replace(/<[^>]*>/g, '').trim();
      if (!info?.thumburl || !allowed.test(license)) continue;
      const artist = (meta.Artist?.value || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').slice(0, 250);
      return json({ url: info.thumburl, pageUrl: info.descriptionurl || 'https://commons.wikimedia.org/', license, artist });
    }
    return json({ error: 'Не нашлось фото с подходящей свободной лицензией. Попробуй уточнить заголовок.' }, 404);
  } catch {
    return json({ error: 'Не удалось связаться с Wikimedia Commons.' }, 502);
  }
}
