// Node 20+. Без --update только выводит расхождения.
import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as pause } from 'node:timers/promises';
import assert from 'node:assert/strict';
import { quote, shops } from './worker/quote.mjs';

if (process.argv.includes('--test')) {
  const html = '<title>Виски 0.7 л – цена 7 500 руб в Москве</title><meta itemprop="price" content="7500"><meta itemprop="priceCurrency" content="RUB"><link itemprop="availability" href="https://schema.org/InStock"><span class="text-old-price-20">8,000 ₽</span>';
  assert.deepEqual(quote(html, 700), { price: 7500, status: 'InStock', was: 8000 });
  assert.equal(quote(html, 750), undefined);
  assert.equal(quote(html, 700, 'https://decanter.ru/product/test'), undefined);
  assert.deepEqual(quote(html.replace('InStock','OutOfStock'), 700), { price: 7500, status: 'OutOfStock' });
  assert.equal(quote(html.replace('7 500', '7 600'), 700), undefined);
  for (const bad of ['Москве', 'RUB', 'InStock']) assert.equal(quote(html.replace(bad, 'x'), 700), undefined);
  assert.equal(quote('<title>Ограничение доступа</title>', 700), undefined);
  const url = 'https://www.cru.ru/whisky/scotch/aberlour-12-years/';
  const product = `<link rel="canonical" href="${url}"><title>Aberlour 12 years 0.7 л</title>
    <script type="application/ld+json">{"@type":"Product","offers":{"url":"${url}","priceCurrency":"RUB","price":"6299","availability":"https://schema.org/InStock"}}</script>`;
  assert.deepEqual(quote(product, 700, url), { price: 6299, status: 'InStock' });
  assert.equal(quote(product, 750, url), undefined);
  for (const field of ['RUB', 'InStock', 'canonical', '"url"']) assert.equal(quote(product.replace(field, 'x'), 700, url), undefined);
  const alkowine = html + '<meta itemprop="url" content="/viski-test/">';
  assert.equal(quote(alkowine, 700, 'https://alkowine.ru/viski-test/').price, 7500);
  assert.equal(quote(alkowine, 700, 'https://alkowine.ru/viski-test-other/'), undefined);
} else {
  const source = await readFile(new URL('catalog.js', import.meta.url), 'utf8');
  const rows = JSON.parse(source.match(/const P=(\[[\s\S]+?\]);/)[1]);
  const update = process.argv.includes('--update');
  const cache = update ? JSON.parse(await readFile('prices.json', 'utf8')) : {};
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
        cache[url] = { ...result, ml, checked: Date.now(), date: new Date().toISOString().slice(0, 10) };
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
