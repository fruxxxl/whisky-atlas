// Node 20+. Без --update только выводит расхождения.
import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as pause } from 'node:timers/promises';
import assert from 'node:assert/strict';

function quote(html, ml, url) {
  const canonical = html.match(/<link[^>]*rel="canonical"[^>]*>/i)?.[0].match(/href="([^"]+)"/)?.[1];
  if (url !== canonical) return;
  const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]
    ?.replace(/&nbsp;|&#160;|&#8239;/gi, ' ').replace(/\s+/g, ' ');
  const size = title?.match(/(\d+(?:[.,]\d+)?)\s*л(?:\s|$)/i);
  if (!size || !/в Москве/i.test(title) || Math.round(Number(size[1].replace(',', '.')) * 1000) !== ml) return;
  const price = Number(html.match(/itemprop="price" content="([\d.]+)"/)?.[1]);
  const status = html.match(/itemprop="availability" href="https?:\/\/schema.org\/(InStock|InStoreOnly|OutOfStock|BackOrder)"/)?.[1];
  if (!status || !Number.isFinite(price) || price <= 0 || !html.includes('itemprop="priceCurrency" content="RUB"')) return;
  const amount = title.match(/(?:цена|по цене)\s+([0-9 ]+)\s*(?:руб|₽)/i)?.[1];
  if (amount && Number(amount.replaceAll(' ', '')) !== Math.round(price)) return;
  const was = Number(html.match(/class="text-old-price-20[^"]*">\s*([\d, ]+)\s*₽/)?.[1]?.replace(/[, ]/g, ''));
  return { price, status, ...(was > price && status !== 'OutOfStock' && { was }) };
}

if (process.argv.includes('--test')) {
  const html = '<title>Виски 0.7 л – цена 7 500 руб в Москве</title><meta itemprop="price" content="7500"><meta itemprop="priceCurrency" content="RUB"><link itemprop="availability" href="https://schema.org/InStock"><span class="text-old-price-20">8,000 ₽</span>';
  assert.deepEqual(quote(html, 700), { price: 7500, status: 'InStock', was: 8000 });
  assert.equal(quote(html, 750), undefined);
  assert.equal(quote(html, 700, 'https://decanter.ru/product/test'), undefined);
  assert.deepEqual(quote(html.replace('InStock','OutOfStock'), 700), { price: 7500, status: 'OutOfStock' });
  assert.equal(quote(html.replace('7 500', '7 600'), 700), undefined);
  for (const bad of ['Москве', 'RUB', 'InStock']) assert.equal(quote(html.replace(bad, 'x'), 700), undefined);
  assert.equal(quote('<title>Ограничение доступа</title>', 700), undefined);
} else {
  const source = await readFile(new URL('catalog.js', import.meta.url), 'utf8');
  const rows = JSON.parse(source.match(/const P=(\[[\s\S]+?\]);/)[1]);
  const update = process.argv.includes('--update');
  const cache = update ? JSON.parse(await readFile('prices.json', 'utf8')) : {};
  const shops = ['decanter.ru', 'vinoteki.ru', 'www.vinowine.ru'];
  const offers = new Map();
  for (const p of rows) {
    if (p.currency || !p.price) continue;
    for (const o of [p, ...p.offers || []]) offers.set(o.url, { ml: p.ml, price: o.price });
  }
  let total = 0;
  await Promise.all(shops.map(async shop => {
    let checked = 0;
    for (const [url, { ml, price }] of offers) {
      if (new URL(url).origin !== 'https://' + shop) continue;
      try {
        const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(12000) });
        if ([403, 429].includes(response.status)) {
          console.warn(shop, 'ограничил запросы', response.status);
          break;
        }
        if (!response.ok) throw Error('HTTP ' + response.status);
        const result = quote(await response.text(), ml, url);
        if (!result) throw Error('Проверить вручную');
        if (price !== result.price) console.log(url, price, '→', result.price);
        cache[url] = { ...result, ml, date: new Date().toISOString().slice(0, 10) };
        checked++;
      } catch (error) {
        console.warn(url, error.message);
        if (error.cause?.code === 'ENOTFOUND') break;
      }
      await pause(2200);
    }
    console.log(shop, 'проверено', checked);
    total += checked;
  }));
  if (!total) throw Error('Магазины недоступны или изменили разметку');
  if (update) await writeFile('prices.json', JSON.stringify(cache, null, 2) + '\n');
}
