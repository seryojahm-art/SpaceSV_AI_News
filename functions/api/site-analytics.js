import { json, requireAdmin } from './_auth.js';

const SITES = [
  { id: 'spacesv', name: 'SpaceSV — основной сайт', host: 'spacesv.pages.dev', url: 'https://spacesv.pages.dev/' },
  { id: 'spacesvWorker', name: 'SpaceSV — браузерная версия', host: 'spacesv.seryojahm.workers.dev', url: 'https://spacesv.seryojahm.workers.dev/' },
  { id: 'lovable', name: 'SpaceSV — Lovable', host: 'spacesv.lovable.app', url: 'https://spacesv.lovable.app/' },
  { id: 'aiNews', name: 'SpaceSV — новостной центр', host: 'spacesvai.seryojahm.workers.dev', url: 'https://spacesvai.seryojahm.workers.dev/' }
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
        limit: 400
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [date_ASC]
      ) {
        count
        dimensions { date requestHost }
      }
      topPages: rumPageloadEventsAdaptiveGroups(
        limit: 40
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost requestPath }
      }
      referrers: rumPageloadEventsAdaptiveGroups(
        limit: 40
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost refererHost }
      }
      countries: rumPageloadEventsAdaptiveGroups(
        limit: 60
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost countryName }
      }
      devices: rumPageloadEventsAdaptiveGroups(
        limit: 30
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost deviceType }
      }
      browsers: rumPageloadEventsAdaptiveGroups(
        limit: 30
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost userAgentBrowser }
      }
      systems: rumPageloadEventsAdaptiveGroups(
        limit: 30
        filter: { date_geq: $start, date_leq: $end }
        orderBy: [count_DESC]
      ) {
        count
        dimensions { requestHost userAgentOs }
      }
    }
  }
}`;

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
      return json({ configured: true, error: 'Cloudflare Analytics API отклонил запрос. Проверь права токена и Account Tag.' }, 502);
    }
    const payload = await response.json();
    if (payload.errors?.length) {
      return json({ configured: true, error: 'Cloudflare не вернул статистику. Проверь доступ к набору Web Analytics (RUM).' }, 502);
    }
    const account = payload.data?.viewer?.accounts?.[0];
    if (!account) {
      return json({ configured: true, error: 'Cloudflare не нашёл аккаунт для указанного Account Tag.' }, 502);
    }

    const byHost = (account.byHost || []).filter(row => ALLOWED_HOSTS.has(row.dimensions?.requestHost));
    const hostMap = new Map(byHost.map(row => [row.dimensions.requestHost, {
      pageViews: number(row.count),
      externalEntries: number(row.sum?.visits)
    }]));
    const sites = SITES.map(site => ({
      id: site.id,
      name: site.name,
      host: site.host,
      url: site.url,
      pageViews: hostMap.get(site.host)?.pageViews || 0,
      externalEntries: hostMap.get(site.host)?.externalEntries || 0
    }));

    const dailyMap = new Map();
    for (const row of account.daily || []) {
      const host = row.dimensions?.requestHost;
      const date = row.dimensions?.date;
      if (!ALLOWED_HOSTS.has(host) || !date) continue;
      dailyMap.set(date, (dailyMap.get(date) || 0) + number(row.count));
    }
    const daily = [...dailyMap.entries()].map(([date, pageViews]) => ({ date, pageViews })).sort((a, b) => a.date.localeCompare(b.date));

    const topPages = (account.topPages || [])
      .filter(row => ALLOWED_HOSTS.has(row.dimensions?.requestHost))
      .map(row => ({
        host: row.dimensions.requestHost,
        path: row.dimensions.requestPath || '/',
        pageViews: number(row.count)
      }))
      .sort((a, b) => b.pageViews - a.pageViews)
      .slice(0, 10);

    const referrers = sumBy((account.referrers || []).filter(row => ALLOWED_HOSTS.has(row.dimensions?.requestHost) && row.dimensions?.refererHost), row => row.dimensions.refererHost).slice(0, 8);
    const countries = sumBy((account.countries || []).filter(row => ALLOWED_HOSTS.has(row.dimensions?.requestHost) && row.dimensions?.countryName), row => row.dimensions.countryName).slice(0, 8);
    const devices = sumBy((account.devices || []).filter(row => ALLOWED_HOSTS.has(row.dimensions?.requestHost) && row.dimensions?.deviceType), row => row.dimensions.deviceType).slice(0, 6);
    const browsers = sumBy((account.browsers || []).filter(row => ALLOWED_HOSTS.has(row.dimensions?.requestHost) && row.dimensions?.userAgentBrowser), row => row.dimensions.userAgentBrowser).slice(0, 8);
    const systems = sumBy((account.systems || []).filter(row => ALLOWED_HOSTS.has(row.dimensions?.requestHost) && row.dimensions?.userAgentOs), row => row.dimensions.userAgentOs).slice(0, 8);

    return json({
      configured: true,
      rangeDays,
      period: { start, end },
      summary: {
        pageViews: sites.reduce((total, site) => total + site.pageViews, 0),
        externalEntries: sites.reduce((total, site) => total + site.externalEntries, 0)
      },
      sites,
      daily,
      topPages,
      referrers,
      countries,
      devices,
      browsers,
      systems,
      checkedAt: new Date().toISOString(),
      note: 'Показываются агрегированные просмотры страниц. Уникальные посетители здесь не оцениваются; показатель «переходы извне» — входы с другого сайта по определению Cloudflare.'
    });
  } catch {
    return json({ configured: true, error: 'Не удалось связаться с Cloudflare Analytics API. Повтори запрос позже.' }, 502);
  }
}
