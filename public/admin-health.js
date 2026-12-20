import { ADMIN_UID } from './firebase-config.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const auth = getAuth();
let healthPanel;
let analyticsPanel;
let projectLinksPanel;
let healthBusy = false;
let analyticsBusy = false;

const SITE_INFO = [
  { id: 'spacesv', name: 'Основной сайт', host: 'spacesv.pages.dev', url: 'https://spacesv.pages.dev/' },
  { id: 'lovable', name: 'Lovable', host: 'spacesv.lovable.app', url: 'https://spacesv.lovable.app/' },
  { id: 'aiNews', name: 'Новостной центр', host: 'spacesvai.pages.dev', url: 'https://spacesvai.pages.dev/' }
];

function addAnalyticsStyles() {
  if (document.getElementById('spacesvAnalyticsStyles')) return;
  const style = document.createElement('style');
  style.id = 'spacesvAnalyticsStyles';
  style.textContent = `

    .site-links-panel{margin:18px 0}
    .site-links-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px}
    .site-links-head h2{font-size:17px;margin:0 0 5px;color:#f0f5ff}
    .site-links-head p{font-size:12px;color:#aaa6c7;margin:0;line-height:1.5}
    .site-links-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    .site-link-card{display:flex;align-items:center;gap:11px;min-width:0;padding:14px;border:1px solid #343955;border-radius:14px;background:linear-gradient(145deg,#171d33,#111629);color:#f5f2ff;text-decoration:none;transition:transform .18s,border-color .18s}
    .site-link-card:hover{transform:translateY(-2px);border-color:#7e77c7}
    .site-link-icon{display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:12px;background:rgba(130,117,241,.15);border:1px solid rgba(150,140,255,.24);color:#bdb3ff;font-size:16px}
    .site-link-copy{display:block;min-width:0}
    .site-link-copy b,.site-link-copy span{display:block;overflow-wrap:anywhere}
    .site-link-copy b{font-size:12px;margin-bottom:4px}
    .site-link-copy span{font-size:10px;color:#aaa6c7}
\n    .site-analytics-panel{margin-top:22px}
    .site-analytics-toolbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:18px 0}
    .site-analytics-toolbar label{color:#aaa4c4;font-size:13px}
    .site-analytics-toolbar select{background:#111629;color:#f5f2ff;border:1px solid #3e4262;border-radius:10px;padding:10px 13px}
    .site-analytics-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0}
    .site-analytics-kpi{padding:17px;border:1px solid #343955;border-radius:15px;background:linear-gradient(145deg,#171d33,#111629)}
    .site-analytics-kpi span{display:block;color:#aaa6c7;font-size:12px}
    .site-analytics-kpi b{display:block;color:#fff;font-size:27px;margin-top:5px}
    .site-analytics-section{margin-top:20px}
    .site-analytics-section h3{font-size:15px;margin:0 0 12px;color:#e9e5ff}
    .site-analytics-sites{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
    .site-analytics-site{padding:14px;border:1px solid #343955;border-radius:14px;background:#111629;min-width:0}
    .site-analytics-site a{color:#b8a4ff;text-decoration:none;font-size:12px;overflow-wrap:anywhere}
    .site-analytics-site b{display:block;font-size:23px;margin:8px 0 2px}
    .site-analytics-site span{display:block;color:#aaa6c7;font-size:12px}
    .site-analytics-chart{display:flex;align-items:flex-end;gap:4px;min-height:132px;padding:12px 6px 0;border-bottom:1px solid #343955;overflow:hidden}
    .site-analytics-bar-wrap{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:120px;gap:5px}
    .site-analytics-bar{width:100%;max-width:18px;min-height:3px;border-radius:5px 5px 0 0;background:linear-gradient(180deg,#8f79f6,#36b8d5)}
    .site-analytics-bar-date{font-size:9px;color:#9690b2;white-space:nowrap}
    .site-analytics-lists{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
    .site-analytics-list{padding:14px;border:1px solid #343955;border-radius:14px;background:#111629;min-width:0}
    .site-analytics-list-row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid #252b43;font-size:12px}
    .site-analytics-list-row:last-child{border-bottom:0}
    .site-analytics-list-row span{color:#c9c4dc;overflow-wrap:anywhere}
    .site-analytics-list-row b{color:#fff;white-space:nowrap}
    .site-analytics-note{color:#a8a2c1;font-size:12px;line-height:1.5;margin-top:14px}
    .site-analytics-message{padding:13px 15px;border:1px solid #715d3a;background:#282116;color:#f1d8a5;border-radius:12px;font-size:13px;line-height:1.5;white-space:pre-wrap}
    .site-analytics-empty{color:#aaa6c7;font-size:13px;padding:10px 0}
    @media(max-width:900px){.site-analytics-sites{grid-template-columns:repeat(2,minmax(0,1fr))}.site-links-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}\n    @media(max-width:700px){.site-analytics-sites{grid-template-columns:1fr}.site-links-grid{grid-template-columns:1fr}.site-analytics-lists{grid-template-columns:1fr}.site-analytics-kpi b{font-size:23px}}
  `;
  document.head.append(style);
}

