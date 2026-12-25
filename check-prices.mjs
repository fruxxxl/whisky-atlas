// Node 20+. Only report differences. No changes to the public catalog.
import { readFile } from 'node:fs/promises';
import { setTimeout as pause } from 'node:timers/promises';
import assert from 'node:assert/strict';

function priceFromTitle(html, volume) {
  const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]
    ?.replace(/&nbsp;|&#160;|&#8239;/gi, ' ').replace(/\s+/g, ' ');
  if (!title || !/в Москве/i.test(title)) return;
  const size = title.match(/(\d+[.,]\d+)\s*л(?:\s|$)/i);
  if (!size || Math.round(Number(size[1].replace(',', '.')) * 1000) !== volume) return;
  const value = title.match(/(?:цена|по цене)\s+([0-9 ]+)\s*(?:руб|₽)/i)?.[1];
  if (value && Number(value.replaceAll(' ', '')) > 0) return Number(value.replaceAll(' ', ''));
}

if (process.argv.includes('--test')) {
  const html = '<title>Виски 0.7 л – цена 7 500 руб в Москве</title>';
  assert.equal(priceFromTitle(html, 700), 7500);
  assert.equal(priceFromTitle(html, 750), undefined);
  assert.equal(priceFromTitle(html.replace('цена', 'по цене'), 700), 7500);
  assert.equal(priceFromTitle(html.replace('Москве', 'другом городе'), 700), undefined);
  assert.equal(priceFromTitle('<title>Ограничение доступа</title>', 700), undefined);
  console.log('Проверки пройдены');
} else {
  const source = await readFile(new URL('catalog.js', import.meta.url), 'utf8');
  const rows = JSON.parse(source.match(/const P=(\[[\s\S]+?\]);/)[1]);
  for (const row of rows) {
    if (!row.url) continue;
    if (new URL(row.url).hostname !== 'decanter.ru') {
      console.log(row.n, 'проверить вручную', row.url);
      continue;
    }
    try {
      const response = await fetch(row.url, { redirect: 'error', signal: AbortSignal.timeout(12000) });
      if ([403, 429].includes(response.status)) {
        console.warn('Сайт ограничил запросы. Проверка остановлена.', response.status);
        process.exitCode = 1;
        break;
      }
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const price = priceFromTitle(await response.text(), row.ml);
      if (price !== row.price) console.log(row.n, row.price, '→', price ?? 'проверить вручную', row.url);
    } catch (error) {
      console.warn(row.n, error.message, row.url);
      process.exitCode = 1;
      if (error.cause?.code === 'ENOTFOUND') break;
    }
    await pause(2200);
  }
}
