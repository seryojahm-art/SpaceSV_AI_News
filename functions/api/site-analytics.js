import { json, requireAdmin } from './_auth.js';

const SITES = [
  { id: 'spacesv', name: 'SpaceSV — основной сайт', host: 'spacesv.pages.dev', url: 'https://spacesv.pages.dev/' },
  { id: 'lovable', name: 'SpaceSV — Lovable', host: 'spacesv.lovable.app', url: 'https://spacesv.lovable.app/' },
  { id: 'aiNews', name: 'SpaceSV — новостной центр', host: 'spacesvai.pages.dev', url: 'https://spacesvai.pages.dev/' }
];
const ALLOWED_HOSTS = new Set(SITES.map(site => site.host));

const QUERY = `
query SpaceSVWebAnalytics($account: String!, $start: Date!, $end: Date!) {
  viewer {
    accounts(filter: { accountTag: $account }) {
      byHost: rumPageloadEventsAdaptiveGroups(
        limit: 50
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        sum { visits }
        dimensions { requestHost }
      }
      daily: rumPageloadEventsAdaptiveGroups(
        limit: 10000
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [date_ASC]
      ) {
        count
        dimensions { date requestHost }
      }
      topPages: rumPageloadEventsAdaptiveGroups(
        limit: 1000
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost requestPath }
      }
      referrers: rumPageloadEventsAdaptiveGroups(
        limit: 1000
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost refererHost }
      }
      countries: rumPageloadEventsAdaptiveGroups(
        limit: 1000
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost countryName }
      }
      devices: rumPageloadEventsAdaptiveGroups(
        limit: 1000
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost deviceType }
      }
      browsers: rumPageloadEventsAdaptiveGroups(
        limit: 1000
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost userAgentBrowser }
      }
      systems: rumPageloadEventsAdaptiveGroups(
        limit: 1000
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost userAgentOs }
      }
    }
  }
}`;


async function fetchWorkerMetrics(token, accountTag, start, end, scriptName) {
  const query = `
    query SpaceSVWorkerAnalytics($account: String!, $start: String!, $end: String!, $script: String!) {
      viewer {
        accounts(filter: { accountTag: $account }) {
          workersInvocationsAdaptive(
            limit: 1000
            filter: { scriptName: $script, datetime_geq: $start, datetime_leq: $end }
          ) {
            sum { requests errors subrequests }
            dimensions { datetime status scriptName }
          }
        }
      }
    }`;
  const response = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query,
      variables: {
        account: accountTag,
        start: new Date(start + 'T00:00:00.000Z').toISOString(),
        end: new Date(end + 'T23:59:59.999Z').toISOString(),
        script: scriptName
      }
    })
  });
  if (!response.ok) throw new Error('Workers Analytics HTTP ' + response.status);
  const payload = await response.json();
  if (payload.errors?.length) throw new Error('Workers Analytics GraphQL error');
  const rows = payload.data?.viewer?.accounts?.[0]?.workersInvocationsAdaptive;
  if (!rows || rows.length === 0) throw new Error('Workers Analytics returned no invocation rows for script ' + scriptName + ' in the selected period');
  const totals = { requests: 0, errors: 0, subrequests: 0 };
  const statuses = new Map();
  for (const row of rows) {
    totals.requests += number(row.sum?.requests);
    totals.errors += number(row.sum?.errors);
    totals.subrequests += number(row.sum?.subrequests);
    const status = row.dimensions?.status || 'unknown';
    statuses.set(status, (statuses.get(status) || 0) + number(row.sum?.requests));
  }
  return {
    available: true,
    scriptName,
    period: { start, end },
    ...totals,
    statuses: [...statuses.entries()].map(([key, count]) => ({ key, count })).sort((x, y) => y.count - x.count)
  };
}

function utcDate(daysAgo) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}
function number(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}
function sumBy(rows, keyFn) {
  const map = new Map();
  for (const row of rows || []) {
    const key = keyFn(row);
    if (!key) continue;
    map.set(key, (map.get(key) || 0) + number(row.count));
  }
  return [...map.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count);
}