function node(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined) item.textContent = String(text);
  return item;
}


const PROJECT_LINKS = [
  { name: 'Основной сайт', host: 'spacesv.pages.dev', url: 'https://spacesv.pages.dev/', icon: '✦' },
  { name: 'Lovable', host: 'spacesv.lovable.app', url: 'https://spacesv.lovable.app/', icon: '◈' },
  { name: 'Новостной центр', host: 'spacesvai.pages.dev', url: 'https://spacesvai.pages.dev/', icon: '✧' }
];

function ensureProjectLinksPanel() {
  const overview = document.querySelector('.creator-overview');
  if (!overview || document.getElementById('siteProjectLinksPanel')) return;
  projectLinksPanel = node('section', 'panel-card site-links-panel');
  projectLinksPanel.id = 'siteProjectLinksPanel';
  const head = node('div', 'site-links-head');
  const heading = node('div');
  heading.append(node('h2', '', 'Быстрый доступ к проекту'));
  heading.append(node('p', '', 'Все официальные сайты SpaceSV в одном месте.'));
  head.append(heading, node('span', 'secure-pill', 'PROJECT HUB'));
  const grid = node('div', 'site-links-grid');
  for (const site of PROJECT_LINKS) {
    const link = node('a', 'site-link-card');
    link.href = site.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const icon = node('span', 'site-link-icon', site.icon);
    const copy = node('span', 'site-link-copy');
    copy.append(node('b', '', site.name), node('span', '', site.host));
    link.append(icon, copy);
    grid.append(link);
  }
  projectLinksPanel.append(head, grid);
  overview.insertAdjacentElement('afterend', projectLinksPanel);
}

function ensureHealthPanel() {
  const overview = projectLinksPanel || document.querySelector('.creator-overview');
  if (!overview || document.getElementById('siteHealthPanel')) return;
  healthPanel = node('section', 'panel-card site-health-panel');
  healthPanel.id = 'siteHealthPanel';
  healthPanel.innerHTML = `
    <div class="site-health-head">
      <div><div class="eyebrow">LIVE PROJECT MONITOR</div><h2>Состояние сайтов</h2><p class="muted">Проверка доступности всех трёх публичных сайтов.</p></div>
      <button id="siteHealthRefresh" class="secondary-button" type="button">↻ Проверить сейчас</button>
    </div>
    <div id="siteHealthResults" class="site-health-results" aria-live="polite"><p class="analytics-empty">Подготовка проверки…</p></div>
    <p id="siteHealthChecked" class="site-health-footnote">Проверки выполняются по запросу и не собирают данные посетителей.</p>
  `;
  overview.insertAdjacentElement('afterend', healthPanel);
  healthPanel.querySelector('#siteHealthRefresh').addEventListener('click', runHealthCheck);
}

