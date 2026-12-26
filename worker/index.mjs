import { promotions } from './promos.mjs';
import { marketPrices } from './markets.mjs';
import catalog from '../catalog.js';
import { quote, shops } from './quote.mjs';

const rows = JSON.parse(catalog.match(/const P=(\[[\s\S]+?\]);/)[1]);
const chains = JSON.parse(catalog.match(/const chainNames=({[\s\S]+?});/)[1]);
const promoCities = JSON.parse(catalog.match(/const promoCities=({[\s\S]+?});/)[1]);
const cities = JSON.parse(catalog.match(/const marketCities=({[\s\S]+?});/)[1]);
const items = JSON.parse(catalog.match(/const marketItems=({[\s\S]+?});/)[1]);
const liveShops = shops.filter(shop => shop !== 'winecantina.ru');
const origin = 'https://fruxxxl.github.io';
const headers = { 'Access-Control-Allow-Origin': origin, 'Cache-Control': 'no-store' };

async function readOffer(url, ml) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(7500) });
  if (!response.ok) return;
  const result = quote(await response.text(), ml, url);
  if (result) return [url, { ...result, ml, date: new Date().toISOString().slice(0, 10) }];
}

export default {
  async fetch(request, env, ctx) {
    if (request.method !== 'GET') return new Response(null, { status: 405, headers });
    const url = new URL(request.url);
    const city = url.pathname.match(/^\/promos\/([a-z]+)$/)?.[1];
    const market = url.pathname.match(/^\/markets\/([a-z]+)\/(\d+)$/);
    const id = market?.[2] ?? url.pathname.match(/^\/prices\/(0|[1-9]\d{0,4})$/)?.[1];
    const p = rows[id];
    if (city ? !Object.hasOwn(promoCities,city) : !p || (market && (!Object.hasOwn(cities, market[1]) || !items[id] || p.ml !== 700))) return new Response(null, { status: 404, headers });

    const key = new Request(url.origin + url.pathname + '?v=4');
    const cached = await caches.default.match(key);
    if (cached) {
      const data = await cached.json();
      if (url.searchParams.get('refresh') !== '1' || Date.now() - data.checked < 60000) {
        return Response.json({ ...data, cached: true }, { headers });
      }
    }

    if (market || city) {
      const prefix = !market || market[1] === 'msk' ? '' : market[1] + '.';
      const source = city ? 'https://alkogolikam.ru/' + promoCities[city] + '/viski/' : 'https://' + prefix + 'shopoclick.ru/items/alkogol/viski-i-burbony/' + items[id];
      try {
        const result = await fetch(source, { redirect: 'manual', signal: AbortSignal.timeout(7000) });
        const html = result.ok && await result.text();
        const resultData = html && (city ? promotions(html, promoCities[city], rows, chains)
          : { prices: marketPrices(html, source, chains) });
        if (resultData?.prices) {
          const data = { checked: Date.now(), ...resultData };
          ctx.waitUntil(caches.default.put(key, Response.json(data, { headers: { 'Cache-Control': 'public, max-age=3600' } })));
          return Response.json(data, { headers });
        }
      } catch { /* Нет ответа от каталога */ }
      return new Response(null, { status: 502, headers });
    }

    const urls = p.currency ? [] : [p, ...p.offers || []].map(o => o.url)
      .filter(link => link && liveShops.some(shop => link.startsWith('https://' + shop + '/')));
    const results = await Promise.allSettled(urls.map(link => readOffer(link, p.ml)));
    const prices = Object.fromEntries(results.flatMap(r => r.status === 'fulfilled' && r.value ? [r.value] : []));
    const data = { checked: Date.now(), attempted: urls.length, prices };
    const ttl = Object.keys(prices).length === urls.length ? 10800 : 600;
    ctx.waitUntil(caches.default.put(key, Response.json(data, { headers: { 'Cache-Control': 'public, max-age=' + ttl } })));
    return Response.json(data, { headers });
  }
};
