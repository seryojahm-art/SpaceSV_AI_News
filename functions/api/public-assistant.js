import { json } from './_auth.js';

const SYSTEM = `Ты — публичный ИИ-помощник SpaceSV. Помогай с астрономией, космосом, использованием сайта и приложением SpaceSV. Отвечай на языке пользователя. Объясняй дружелюбно, понятно и по шагам. Не утверждай, что имеешь доступ к аккаунтам или можешь сам менять сайты. Не проси пароли, токены или секретные ключи. Не раскрывай внутренние адреса админки, UID и секреты проекта. Если не знаешь актуальный статус функции, честно скажи, что это нужно проверить. Для вопросов о космосе давай научно корректные объяснения и отмечай неопределённость.`;

const ALLOWED = new Set(['https://spacesv.pages.dev', 'https://spacesv.lovable.app', 'https://spacesvai.seryojahm.workers.dev']);
const windows = new Map();

function cors(origin) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Vary': 'Origin'
  });
  if (ALLOWED.has(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');
  }
  return headers;
}

export async function onRequestOptions({ request }) {
  const origin = request.headers.get('Origin') || '';
  return new Response(null, { status: 204, headers: cors(origin) });
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin') || '';
  if (!ALLOWED.has(origin)) return json({ error: 'Источник запроса не разрешён.' }, 403);
  if (env.PUBLIC_AI_ENABLED !== 'true') return new Response(JSON.stringify({ error: 'Публичный ИИ-помощник пока не включён на сервере.' }), { status: 503, headers: cors(origin) });
  if (!env.AI_API_BASE_URL || !env.AI_API_KEY || !env.AI_MODEL) return new Response(JSON.stringify({ error: 'ИИ-модель пока не настроена.' }), { status: 503, headers: cors(origin) });

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const now = Date.now();
  const prior = windows.get(ip) || [];
  const recent = prior.filter(time => now - time < 60000);
  if (recent.length >= 6) return new Response(JSON.stringify({ error: 'Слишком много запросов. Подожди минуту и попробуй снова.' }), { status: 429, headers: cors(origin) });
  recent.push(now);
  windows.set(ip, recent);
  if (windows.size > 5000) windows.clear();

  let input;
  try { input = await request.json(); } catch { return new Response(JSON.stringify({ error: 'Некорректный запрос.' }), { status: 400, headers: cors(origin) }); }
  const messages = input?.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 8) return new Response(JSON.stringify({ error: 'Недопустимая история диалога.' }), { status: 400, headers: cors(origin) });
  const clean = [];
  for (const item of messages) {
    if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') continue;
    const content = item.content.trim();
    if (!content || content.length > 2000) return new Response(JSON.stringify({ error: 'Сообщение слишком длинное (максимум 2000 символов).' }), { status: 400, headers: cors(origin) });
    clean.push({ role: item.role, content });
  }
  if (!clean.length || clean[clean.length - 1].role !== 'user') return new Response(JSON.stringify({ error: 'Добавь вопрос.' }), { status: 400, headers: cors(origin) });

  try {
    const base = env.AI_API_BASE_URL.replace(/\/$/, '');
    const response = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.AI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.AI_MODEL, temperature: 0.4, max_tokens: 900, messages: [{ role: 'system', content: SYSTEM }, ...clean] })
    });
    const payload = await response.json();
    if (!response.ok) return new Response(JSON.stringify({ error: 'ИИ-провайдер временно недоступен.' }), { status: 502, headers: cors(origin) });
    let answer = payload.choices?.[0]?.message?.content;
    if (Array.isArray(answer)) answer = answer.map(part => part.text || '').join('\n');
    if (typeof answer !== 'string' || !answer.trim()) return new Response(JSON.stringify({ error: 'ИИ вернул пустой ответ.' }), { status: 502, headers: cors(origin) });
    return new Response(JSON.stringify({ answer: answer.trim().slice(0, 6000) }), { status: 200, headers: cors(origin) });
  } catch {
    return new Response(JSON.stringify({ error: 'Не удалось связаться с ИИ. Попробуй позже.' }), { status: 502, headers: cors(origin) });
  }
}