function ensureAnalyticsPanel() {
  if (document.getElementById('siteAnalyticsPanel')) return;
  const anchor = healthPanel || document.querySelector('.creator-overview');
  if (!anchor) return;
  addAnalyticsStyles();
  analyticsPanel = node('section', 'panel-card site-analytics-panel');
  analyticsPanel.id = 'siteAnalyticsPanel';
  analyticsPanel.innerHTML = `
    <div class="site-health-head">
      <div><div class="eyebrow">UNIFIED WEB ANALYTICS</div><h2>Статистика всех сайтов</h2><p class="muted">Cloudflare Web Analytics собирает данные нового Pages-сайта. Для Lovable нативная аналитика платформы существует отдельно; Cloudflare-счётчик в сам проект пока не установлен.</p></div>
      <div class="site-analytics-toolbar">
        <label for="siteAnalyticsSite">Сайт</label>
        <select id="siteAnalyticsSite"><option value="all">Все сайты</option><option value="spacesv">SpaceSV — основной</option><option value="lovable">Lovable</option><option value="aiNews">Новостной центр</option></select>
        <label for="siteAnalyticsRange">Период</label>
        <select id="siteAnalyticsRange"><option value="7">7 дней</option><option value="30">30 дней</option><option value="90">90 дней</option></select>
        <button id="siteAnalyticsRefresh" class="secondary-button" type="button">↻ Обновить</button>
      </div>
    </div>
    <div id="siteAnalyticsMessage" class="site-analytics-message">Проверяем подключение аналитики…</div>
    <div id="siteAnalyticsContent" hidden>
      <div id="siteAnalyticsKpis" class="site-analytics-kpis"></div>
      <div class="site-analytics-section"><h3>По каждому сайту</h3><div id="siteAnalyticsSites" class="site-analytics-sites"></div></div>
      <div class="site-analytics-section"><h3>Запросы Pages и API</h3><div id="siteWorkerMetrics" class="site-analytics-sites"></div></div>
      <div class="site-analytics-section"><h3>Просмотры по дням</h3><div id="siteAnalyticsChart" class="site-analytics-chart"></div></div>
      <div class="site-analytics-section"><h3>Популярные страницы и источники</h3><div id="siteAnalyticsLists" class="site-analytics-lists"></div></div>
      <p id="siteAnalyticsNote" class="site-analytics-note"></p>
    </div>
  `;
  anchor.insertAdjacentElement('afterend', analyticsPanel);
  analyticsPanel.querySelector('#siteAnalyticsRefresh').addEventListener('click', runAnalytics);
  analyticsPanel.querySelector('#siteAnalyticsRange').addEventListener('change', runAnalytics);
  analyticsPanel.querySelector('#siteAnalyticsSite').addEventListener('change', runAnalytics);
}

