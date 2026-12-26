import catalog from '../catalog.js';
import { quote, shops } from './quote.mjs';

const rows = JSON.parse(catalog.match(/const P=(\[[\s\S]+?\]);/)[1]);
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
    const id = url.pathname.match(/^\/prices\/(0|[1-9]\d{0,4})$/)?.[1];
    const p = rows[id];
    if (!p) return new Response(null, { status: 404, headers });

    const key = new Request(url.origin + url.pathname);
    const cached = await caches.default.match(key);
    if (cached) {
      const data = await cached.json();
      if (url.searchParams.get('refresh') !== '1' || Date.now() - data.checked < 60000) {
        return Response.json({ ...data, cached: true }, { headers });
      }
    }

    const urls = p.currency ? [] : [p, ...p.offers || []].map(o => o.url)
      .filter(link => link && shops.some(shop => link.startsWith('https://' + shop + '/product/') ||
        (shop === 'www.vinowine.ru' && link.startsWith('https://' + shop + '/item/'))));
    const results = await Promise.allSettled(urls.map(link => readOffer(link, p.ml)));
    const prices = Object.fromEntries(results.flatMap(r => r.status === 'fulfilled' && r.value ? [r.value] : []));
    const data = { checked: Date.now(), attempted: urls.length, prices };
    const ttl = Object.keys(prices).length === urls.length ? 10800 : 600;
    ctx.waitUntil(caches.default.put(key, Response.json(data, { headers: { 'Cache-Control': 'public, max-age=' + ttl } })));
    return Response.json(data, { headers });
  }
};
