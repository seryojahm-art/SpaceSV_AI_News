import { ADMIN_UID } from './firebase-config.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const auth = getAuth();
let panel;
let busy = false;

function ensurePanel() {
  const overview = document.querySelector('.creator-overview');
  if (!overview || document.getElementById('siteHealthPanel')) return;
  panel = document.createElement('section');
  panel.id = 'siteHealthPanel';
  panel.className = 'panel-card site-health-panel';
  panel.innerHTML = `
    <div class="site-health-head">
      <div><div class="eyebrow">LIVE PROJECT MONITOR</div><h2>Состояние сайтов</h2><p class="muted">Проверка доступности публичных страниц и готовности серверной части.</p></div>
      <button id="siteHealthRefresh" class="secondary-button" type="button">↻ Проверить сейчас</button>
    </div>
    <div id="siteHealthResults" class="site-health-results" aria-live="polite"><p class="analytics-empty">Нажми «Проверить сейчас», чтобы получить актуальные данные.</p></div>
    <p id="siteHealthChecked" class="site-health-footnote">Проверки выполняются по запросу и не собирают данные посетителей.</p>
  `;
  overview.insertAdjacentElement('afterend', panel);
  panel.querySelector('#siteHealthRefresh').addEventListener('click', runCheck);
}

function render(results, apiReady, checkedAt) {
  const target = document.getElementById('siteHealthResults');
  if (!target) return;
  target.replaceChildren();
  const all = [...results, { id: 'api', name: 'Firebase / серверные проверки', ok: apiReady, status: apiReady ? 'READY' : 'NOT CONFIGURED', elapsedMs: null }];
  for (const item of all) {
    const row = document.createElement('article');
    row.className = 'site-health-row';
    const dot = document.createElement('span');
    dot.className = 'site-health-dot ' + (item.ok ? 'is-online' : 'is-offline');
    const copy = document.createElement('div');
    copy.className = 'site-health-copy';
    const name = document.createElement('b');
    name.textContent = item.name;
    const detail = document.createElement('span');
    detail.textContent = item.id === 'api'
      ? (item.ok ? 'Основные параметры сервера настроены' : 'Не все обязательные переменные настроены')
      : (item.ok ? `HTTP ${item.status} · ${item.elapsedMs} мс` : `${item.error || 'HTTP ' + (item.status ?? '—')} · ${item.elapsedMs} мс`);
    copy.append(name, detail);
    const state = document.createElement('strong');
    state.className = item.ok ? 'health-state online' : 'health-state offline';
    state.textContent = item.ok ? 'РАБОТАЕТ' : 'ПРОБЛЕМА';
    row.append(dot, copy, state);
    target.append(row);
  }
  const stamp = document.getElementById('siteHealthChecked');
  if (stamp) stamp.textContent = 'Последняя проверка: ' + new Date(checkedAt).toLocaleString() + ' · Только технические статусы, без отслеживания посетителей.';
}

async function runCheck() {
  if (busy || auth.currentUser?.uid !== ADMIN_UID) return;
  busy = true;
  const button = document.getElementById('siteHealthRefresh');
  const target = document.getElementById('siteHealthResults');
  if (button) { button.disabled = true; button.textContent = 'Проверяем…'; }
  if (target) target.textContent = 'Проверяем доступность сайтов…';
  try {
    const token = await auth.currentUser.getIdToken();
    const response = await fetch('/api/site-health', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Не удалось выполнить проверку.');
    render(data.sites || [], data.apiReady, data.checkedAt || new Date().toISOString());
  } catch (error) {
    if (target) target.textContent = error.message || 'Ошибка проверки. Попробуй ещё раз.';
  } finally {
    busy = false;
    if (button) { button.disabled = false; button.textContent = '↻ Проверить сейчас'; }
  }
}

onAuthStateChanged(auth, user => {
  if (user?.uid === ADMIN_UID) {
    ensurePanel();
  } else {
    document.getElementById('siteHealthPanel')?.remove();
  }
});