function formatNumber(value) {
  return new Intl.NumberFormat('ru-RU').format(Number(value) || 0);
}
function setAnalyticsMessage(text, error = false) {
  const target = document.getElementById('siteAnalyticsMessage');
  if (!target) return;
  target.textContent = text;
  target.style.borderColor = error ? '#9c4d61' : '';
  target.style.background = error ? '#2a1721' : '';
  target.style.color = error ? '#ffc3ce' : '';
}
function renderHealth(results, apiReady, checkedAt) {
  const target = document.getElementById('siteHealthResults');
  if (!target) return;
  target.replaceChildren();
  const all = [...results, { id: 'api', name: 'Firebase / серверные проверки', ok: apiReady, status: apiReady ? 'READY' : 'NOT CONFIGURED', elapsedMs: null }];
  for (const item of all) {
    const row = node('article', 'site-health-row');
    const dot = node('span', 'site-health-dot ' + (item.ok ? 'is-online' : 'is-offline'));
    const copy = node('div', 'site-health-copy');
    copy.append(node('b', '', item.name));
    copy.append(node('span', '', item.id === 'api'
      ? (item.ok ? 'Основные параметры сервера настроены' : 'Не все обязательные переменные настроены')
      : (item.ok ? `HTTP ${item.status} · ${item.elapsedMs} мс` : `${item.error || 'HTTP ' + (item.status ?? '—')} · ${item.elapsedMs} мс`)));
    const state = node('strong', 'health-state ' + (item.ok ? 'online' : 'offline'), item.ok ? 'РАБОТАЕТ' : 'ПРОБЛЕМА');
    row.append(dot, copy, state);
    target.append(row);
  }
  const stamp = document.getElementById('siteHealthChecked');
  if (stamp) stamp.textContent = 'Последняя проверка: ' + new Date(checkedAt).toLocaleString('ru-RU') + ' · Технические статусы, без отслеживания посетителей.';
}

