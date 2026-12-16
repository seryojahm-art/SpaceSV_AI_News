import { json, requireAdmin } from './_auth.js';
export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  if (!env.AI_API_BASE_URL || !env.AI_API_KEY || !env.AI_MODEL) return json({ error: 'Текстовая ИИ-модель ещё не подключена в Cloudflare. Добавь AI_API_BASE_URL, AI_API_KEY и AI_MODEL.' }, 503);
  let input;
  try { input = await request.json(); } catch { return json({ error: 'Некорректный запрос.' }, 400); }
  const plan = input?.plan;
  if (!plan || typeof plan.description !== 'string' || !plan.description.trim() || plan.description.length > 5000) return json({ error: 'Добавь описание плана (до 5000 символов).' }, 400);

  const system = `You are the public announcement editor for the SpaceSV astronomy app. Turn only the supplied plan into a clear announcement. Do not invent features, release dates, technical capabilities, prices, guarantees, or availability. Clearly describe it as planned/upcoming unless the source explicitly says it has already shipped. Keep the tone exciting but honest. Create Russian, Armenian, and English versions. Create an image prompt for a polished cinematic astronomy-app concept illustration; it must be an illustrative concept, NOT a fake screenshot, NOT a mockup pretending to be the finished app, and contain no text or logos. Return ONLY valid JSON with keys title_ru, summary_ru, body_ru, title_en, summary_en, body_en, title_hy, summary_hy, body_hy, image_prompt. Each summary <= 240 characters and each body <= 1200 characters.`;
  const user = `Plan title: ${String(plan.title || '').slice(0,120)}\nTarget version/date: ${String(plan.version || 'Not specified').slice(0,80)}\nPlan details:\n${plan.description}`;
  const base = env.AI_API_BASE_URL.replace(/\/$/, '');
  try {
    const response = await fetch(`${base}/chat/completions`, {
      method: 'POST', headers: { 'Authorization': `Bearer ${env.AI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.AI_MODEL, temperature: 0.45, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] })
    });
    const payload = await response.json();
    if (!response.ok) return json({ error: payload.error?.message || `AI provider returned HTTP ${response.status}.` }, 502);
    let content = payload.choices?.[0]?.message?.content;
    if (Array.isArray(content)) content = content.map(part => part.text || '').join('\n');
    if (typeof content !== 'string') return json({ error: 'ИИ-провайдер вернул ответ в неизвестном формате.' }, 502);
    const cleaned = content.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const start = cleaned.indexOf('{'), end = cleaned.lastIndexOf('}');
    if (start < 0 || end <= start) return json({ error: 'ИИ не вернул корректный JSON. Попробуй ещё раз.' }, 502);
    const result = JSON.parse(cleaned.slice(start, end + 1));
    const required = ['title_ru','summary_ru','body_ru','title_en','summary_en','body_en','title_hy','summary_hy','body_hy','image_prompt'];
    for (const key of required) if (typeof result[key] !== 'string') return json({ error: `В ответе ИИ отсутствует поле ${key}.` }, 502);
    return json(result);
  } catch (error) {
    return json({ error: `Ошибка обращения к ИИ-провайдеру: ${error.message}` }, 502);
  }
}
