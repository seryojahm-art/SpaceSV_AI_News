import { json, requireAdmin } from './_auth.js';
export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  if (!env.IMAGE_API_BASE_URL || !env.IMAGE_API_KEY || !env.IMAGE_MODEL) return json({ error: 'Генерация изображений ещё не подключена. Добавь IMAGE_API_BASE_URL, IMAGE_API_KEY и IMAGE_MODEL в Cloudflare.' }, 503);
  let input;
  try { input = await request.json(); } catch { return json({ error: 'Некорректный запрос.' }, 400); }
  const prompt = typeof input?.prompt === 'string' ? input.prompt.trim().slice(0,3000) : '';
  if (!prompt) return json({ error: 'Не найдено описание иллюстрации.' }, 400);
  const base = env.IMAGE_API_BASE_URL.replace(/\/$/, '');
  try {
    const response = await fetch(`${base}/images/generations`, {
      method: 'POST', headers: { 'Authorization': `Bearer ${env.IMAGE_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.IMAGE_MODEL, prompt: `${prompt}. This is a conceptual illustration of a planned feature, not a real screenshot of released software. No text, no interface labels, no fake product claims.`, size: '1024x1024', n: 1, response_format: 'b64_json' })
    });
    const payload = await response.json();
    if (!response.ok) return json({ error: payload.error?.message || `Image provider returned HTTP ${response.status}.` }, 502);
    const image = payload.data?.[0];
    if (image?.b64_json) return json({ dataUrl: `data:image/png;base64,${image.b64_json}` });
    if (image?.url) return json({ url: image.url });
    return json({ error: 'Провайдер не вернул изображение в ожидаемом формате.' }, 502);
  } catch (error) {
    return json({ error: `Ошибка генерации изображения: ${error.message}` }, 502);
  }
}