async function runHealthCheck() {
  if (healthBusy || auth.currentUser?.uid !== ADMIN_UID) return;
  healthBusy = true;
  const button = document.getElementById('siteHealthRefresh');
  const target = document.getElementById('siteHealthResults');
  if (button) { button.disabled = true; button.textContent = 'Проверяем…'; }
  if (target) target.textContent = 'Проверяем доступность сайтов…';
  try {
    const token = await auth.currentUser.getIdToken();
    const response = await fetch('/api/site-health', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Не удалось выполнить проверку.');
    renderHealth(data.sites || [], data.apiReady, data.checkedAt || new Date().toISOString());
  } catch (error) {
    if (target) target.textContent = error.message || 'Ошибка проверки. Попробуй ещё раз.';
  } finally {
    healthBusy = false;
    if (button) { button.disabled = false; button.textContent = '↻ Проверить сейчас'; }
  }
}

function renderList(target, title, rows, labelForKey = value => value) {
  const box = node('div', 'site-analytics-list');
  box.append(node('h3', '', title));
  if (!rows?.length) {
    box.append(node('p', 'site-analytics-empty', 'Пока нет данных.'));
  } else {
    for (const row of rows) {
      const line = node('div', 'site-analytics-list-row');
      line.append(node('span', '', labelForKey(row.key)));
      line.append(node('b', '', formatNumber(row.count ?? row.pageViews)));
      box.append(line);
    }
  }
  target.append(box);
}

function renderAnalytics(data) {
  const content = document.getElementById('siteAnalyticsContent');
  const message = document.getElementById('siteAnalyticsMessage');
  if (!content || !message) return;
  if (!data.configured) {
    content.hidden = true;
    const missing = Array.isArray(data.missing) ? data.missing : [];
    if (missing.length) {
      setAnalyticsMessage(
        'Cloudflare Worker пока не видит следующие настройки: ' + missing.join(', ') +
        '. Проверь, что значения сохранены именно в Worker spacesvai и опубликована новая версия Worker. Не отправляй сюда сами значения токена или Account ID.'
      );
    } else {
      setAnalyticsMessage(
        'Серверные настройки найдены не полностью. Обнови страницу панели и нажми «Обновить». Если сообщение останется, проверь настройки Worker spacesvai.'
      );
    }
    return;
  }
  if (data.error) {
    content.hidden = true;
    setAnalyticsMessage(data.error + (data.diagnostic ? '\n' + data.diagnostic : ''), true);
    return;
  }
  message.hidden = true;
  content.hidden = false;
  const kpis = document.getElementById('siteAnalyticsKpis');
  kpis.replaceChildren();
  const incomplete = (Array.isArray(data.summary?.sitesWithoutData) ? data.summary.sitesWithoutData.length : Number(data.summary?.sitesWithoutData || 0)) > 0;
  const cards = [
    [incomplete ? 'Просмотры страниц (частичные данные)' : 'Просмотры страниц', data.summary?.pageViews ?? 0],
    [incomplete ? 'Визиты Cloudflare (частичные данные)' : 'Визиты Cloudflare', data.summary?.visits ?? 0],
    ...((data.selectedSite === 'all' || data.selectedSite === 'aiNews') ? [
      ['Worker-запросы новостного центра', data.workerMetrics?.available ? data.workerMetrics.requests : '—'],
      ['Ошибки выполнения Worker', data.workerMetrics?.available ? data.workerMetrics.errors : '—']
    ] : [])
  ];
  for (const [label, value] of cards) {
    const card = node('div', 'site-analytics-kpi');
    card.append(node('span', '', label), node('b', '', formatNumber(value)));
    kpis.append(card);
  }

  const sites = document.getElementById('siteAnalyticsSites');
  sites.replaceChildren();
  for (const site of data.sites || []) {
    const card = node('div', 'site-analytics-site');
    const link = node('a', '', site.name);
    link.href = site.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    card.append(link, node('b', '', site.hasData ? formatNumber(site.pageViews) : 'Нет данных'));
    card.append(node('span', '', site.host));
    card.append(node('span', '', site.hasData ? `Визиты Cloudflare: ${formatNumber(site.visits)}` : (site.id === 'lovable' ? 'Счётчик Cloudflare ещё не установлен в приложении; встроенная аналитика Lovable работает отдельно.' : 'Cloudflare Web Analytics пока не передал данные. Это не означает ноль реальных посетителей.')));
    sites.append(card);
  }


  const workerTarget = document.getElementById('siteWorkerMetrics');
  const workerSection = workerTarget?.closest('.site-analytics-section');
  if (workerSection) workerSection.hidden = data.selectedSite !== 'all' && data.selectedSite !== 'aiNews';
  if (workerTarget && !workerSection?.hidden) {
    workerTarget.replaceChildren();
    const allMetrics = data.workerMetricsBySite || { aiNews: data.workerMetrics };
    const labels = { spacesv: 'Основной сайт · Pages', aiNews: 'Новостной центр · Pages', aiNewsApi: 'API новостного центра · Worker' };
    const visibleMetrics = Object.entries(allMetrics).filter(([siteId]) => data.selectedSite !== 'aiNews' || siteId === 'aiNews' || siteId === 'aiNewsApi');
    for (const [siteId, metrics] of visibleMetrics) {
      const card = node('div', 'site-analytics-site');
      card.append(node('b', '', metrics?.available ? formatNumber(metrics.requests) : 'Нет данных'));
      card.append(node('span', '', labels[siteId] || metrics?.scriptName || siteId));
      if (metrics?.available) {
        card.append(node('span', '', `Ошибки выполнения: ${formatNumber(metrics.errors)}`));
        card.append(node('span', '', `Подзапросы: ${formatNumber(metrics.subrequests)}`));
        card.append(node('span', '', `Период: ${metrics.period.start} — ${metrics.period.end}`));
        if (metrics.note) card.append(node('span', '', metrics.note));
      } else {
        card.append(node('span', '', metrics?.reason || 'Источник не подключён.'));
      }
      workerTarget.append(card);
    }
  }

  const chart = document.getElementById('siteAnalyticsChart');
  chart.replaceChildren();
  const daily = data.daily || [];
  const filteredDaily = daily.filter(item => !data.selectedSite || data.selectedSite === 'all' || item.host === (SITE_INFO.find(site => site.id === data.selectedSite)?.host));
  const dailyByDate = new Map();
  for (const item of filteredDaily) dailyByDate.set(item.date, (dailyByDate.get(item.date) || 0) + (Number(item.pageViews) || 0));
  const visibleDaily = [...dailyByDate.entries()].map(([date, pageViews]) => ({ date, pageViews })).sort((a, b) => a.date.localeCompare(b.date));
  const max = Math.max(1, ...visibleDaily.map(item => Number(item.pageViews) || 0));
  if (!visibleDaily.length) chart.append(node('p', 'site-analytics-empty', 'Нет данных просмотров для выбранного сайта за этот период.'));
  for (const item of visibleDaily) {
    const wrap = node('div', 'site-analytics-bar-wrap');
    const bar = node('div', 'site-analytics-bar');
    bar.style.height = Math.max(3, Math.round((Number(item.pageViews) / max) * 104)) + 'px';
    bar.title = `${item.date}: ${formatNumber(item.pageViews)} просмотров`;
    wrap.append(bar, node('span', 'site-analytics-bar-date', String(item.date).slice(5)));
    chart.append(wrap);
  }

  const lists = document.getElementById('siteAnalyticsLists');
  lists.replaceChildren();
  renderList(lists, 'Популярные страницы', data.topPages || [], item => `${item.host}${item.path}`);
  renderList(lists, 'Источники переходов', data.referrers || []);
  renderList(lists, 'Страны', data.countries || []);
  renderList(lists, 'Устройства', data.devices || []);
  renderList(lists, 'Браузеры', data.browsers || []);
  renderList(lists, 'Операционные системы', data.systems || []);
  const withData = Number(data.summary?.sitesWithData || 0);
  const withoutData = Array.isArray(data.summary?.sitesWithoutData) ? data.summary.sitesWithoutData.length : Number(data.summary?.sitesWithoutData || 0);
  document.getElementById('siteAnalyticsNote').textContent =
    `Период: ${data.period?.start || '—'} — ${data.period?.end || '—'}. Источник: Cloudflare Web Analytics. Данные получены для ${withData} из ${(data.sites || []).length} выбранных сайтов; итоговые суммы не включают домены без данных. «Визиты» не равны уникальным людям. Уникальные посетители, HTTP-трафик и HTTP 4xx/5xx здесь не рассчитываются. Нативная статистика Lovable загружается отдельно из Lovable Analytics; Cloudflare не видит внутреннюю статистику этой платформы. ${withoutData ? 'Часть сайтов пока не передаёт данные Cloudflare.' : ''}`;
}

async function runAnalytics() {
  if (analyticsBusy || auth.currentUser?.uid !== ADMIN_UID) return;
  analyticsBusy = true;
  const button = document.getElementById('siteAnalyticsRefresh');
  const message = document.getElementById('siteAnalyticsMessage');
  if (button) { button.disabled = true; button.textContent = 'Загружаем…'; }
  if (message) { message.hidden = false; setAnalyticsMessage('Загружаем агрегированную статистику…'); }
  try {
    const token = await auth.currentUser.getIdToken();
    const selectedRange = Number(document.getElementById('siteAnalyticsRange')?.value);
    const rangeDays = [7, 30, 90].includes(selectedRange) ? selectedRange : 7;
    const siteId = document.getElementById('siteAnalyticsSite')?.value || 'all';
    const response = await fetch('/api/site-analytics', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ rangeDays, siteId })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Не удалось загрузить статистику.');
    renderAnalytics(data);
  } catch (error) {
    setAnalyticsMessage(error.message || 'Не удалось загрузить статистику.', true);
  } finally {
    analyticsBusy = false;
    if (button) { button.disabled = false; button.textContent = '↻ Обновить'; }
  }
}

onAuthStateChanged(auth, user => {
  if (user?.uid === ADMIN_UID) {
    ensureProjectLinksPanel();
    ensureHealthPanel();
    ensureAnalyticsPanel();
    runHealthCheck();
    runAnalytics();
  } else {
    document.getElementById('siteProjectLinksPanel')?.remove();
    document.getElementById('siteHealthPanel')?.remove();
    document.getElementById('siteAnalyticsPanel')?.remove();
    projectLinksPanel = null;
    healthPanel = null;
    analyticsPanel = null;
  }
});