export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  const token = env?.CF_ANALYTICS_API_TOKEN;
  const accountTag = env?.CF_ANALYTICS_ACCOUNT_TAG;
  if (!token || !accountTag) {
    return json({
      configured: false,
      missing: [
        ...(!token ? ['CF_ANALYTICS_API_TOKEN'] : []),
        ...(!accountTag ? ['CF_ANALYTICS_ACCOUNT_TAG'] : [])
      ],
      message: 'Подключи Cloudflare Web Analytics API в настройках Worker, чтобы видеть посещаемость.'
    });
  }

  let input = {};
  try { input = await request.json(); } catch {}
  const requestedRange = Number(input.rangeDays);
  const rangeDays = [7, 30, 90].includes(requestedRange) ? requestedRange : 7;
  const start = utcDate(rangeDays - 1);
  const end = utcDate(0);
  const requestedSite = String(input.siteId || 'all');
  const selectedSite = ['all', ...SITES.map(site => site.id)].includes(requestedSite) ? requestedSite : 'all';
  const selectedHosts = new Set(SITES.filter(site => selectedSite === 'all' || site.id === selectedSite).map(site => site.host));

  try {
    const response = await fetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ query: QUERY, variables: { account: accountTag, start, end } })
    });
    if (!response.ok) {
      let detail = '';
      try { const body = await response.json(); detail = (body.errors || []).map(item => item.message).filter(Boolean).join('; '); } catch {}
      return json({
        configured: true,
        error: 'Cloudflare Analytics API отклонил запрос (HTTP ' + response.status + '). ' + (detail.slice(0, 500) || 'Проверь права токена Account Analytics:Read и Web Analytics:Read, а также Account Tag.')
      }, 502);
    }
    const payload = await response.json();
    if (payload.errors?.length) {
      const detail = payload.errors.map(item => item.message || item.extensions?.code || 'GraphQL error').join('; ').slice(0, 500);
      return json({
        configured: true,
        error: 'Cloudflare GraphQL отклонил запрос к Web Analytics. ' + detail
      }, 502);
    }
    const account = payload.data?.viewer?.accounts?.[0];
    if (!account) {
      return json({ configured: true, error: 'Cloudflare не нашёл аккаунт для указанного Account Tag.' }, 502);
    }

    const workerStart = utcDate(Math.min(rangeDays, 30) - 1);
    const workerScripts = [
      { id: 'aiNews', script: 'pages-worker--27266309-production' },
      { id: 'aiNewsApi', script: 'spacesvai' },
      { id: 'spacesv', script: 'pages-worker--26664008-production' }
    ];
    const workerResults = await Promise.all(workerScripts.map(async item => {
      try {
        const metrics = await fetchWorkerMetrics(token, accountTag, workerStart, end, item.script);
        if (rangeDays > 30) metrics.note = 'Метрики Worker доступны за последние 30 дней, даже если выбран период 90 дней.';
        return { id: item.id, ...metrics };
      } catch (error) {
        return { id: item.id, available: false, reason: String(error?.message || 'Workers Analytics недоступен').slice(0, 400) };
      }
    }));
    const workerMetricsBySite = Object.fromEntries(workerResults.map(item => [item.id, item]));
    const workerMetrics = workerMetricsBySite.aiNews;

    const byHost = (account.byHost || []).filter(row => selectedHosts.has(row.dimensions?.requestHost));
    const hostMap = new Map(byHost.map(row => [row.dimensions.requestHost, {
      pageViews: number(row.count),
      visits: number(row.sum?.visits)
    }]));
    const sites = SITES.filter(site => selectedHosts.has(site.host)).map(site => ({
      id: site.id,
      name: site.name,
      host: site.host,
      url: site.url,
      hasData: hostMap.has(site.host),
      requestsAvailable: !!workerMetricsBySite[site.id]?.available,
      requests: workerMetricsBySite[site.id]?.available ? workerMetricsBySite[site.id].requests : null,
      requestErrors: workerMetricsBySite[site.id]?.available ? workerMetricsBySite[site.id].errors : null,
      pageViews: hostMap.has(site.host) ? hostMap.get(site.host).pageViews : null,
      visits: hostMap.has(site.host) ? hostMap.get(site.host).visits : null
    }));

    const dailyMap = new Map();
    for (const row of account.daily || []) {
      const host = row.dimensions?.requestHost;
      const date = row.dimensions?.date;
      if (!selectedHosts.has(host) || !date) continue;
      const key = host + '|' + date;
      dailyMap.set(key, (dailyMap.get(key) || 0) + number(row.count));
    }
    const daily = [...dailyMap.entries()].map(([key, pageViews]) => { const [host, date] = key.split('|'); return { host, date, pageViews }; }).sort((a, b) => a.date.localeCompare(b.date));

    const topPages = (account.topPages || [])
      .filter(row => selectedHosts.has(row.dimensions?.requestHost))
      .map(row => ({
        host: row.dimensions.requestHost,
        path: row.dimensions.requestPath || '/',
        pageViews: number(row.count)
      }))
      .sort((a, b) => b.pageViews - a.pageViews)
      .slice(0, 10);

    const referrers = sumBy((account.referrers || []).filter(row => selectedHosts.has(row.dimensions?.requestHost) && row.dimensions?.refererHost), row => row.dimensions.refererHost).slice(0, 8);
    const countries = sumBy((account.countries || []).filter(row => selectedHosts.has(row.dimensions?.requestHost) && row.dimensions?.countryName), row => row.dimensions.countryName).slice(0, 8);
    const devices = sumBy((account.devices || []).filter(row => selectedHosts.has(row.dimensions?.requestHost) && row.dimensions?.deviceType), row => row.dimensions.deviceType).slice(0, 6);
    const browsers = sumBy((account.browsers || []).filter(row => selectedHosts.has(row.dimensions?.requestHost) && row.dimensions?.userAgentBrowser), row => row.dimensions.userAgentBrowser).slice(0, 8);
    const systems = sumBy((account.systems || []).filter(row => selectedHosts.has(row.dimensions?.requestHost) && row.dimensions?.userAgentOs), row => row.dimensions.userAgentOs).slice(0, 8);

    return json({
      configured: true,
      rangeDays,
      selectedSite,
      period: { start, end },
      summary: {
        pageViews: sites.reduce((total, site) => total + (site.hasData ? site.pageViews : 0), 0),
        visits: sites.reduce((total, site) => total + (site.hasData ? site.visits : 0), 0),
        sitesWithData: sites.filter(site => site.hasData).length,
        sitesWithoutData: sites.filter(site => !site.hasData).map(site => site.id)
      },
      sites,
      daily,
      topPages,
      referrers,
      countries,
      devices,
      browsers,
      systems,
      workerMetrics,
      workerMetricsBySite,
      checkedAt: new Date().toISOString(),
      note: 'Это данные Cloudflare Web Analytics только по выбранному домену. Уникальные посетители отдельно не рассчитываются; «визиты» — показатель посещений Cloudflare, не уникальные люди. Нативная статистика Lovable в этот источник не входит.'
    });
  } catch (error) {
    return json({
      configured: true,
      error: 'Не удалось получить статистику Cloudflare Analytics. ' + String(error?.message || 'Неизвестная ошибка').slice(0, 300)
    }, 502);
  }
}
