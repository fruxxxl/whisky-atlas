// Проверка целостности данных: node validate.mjs. Запускается также в CI (.github/workflows/validate.yml)
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { shops as priceShops } from './worker/quote.mjs';
import { buildKml } from './build-kml.mjs';

const read = file => readFile(new URL(file, import.meta.url), 'utf8');
const { stories, panoramas, marketCities, promoCities, marketItems, R, colors, D, aliases, types, P, areaOf, places, areaSlug, english, tastes, slug } = new Function(await read('catalog.js') + ';return{stories,panoramas,marketCities,promoCities,marketItems,R,colors,D,aliases,types,P,areaOf,places,areaSlug,english,tastes,slug}')();
const { photos, boundaries } = new Function(await read('assets.js') + ';return{photos,boundaries}')();
const kml = await read('whisky-atlas.kml');

const checks = [
  ['городские предложения, истории и панорамы', () => {
    assert.deepEqual(Object.keys(promoCities).sort(), Object.keys(marketCities).sort());
    for (const slug of Object.values(promoCities)) assert.match(slug, /^[a-z-]+$/);
    for (const [i, slug] of Object.entries(marketItems)) {
      assert.equal(P[i].ml, 700);
      assert.match(slug, /^viski-[a-z0-9-]+-0-7-l$/);
    }
    for (const [i, [text, source]] of Object.entries(stories)) {
      assert.ok(D[i] && text && new URL(source).protocol === 'https:');
    }
    for (const [i, url] of Object.entries(panoramas)) {
      assert.ok(D[i] && url.startsWith('https://www.google.com/maps/embed?pb='));
    }
  }],
  ['индексы items ведут в P', () => D.forEach(d => d.items.forEach(i =>
    assert.ok(Number.isInteger(i) && i >= 0 && i < P.length, d.n + ': индекс ' + i)))],
  ['каждый релиз используется хотя бы раз', () =>
    assert.equal(new Set(D.flatMap(d => d.items)).size, P.length)],
  ['длины aliases и types совпадают с D', () => {
    assert.equal(aliases.length, D.length);
    assert.equal(types.length, D.length);
  }],
  ['длина colors совпадает с R', () => assert.equal(colors.length, R.length)],
  ['KML синхронен с каталогом', () => assert.equal(buildKml(), kml)],
  ['регионы, справки и постоянные ссылки', () => {
    assert.equal(new Set(D.map(d => slug(d.n))).size, D.length);
    assert.equal(places.length, areaSlug.length);
    assert.equal(boundaries.length, R.length);
    D.forEach(d => {
      assert.ok(places[areaOf[d.r]] && english[d.r] && boundaries[d.r].length, d.n);
      assert.ok(d.about && new URL(d.source).protocol === 'https:', d.n);
      assert.ok(Math.abs(d.a) <= 85 && Math.abs(d.b) <= 180, d.n);
    });
  }],
  ['у каждой позиции есть карточка с ценой или обзор', () => P.forEach((p, i) => {
    if (p.guide) assert.match(p.guide, /^https:\/\/(distiller\.com\/spirits|www\.whiskybase\.com\/whiskies\/whisky)\//, p.n);
    if (p.taste) {
      assert.ok(p.taste.length && p.taste.every(key => Object.hasOwn(tastes, key)), p.n);
      assert.equal(new Set(p.taste).size, p.taste.length, p.n);
      assert.equal(new URL(p.tasteUrl || p.url).protocol, 'https:', p.n);
    }
    if (p.src || photos[i]) assert.ok(p.src && photos[i], p.n);
    if (p.price != null) {
      assert.ok(p.price > 0 && p.ml > 0 && new URL(p.url).protocol === 'https:', p.n);
      assert.ok(['RUB', 'EUR', 'GBP'].includes(p.currency || 'RUB'), p.n);
      if (p.status) assert.ok(['OutOfStock', 'BackOrder'].includes(p.status), p.n);
    } else assert.ok(p.videos?.length, p.n);
    const seen = new Set(p.videos || []);
    for (const review of [p.review, ...(p.moreReviews || [])].filter(Boolean)) {
      assert.ok(review.author && review.title, p.n);
      assert.match(review.id, /^[\w-]{11}$/);
      assert.ok(!seen.has(review.id), p.n);
      seen.add(review.id);
    }
  })],
  ['произношение, обзоры и дополнительные цены', () => {
    for (const row of [...D, ...P]) assert.match(row.pron, /^[а-яёА-ЯЁ́ -]+$/, row.n);
    for (const p of P) {
      for (const id of p.videos || []) assert.match(id, /^[\w-]{11}$/);
      const shops = new Set(p.url ? [new URL(p.url).hostname] : []);
      for (const o of p.offers || []) {
        const url = new URL(o.url);
        assert.ok(!p.currency && p.price && o.price > 0 && url.protocol === 'https:', p.n);
        assert.ok(!shops.has(url.hostname) && (priceShops.includes(url.hostname) || url.hostname === 'www.auchan.ru'), p.n);
        if (url.hostname === 'www.auchan.ru') assert.ok(Date.parse(o.until) > Date.parse(o.date), p.n);
        shops.add(url.hostname);
        assert.ok(!o.was || o.was > o.price, p.n);
      }
    }
  }],
];

let failed = 0;
for (const [name, check] of checks) {
  try {
    check();
    console.log('✓', name);
  } catch (error) {
    failed++;
    console.error('✗', name, '—', error.message);
  }
}

const prices = spawnSync(process.execPath, ['check-prices.mjs', '--test'], { stdio: 'inherit' });
if (prices.status !== 0) failed++;
else console.log('✓', 'сверка цен: проверки разбора заголовков');

if (failed) {
  console.error('Проверки не пройдены: ' + failed);
  process.exitCode = 1;
} else console.log('Все проверки пройдены');
