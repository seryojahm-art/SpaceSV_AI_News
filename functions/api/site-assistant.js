import { json, requireAdmin } from './_auth.js';

const SYSTEM = `Ты — встроенный технический ИИ-помощник проекта SpaceSV. Помогай владельцу развивать SpaceSV, SpaceSV AI News, сайт, Android-приложение, Firebase и Cloudflare. Отвечай на языке пользователя (русский, армянский или английский), дружелюбно и понятно, пошагово. Пользователь может быть новичком: объясняй, куда нажимать и что должно появиться на экране.

Правила:
- Не выдумывай, что уже опубликовано, работает или настроено. Если не уверен — прямо скажи и предложи проверку.
- Не утверждай, что можешь сам войти в Cloudflare/Firebase или менять настройки, если это не сделано через доступный инструмент. Ты консультируешь и предлагаешь безопасные изменения.
- Никогда не проси присылать пароли, API-ключи, токены, секретные URL или другие секреты. Если они случайно вставлены, попроси удалить/сменить их и не повторяй.
- Не советуй отключать Firebase Security Rules, открывать админку всему интернету или публиковать секреты.
- Для кода давай цельный готовый фрагмент и указывай точный файл и место. Сначала уточняй текущую версию, если изменение может сломать существующую функцию.
- Сохраняй текущие функции SpaceSV, языки RU/HY/EN и дизайн; не предлагай удалять существующие разделы без явного запроса.
- Если вопрос не связан с SpaceSV, всё равно помоги кратко, но не притворяйся, что имеешь доступ к аккаунтам.
- Не публикуй приватные адреса панели, внутренние UID, токены и настройки проекта.
`;

export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;
  if (!env.AI_API_BASE_URL || !env.AI_API_KEY || !env.AI_MODEL) {
    return json({ error: 'ИИ-модель не подключена. В Cloudflare Worker добавь AI_API_BASE_URL, AI_API_KEY и AI_MODEL (секретный ключ — только в Secrets).' }, 503);
  }
  let input;
  try { input = await request.json(); } catch { return json({ error: 'Некорректный запрос.' }, 400); }
  const messages = input?.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 14) return json({ error: 'Отправь от 1 до 14 сообщений.' }, 400);
  const clean = [];
  for (const item of messages) {
    if (!item || !['user','assistant'].includes(item.role) || typeof item.content !== 'string') continue;
    const content = item.content.trim();
    if (!content || content.length > 4000) return json({ error: 'Одно сообщение должно содержать не более 4000 символов.' }, 400);
    clean.push({ role: item.role, content });
  }
  if (!clean.length || clean[clean.length - 1].role !== 'user') return json({ error: 'Последнее сообщение должно быть вопросом пользователя.' }, 400);
  const base = env.AI_API_BASE_URL.replace(/\/$/, '');
  try {
    const response = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.AI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.AI_MODEL, temperature: 0.35, messages: [{ role: 'system', content: SYSTEM }, ...clean] })
    });
    const payload = await response.json();
    if (!response.ok) return json({ error: payload.error?.message || `AI provider returned HTTP ${response.status}.` }, 502);
    let answer = payload.choices?.[0]?.message?.content;
    if (Array.isArray(answer)) answer = answer.map(part => part.text || '').join('\n');
    if (typeof answer !== 'string' || !answer.trim()) return json({ error: 'ИИ вернул пустой ответ. Попробуй ещё раз.' }, 502);
    return json({ answer: answer.trim().slice(0, 12000), model: env.AI_MODEL });
  } catch {
    return json({ error: 'Не удалось связаться с ИИ-провайдером. Проверь его настройки в Cloudflare.' }, 502);
  }
}
